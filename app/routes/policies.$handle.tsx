import {type LoaderFunctionArgs} from '@shopify/remix-oxygen';
import {Link, useLoaderData, type MetaFunction} from '@remix-run/react';
import {type Shop} from '@shopify/hydrogen/storefront-api-types';

type SelectedPolicies = keyof Pick<
  Shop,
  'privacyPolicy' | 'shippingPolicy' | 'termsOfService' | 'refundPolicy'
>;

export const meta: MetaFunction<typeof loader> = ({data}) => {
  return [{title: `Grup Loureiro | ${data?.policy.title ?? ''}`}];
};

export async function loader({params, context}: LoaderFunctionArgs) {
  if (!params.handle) {
    throw new Response('No handle was passed in', {status: 404});
  }

  const policyName = params.handle.replace(
    /-([a-z])/g,
    (_: unknown, m1: string) => m1.toUpperCase(),
  ) as SelectedPolicies;

  const data = await context.storefront.query(POLICY_CONTENT_QUERY, {
    variables: {
      privacyPolicy: false,
      shippingPolicy: false,
      termsOfService: false,
      refundPolicy: false,
      [policyName]: true,
      language: context.storefront.i18n?.language,
    },
  });

  const policy = data.shop?.[policyName];

  if (!policy) {
    throw new Response('Could not find the policy', {status: 404});
  }

  return {policy};
}

export default function Policy() {
  const {policy} = useLoaderData<typeof loader>();

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-8 max-w-4xl mx-auto">
      {/* Back Navigation */}
      <Link 
        to="/policies"
        className="inline-flex items-center mb-6 px-4 py-2 rounded-lg bg-gradient-to-b from-white to-[var(--color-fog)] text-[var(--color-text-dark)] shadow-sm hover:shadow-md active:shadow-inner active:scale-[0.98] transition-all duration-200 border border-[var(--color-border)]"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
        Volver a Políticas
      </Link>

      {/* Policy Content */}
      <div className="bg-gradient-to-b from-white to-[var(--color-fog)] rounded-xl border border-[var(--color-border)] shadow-lg overflow-hidden">
        <div className="p-6 bg-gradient-to-b from-[var(--color-fog)] to-white border-b border-[var(--color-border)]">
          <h1 className="text-2xl md:text-3xl font-bold text-[var(--color-text-dark)]">{policy.title}</h1>
        </div>
        
        <div className="p-6 md:p-8 prose prose-sm sm:prose lg:prose-lg max-w-none">
          <div 
            dangerouslySetInnerHTML={{__html: policy.body}}
            className="[&_h1]:text-xl [&_h1]:font-bold [&_h1]:mb-4 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:mb-3 
              [&_h3]:font-medium [&_h3]:mb-2 [&_p]:mb-4 [&_ul]:list-disc [&_ul]:ml-6 [&_ol]:list-decimal [&_ol]:ml-6 
              [&_li]:mb-2 [&_a]:text-[var(--color-navy)] [&_a]:underline-offset-2 [&_a]:decoration-1 
              [&_a:hover]:text-[var(--color-navy-hover)] [&_strong]:font-semibold [&_em]:italic
              [&_blockquote]:border-l-4 [&_blockquote]:border-[var(--color-border)] [&_blockquote]:pl-4 
              [&_blockquote]:italic [&_blockquote]:my-4 [&_blockquote]:text-gray-600"
          />
        </div>
      </div>
    </div>
  );
}

// NOTE: https://shopify.dev/docs/api/storefront/latest/objects/Shop
const POLICY_CONTENT_QUERY = `#graphql
  fragment Policy on ShopPolicy {
    body
    handle
    id
    title
    url
  }
  query Policy(
    $country: CountryCode
    $language: LanguageCode
    $privacyPolicy: Boolean!
    $refundPolicy: Boolean!
    $shippingPolicy: Boolean!
    $termsOfService: Boolean!
  ) @inContext(language: $language, country: $country) {
    shop {
      privacyPolicy @include(if: $privacyPolicy) {
        ...Policy
      }
      shippingPolicy @include(if: $shippingPolicy) {
        ...Policy
      }
      termsOfService @include(if: $termsOfService) {
        ...Policy
      }
      refundPolicy @include(if: $refundPolicy) {
        ...Policy
      }
    }
  }
` as const;
