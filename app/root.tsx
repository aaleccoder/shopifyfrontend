import {Analytics, getShopAnalytics, useNonce} from '@shopify/hydrogen';
import {type ActionFunctionArgs, json, type LoaderFunctionArgs} from '@shopify/remix-oxygen';
import {
  Outlet,
  useRouteError,
  isRouteErrorResponse,
  type ShouldRevalidateFunction,
  Links,
  Meta,
  Scripts,
  ScrollRestoration,
  useRouteLoaderData,
  Await,
  useNavigation,
  useLocation, // Added useLocation import
} from '@remix-run/react';
import {Suspense, useEffect, createContext, useContext, useState} from 'react';
import resetStyles from '~/styles/reset.css?url';
import appStyles from '~/styles/app.css?url';
import scrollAnimationsStyles from '~/styles/scrollAnimations.css?url';
import { MemoizedPageLayout } from './components/PageLayout'; // Changed to MemoizedPageLayout
import {Footer} from './components/Home/Footer';
import type {CollectionConnection} from '@shopify/hydrogen/storefront-api-types';
import {initScrollAnimations, restartScrollAnimations} from '~/utils/scrollAnimationsInit';
import { LoadingPage } from './components/Home/LoadingPage';
import {useDelayedNavigation} from './hooks/useDelayedNavigation';
import { COLLECTIONS_QUERY } from './graphql/storefront/HeaderCollectionsQuery';
import { CUSTOMER_CREATE_MUTATION } from './graphql/customer-account/CustomerCreateMutation';
import { HEADER_QUERY } from './graphql/storefront/HeaderQuery';
import { FOOTER_QUERY } from './graphql/storefront/FooterQuery';
import type { LinksFunction } from '@remix-run/node';
import tailwindStyles from '~/styles/app.css?url';
import "~/styles/typography.css";
import { ToastProvider } from '~/lib/toast'; // Import ToastProvider from the new file

export type RootLoader = typeof loader;

/**
 * This is important to avoid re-fetching root queries on sub-navigations
 */
export const shouldRevalidate: ShouldRevalidateFunction = ({
  formMethod,
  currentUrl,
  nextUrl,
}) => {
  // revalidate when a mutation is performed e.g add to cart, login...
  if (formMethod && formMethod !== 'GET') return true;

  // revalidate when manually revalidating via useRevalidator
  if (currentUrl.toString() === nextUrl.toString()) return true;

  // Defaulting to no revalidation for root loader data to improve performance.
  // When using this feature, you risk your UI getting out of sync with your server.
  // Use with caution. If you are uncomfortable with this optimization, update the
  // line below to `return defaultShouldRevalidate` instead.
  // For more details see: https://remix.run/docs/en/main/route/should-revalidate
  return false;
};

/**
 * The main and reset stylesheets are added in the Layout component
 * to prevent a bug in development HMR updates.
 *
 * This avoids the "failed to execute 'insertBefore' on 'Node'" error
 * that occurs after editing and navigating to another page.
 *
 * It's a temporary fix until the issue is resolved.
 * https://github.com/remix-run/remix/issues/9242
 */
export function links() {
  return [
    {
      rel: 'preconnect',
      href: 'https://cdn.shopify.com',
    },
    {
      rel: 'preconnect',
      href: 'https://shop.app',
    },
    {
      rel: 'stylesheet', href: tailwindStyles,
    },
    {rel: 'icon', type: 'image/png', href: 'https://cdn.shopify.com/s/files/1/0752/2556/3380/files/isotipo.png?v=1746281923'},
  ];
}

