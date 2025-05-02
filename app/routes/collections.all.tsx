import {type LoaderFunctionArgs} from '@shopify/remix-oxygen';
import {useLoaderData, type MetaFunction, useSearchParams} from '@remix-run/react';
import {getPaginationVariables} from '@shopify/hydrogen';
import {PaginatedResourceSection} from '~/components/PaginatedResourceSection';
import {ProductItem} from '~/components/ProductItem';
import type {Filter} from '@shopify/hydrogen/storefront-api-types';
import { FilterSidebar } from '~/components/FilterSidebar';
import { useState } from 'react'; // Removed unused useEffect
import { SlidersHorizontal } from 'lucide-react'; // Import the icon

export const meta: MetaFunction<typeof loader> = () => {
  return [{title: `Hydrogen | Products`}];
};

export async function loader(args: LoaderFunctionArgs) {
  // Start fetching non-critical data without blocking time to first byte
  const deferredData = loadDeferredData(args);

  // Await the critical data required to render initial state of the page
  const criticalData = await loadCriticalData(args);

  // Combine critical and deferred data
  return {...criticalData, ...deferredData}; // Corrected order for Remix defer
}

// ... (loadCriticalData and getAppliedFilters functions remain the same) ...
async function loadCriticalData({context, request}: LoaderFunctionArgs) {
  const {storefront} = context;
  const variables = getPaginationVariables(request, {
    pageBy: 8,
  });
  const url = new URL(request.url);
  const searchParams = new URLSearchParams(url.search);

  const filters = getAppliedFilters(searchParams);

  const {search} = await storefront.query(SEARCH_QUERY, {
    variables: {
      ...variables,
      query: searchParams.get('q') || '*',
      productFilters: filters,
      country: storefront.i18n.country,
      language: storefront.i18n.language,
    },
  });

  return {searchResult: search};
}

function getAppliedFilters(searchParams: URLSearchParams) {
  const filters: any[] = [];
  const minPrice = searchParams.get('minPrice');
  const maxPrice = searchParams.get('maxPrice');
  if (minPrice || maxPrice) {
    const priceFilter: { min?: number; max?: number } = {};
    if (minPrice) priceFilter.min = parseFloat(minPrice);
    if (maxPrice) priceFilter.max = parseFloat(maxPrice);
    filters.push({ price: priceFilter });
  }
  const available = searchParams.get('available');
  if (available) {
    filters.push({ available: available === 'true' });
  }
  const productTypes = searchParams.getAll('productType'); // Assuming filter key is 'productType'
  if (productTypes.length > 0) {
    productTypes.forEach(type => {
       // The API expects { productType: "value" }
       filters.push({ productType: type });
    });
  }
   // Handle variant options like size or color
   searchParams.forEach((value, key) => {
    if (key.startsWith('variantOption.')) {
      const name = key.substring('variantOption.'.length);
      filters.push({ variantOption: { name: name, value: value } });
    }
  });

  // Helper function to try parsing JSON (if needed for complex filters)
  function tryParseJSON(str: string) {
    try {
      return JSON.parse(str);
    } catch {
      return null;
    }
  }

  return filters;
}


function loadDeferredData({context}: LoaderFunctionArgs) {
  return {};
}


