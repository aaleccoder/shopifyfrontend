import {type LoaderFunctionArgs} from '@shopify/remix-oxygen';
import {useLoaderData, Link} from '@remix-run/react';

export async function loader({context}: LoaderFunctionArgs) {
  const data = await context.storefront.query(POLICIES_QUERY);
  const policies = Object.values(data.shop || {});

  if (!policies.length) {
    throw new Response('No policies found', {status: 404});
  }

  return {policies};
}

export default function Policies() {
  const {policies} = useLoaderData<typeof loader>();

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-8 max-w-7xl mx-auto">
      {/* Header Section */}
      <div className="mb-8 p-6 bg-gradient-to-b from-[var(--color-fog)] to-white rounded-xl border border-[var(--color-border)] shadow-sm">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-gradient-to-b from-[var(--color-navy)] to-[var(--color-navy-hover)] rounded-xl shadow-lg">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-[var(--color-text-dark)]">Políticas de la tienda</h1>
            <p className="text-sm text-gray-600 mt-1">
              Información importante sobre nuestros servicios y políticas
            </p>
          </div>
        </div>
      </div>

      {/* Policies Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {policies.map((policy) => {
          if (!policy) return null;
          return (
            <Link
              key={policy.id}
              to={`/policies/${policy.handle}`}
              className="group block p-6 bg-gradient-to-b from-white to-[var(--color-fog)] rounded-xl border border-[var(--color-border)] shadow-sm hover:shadow-lg transition-all duration-200 hover:scale-[1.02]"
            >
              <div className="flex items-center gap-4">
                <div className="p-2.5 bg-gradient-to-b from-[var(--color-navy-hover)] to-[var(--color-navy)] rounded-lg shadow-sm group-hover:shadow-md transition-all duration-200">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                  </svg>
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-[var(--color-text-dark)] group-hover:text-[var(--color-navy)] transition-colors">
                    {policy.title}
                  </h2>
                  <span className="text-sm text-gray-600">Ver política →</span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

const POLICIES_QUERY = `#graphql
  fragment PolicyItem on ShopPolicy {
    id
    title
    handle
  }
  query Policies ($country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
    shop {
      privacyPolicy {
        ...PolicyItem
      }
      shippingPolicy {
        ...PolicyItem
      }
      termsOfService {
        ...PolicyItem
      }
      refundPolicy {
        ...PolicyItem
      }
      subscriptionPolicy {
        id
        title
        handle
      }
    }
  }
` as const;