export async function loader(args: LoaderFunctionArgs) {
  // Corrected: Call loadDeferredData correctly
  const deferredData = loadDeferredData(args);
  const criticalData = await loadCriticalData(args);
  const {env} = args.context;

  return {
    ...deferredData,
    ...criticalData,
    publicStoreDomain: env.PUBLIC_STORE_DOMAIN,
    shop: getShopAnalytics({
      storefront: criticalData.storefront,
      publicStorefrontId: env.PUBLIC_STOREFRONT_ID,
    }),
    consent: {
      checkoutDomain: env.PUBLIC_CHECKOUT_DOMAIN,
      storefrontAccessToken: env.PUBLIC_STOREFRONT_API_TOKEN,
      withPrivacyBanner: false,
      country: criticalData.storefront.i18n.country,
      language: criticalData.storefront.i18n.language,
    },
  };
}

async function loadCriticalData({context}: LoaderFunctionArgs) {
  const {storefront} = context;

  const [header, collectionsData] = await Promise.all([
    storefront.query(HEADER_QUERY, {
      cache: storefront.CacheLong(),
      variables: {
        headerMenuHandle: 'main-menu',
      },
    }),
    // Use the original COLLECTIONS_QUERY without metafields for the header
    storefront.query(COLLECTIONS_QUERY, {
      cache: storefront.CacheLong(),
      variables: {
        first: 10, // Fetch enough collections for the dropdown
      },
    }),
  ]);

  return {header, collections: collectionsData.collections, storefront};
}

/**
 * Load data for rendering content below the fold. This data is deferred and will be
 * fetched after the initial page load. If it's unavailable, the page should still 200.
 * Make sure to not throw any errors here, as it will cause the page to 500.
 */
function loadDeferredData({context}: LoaderFunctionArgs) {
  const {storefront, customerAccount, cart} = context;

  const footer = storefront
    .query(FOOTER_QUERY, {
      cache: storefront.CacheLong(),
      variables: {
        footerMenuHandle: 'footer',
      },
    })
    .catch((error) => {
      console.error(error);
      return null;
    });
  return {
    cart: cart.get(),
    isLoggedIn: customerAccount.isLoggedIn(),
    footer,
  };
}