export default function Collection() {
  const {searchResult} = useLoaderData<typeof loader>();
  // Removed unused searchParams state variable
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const totalCount = searchResult?.totalCount ?? 0;
  const filters = (searchResult?.productFilters || []) as Filter[]; // Ensure filters is always an array

  return (
    <div className="collection-page">
      <div className="catalog-container flex flex-col md:flex-row"> {/* Use flex layout */}

        {/* Mobile Filter Sidebar */}
        <aside className={`catalog-sidebar modal fixed inset-y-0 left-0 z-50 w-full max-w-xs transform bg-white shadow-xl transition-transform duration-300 ease-in-out md:hidden ${isMobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
          <div className="flex items-center justify-between border-b p-4">
            <h2 className="text-lg font-medium">Filtrar por</h2>
            <button
              className="close-sidebar p-2 text-gray-500 hover:text-gray-800"
              onClick={() => setIsMobileSidebarOpen(false)}
              aria-label="Cerrar filtros"
            >
              {/* Using a simple X icon for brevity */}
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </button>
          </div>
          <div className="p-4 overflow-y-auto"> {/* Added overflow for scrollable content */}
            <FilterSidebar filters={filters} />
          </div>
        </aside>

        {/* Desktop Filter Sidebar */}
        <aside className="catalog-sidebar hidden md:block md:w-64 lg:w-72 border-r border-gray-200 p-4 flex-shrink-0"> {/* Added flex-shrink-0 */}
           <h2 className="text-lg font-medium mb-4">Filtrar por</h2>
           <FilterSidebar filters={filters} />
        </aside>

        {/* Overlay for Mobile Sidebar */}
        {isMobileSidebarOpen && (
          <div
            className="sidebar-overlay fixed inset-0 z-40 bg-black bg-opacity-50 md:hidden"
            onClick={() => setIsMobileSidebarOpen(false)}
            aria-hidden="true" // Added for accessibility
          ></div>
        )}

        {/* Main Content Area */}
        <div className="catalog-content flex-1 p-4 md:p-6">
          <div className="catalog-results-info flex items-center justify-between mb-4">
            {/* Mobile Filter Button */}
            <button
              className="filter-button flex items-center gap-2 rounded border border-gray-300 px-3 py-1.5 text-sm md:hidden"
              onClick={() => setIsMobileSidebarOpen(true)}
              aria-label="Abrir filtros"
              aria-controls="mobile-filter-sidebar" // Added for accessibility
              aria-expanded={isMobileSidebarOpen} // Added for accessibility
            >
              <SlidersHorizontal size={16} aria-hidden="true" /> {/* Icon is decorative */}
              <span>Filtrar</span>
            </button>
            {/* Ensure results count is always visible or adjust layout */}
            <p className="results-count text-sm text-gray-600 ml-auto md:ml-0"> {/* Adjust margin */}
              {totalCount} {totalCount === 1 ? 'producto' : 'productos'} encontrado{totalCount !== 1 ? 's' : ''}
            </p>
          </div>

          {/* Product Grid */}
          {totalCount > 0 ? (
             <PaginatedResourceSection
              connection={searchResult}
              resourcesClassName="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6"
              totalCount={totalCount}
            >
              {({node: product, index}) => (
                <ProductItem
                  key={(product as any).id} // Cast to any if type is complex or unknown
                  product={product as any} // Cast to any if type is complex or unknown
                  loading={index < 8 ? 'eager' : undefined}
                />
              )}
            </PaginatedResourceSection>
          ) : (
            <p className="text-center py-10">No se encontraron productos con los filtros seleccionados.</p>
          )}
        </div>
      </div>
    </div>
  );
}

// --- GraphQL Fragments and Queries ---

const MONEY_FRAGMENT = `#graphql
  fragment MoneyFragment on MoneyV2 {
    amount
    currencyCode
  }
` as const;

const PRODUCT_CARD_FRAGMENT = `#graphql
  fragment ProductCard on Product {
    id
    title
    handle
    featuredImage {
      id
      url
      altText
      width
      height
    }
    priceRange {
      minVariantPrice {
        ...MoneyFragment
      }
      maxVariantPrice {
        ...MoneyFragment
      }
    }
    variants(first: 1) {
      nodes {
        availableForSale
      }
    }
  }
  ${MONEY_FRAGMENT}
` as const;

// Removed duplicate SEARCH_QUERY declaration

// NOTE: https://shopify.dev/docs/api/storefront/latest/queries/search
const SEARCH_QUERY = `#graphql
  query CatalogSearch(
    $country: CountryCode
    $language: LanguageCode
    $first: Int
    $last: Int
    $startCursor: String
    $endCursor: String
    $query: String!
    $productFilters: [ProductFilter!]
  ) @inContext(country: $country, language: $language) {
    search(
      first: $first,
      last: $last,
      before: $startCursor,
      after: $endCursor,
      query: $query,
      productFilters: $productFilters,
      types: [PRODUCT] # Specify searching only for products
    ) {
      nodes {
        ... on Product { # Ensure we get product fields
           ...ProductCard
        }
      }
      productFilters { # Request available filters based on the search results
        id
        label
        type # e.g., LIST, PRICE_RANGE, BOOLEAN
        values {
          id
          label
          count
          input # JSON string, e.g., {"price": {"min": 0, "max": 100}} or {"productType": "Shoes"} or {"variantOption": {"name": "Size", "value": "Large"}}
        }
      }
      pageInfo {
        hasPreviousPage
        hasNextPage
        startCursor
        endCursor
      }
      totalCount # Optional: get total count of results
    }
  }
  ${PRODUCT_CARD_FRAGMENT}
` as const;
