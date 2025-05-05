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
} from '@remix-run/react';
import {Suspense, useEffect, createContext, useContext, useState} from 'react';
import resetStyles from '~/styles/reset.css?url';
import appStyles from '~/styles/app.css?url';
import scrollAnimationsStyles from '~/styles/scrollAnimations.css?url';
import {PageLayout} from './components/PageLayout';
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
import { X, AlertCircle, CheckCircle2 } from 'lucide-react';

// Toast Notification Types and Context
type ToastType = 'success' | 'error';

interface Toast {
  id: string;
  type: ToastType;
  message: string;
}

interface ToastContextType {
  addToast: (type: ToastType, message: string) => void;
  removeToast: (id: string) => void;
  toasts: Toast[];
}

const ToastContext = createContext<ToastContextType | null>(null);

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}

function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = (type: ToastType, message: string) => {
    const id = Math.random().toString(36).substring(7);
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => removeToast(id), 3000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  };

  return (
    <ToastContext.Provider value={{ addToast, removeToast, toasts }}>
      {children}
      {/* Toast Container */}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`flex items-center gap-2 px-4 py-3 rounded-lg shadow-lg transform transition-all duration-300 ease-out
              ${toast.type === 'success' 
                ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white' 
                : 'bg-gradient-to-r from-red-500 to-red-600 text-white'}`}
            style={{
              animation: 'slide-in-right 0.3s ease-out',
            }}
          >
            {toast.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
            )}
            <p className="text-sm font-medium">{toast.message}</p>
            <button
              onClick={() => removeToast(toast.id)}
              className="ml-2 p-1 hover:bg-black/10 rounded-full transition-colors"
              aria-label="Cerrar notificación"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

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
  const {showLoading} = useDelayedNavigation(400);
  const navigation = useNavigation();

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
            <ToastProvider>
              <div className="flex flex-col min-h-screen">
                <PageLayout {...data} collections={data.collections}>
                  {/* Show loading page only after delay on slow navigations */}
                  {showLoading ? (
                    <LoadingPage />
                  ) : (
                    children
                  )}
                </PageLayout>
                <Suspense fallback={<div className="bg-slate-900 h-48"></div>}>
                  <Await resolve={data.footer}>
                    {(footerData) => (
                      <Footer menu={footerData?.menu} />
                    )}
                  </Await>
                </Suspense>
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
  let errorMessage = 'Unknown error';
  let errorStatus = 500;

  if (isRouteErrorResponse(error)) {
    errorMessage = error?.data?.message ?? error.data;
    errorStatus = error.status;
  } else if (error instanceof Error) {
    errorMessage = error.message;
  }

  return (
    <div className="route-error">
      <h1>Oops</h1>
      <h2>{errorStatus}</h2>
      {errorMessage && (
        <fieldset>
          <pre>{errorMessage}</pre>
        </fieldset>
      )}
    </div>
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