export function Layout({children}: {children?: React.ReactNode}) {
  const nonce = useNonce();
  const data = useRouteLoaderData<RootLoader>('root');
  const {showLoading: showLoadingFromHook} = useDelayedNavigation(400); // Renamed to avoid conflict
  const navigation = useNavigation();
  const currentLocation = useLocation(); // Get current location

  const nextPathnameDuringLoading = navigation.location?.pathname;

  // Determine if the *target* of the loading navigation is a filterable path
  const isLoadingTargetFilterablePath =
    nextPathnameDuringLoading &&
    (
      ['/collections/all', '/search'].includes(nextPathnameDuringLoading) ||
      (
        nextPathnameDuringLoading.startsWith('/collections/') &&
        nextPathnameDuringLoading !== '/collections/all' &&
        nextPathnameDuringLoading.split('/').length === 3 // e.g., /collections/{handle}
      )
    );

  // Suppress loading page if:
  // 1. Navigation is in 'loading' state.
  // 2. The target path of the navigation is a filterable path.
  // 3. The target path is the *same* as the current page's path (implies query param change for filtering).
  const suppressLoadingForFilter =
    navigation.state === 'loading' &&
    isLoadingTargetFilterablePath &&
    nextPathnameDuringLoading === currentLocation.pathname;

  const displayLoadingPage = showLoadingFromHook && !suppressLoadingForFilter;

  // Initialize scroll animations on mount and when navigation state changes
  useEffect(() => {
    // Initialize animations on first load
    initScrollAnimations();

    // Add event listener for after page transitions
    const handleRouteChange = () => {
      setTimeout(() => {
        initScrollAnimations();
      }, 100);
    };

    window.addEventListener('popstate', handleRouteChange);
    
    return () => {
      window.removeEventListener('popstate', handleRouteChange);
    };
  }, []);

  // Re-initialize animations after route changes
  useEffect(() => {
    if (navigation.state === 'idle') {
      // When navigation completes, restart animations
      setTimeout(() => {
        initScrollAnimations();
      }, 100);
    }
  }, [navigation.state]);

  return (
    <html lang="es">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width,initial-scale=1" />
        <link rel="stylesheet" href={resetStyles}></link>
        <link rel="stylesheet" href={appStyles}></link>
        <link rel="stylesheet" href={scrollAnimationsStyles}></link>
        <link rel="preconnect" href="https://fonts.googleapis.com"/>
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous"/>
        <link href="https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap" rel="stylesheet"></link>
        
        <Meta />
        <Links />
      </head>
      <body>
        {data ? (
          <Analytics.Provider
            cart={data.cart}
            shop={data.shop}
            consent={data.consent}
          >
            <ToastProvider> {/* Use the imported ToastProvider */}
              <div className="flex flex-col min-h-screen">
                <MemoizedPageLayout {...data} collections={data.collections}> 
                  {/* Show loading page only after delay on slow navigations, and not for filter fetchers */}
                  {displayLoadingPage ? ( // Use the new displayLoadingPage variable
                    <LoadingPage />
                  ) : (
                    children
                  )}
                </MemoizedPageLayout>
              </div>
            </ToastProvider>
          </Analytics.Provider>
        ) : (
          children
        )}
        <ScrollRestoration nonce={nonce} />
        <Scripts nonce={nonce} />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}

export function ErrorBoundary() {
  const error = useRouteError();
  console.error(error); // It's good practice to log the actual error for debugging
  const logoUrl = "https://cdn.shopify.com/s/files/1/0752/2556/3380/files/Diseno_sin_titulo__11_-removebg-preview.png?v=1746022588";

  return (
    <html lang="es">
      <head>
        <title>Error</title>
        <Meta />
        <Links />
      </head>
      <body>
        <div className="route-error" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', textAlign: 'center', padding: '20px', fontFamily: 'Arial, sans-serif', background: '#f8f9fa' }}>
          <img
            src={logoUrl}
            alt="Logo"
            style={{ maxHeight: '80px', marginBottom: '30px' }}
          />
          <h1 style={{ fontSize: '2.5rem', color: '#343a40', marginBottom: '1rem' }}>Oops, ha ocurrido un error.</h1>
          <p style={{ fontSize: '1.1rem', color: '#6c757d', marginBottom: '2rem' }}>
            Por favor, contacta con soporte en <a href="mailto:soporteloureiro@gmail.com" style={{ color: '#007bff', textDecoration: 'none' }}>soporteloureiro@gmail.com</a>.
          </p>
        </div>
        <Scripts />
      </body>
    </html>
  );
}

// --- Action Function for Newsletter Signup ---
export async function action({request, context}: ActionFunctionArgs) {
  const {storefront} = context;
  const formData = await request.formData();
  const action = formData.get('_action');

  if (action === 'newsletterSignup') {
    const email = formData.get('email');

    if (!email || typeof email !== 'string') {
      return json({ok: false, error: 'Email es requerido.'}, {status: 400});
    }

    try {
      const {customerCreate} = await storefront.mutate(CUSTOMER_CREATE_MUTATION, {
        variables: {
          input: {
            email: email, acceptsMarketing: true,
            password: ''
          },
        },
      });

      if (customerCreate?.customerUserErrors?.length) {
        const isTaken = customerCreate.customerUserErrors.some(
          (err: { code?: string | null }) => err.code === 'TAKEN',
        );
        if (isTaken) {
          return json({ok: true, message: 'Este email ya está suscrito.'});
        }
        return json(
          {ok: false, error: customerCreate.customerUserErrors[0].message},
          {status: 400},
        );
      }

      if (customerCreate?.customer) {
        return json({ok: true, message: '¡Gracias por suscribirte!'});
      }

      return json(
        {ok: false, error: 'No se pudo procesar la suscripción.'},
        {status: 500},
      );
    } catch (error: unknown) {
      console.error('Newsletter signup error:', error);
      return json(
        {ok: false, error: 'Ocurrió un error en el servidor.'},
        {status: 500},
      );
    }
  }

  return json({ok: false, error: 'Acción desconocida'}, {status: 400});
}
// --- End Action Function ---
