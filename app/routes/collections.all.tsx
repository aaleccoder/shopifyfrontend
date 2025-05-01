import {type LoaderFunctionArgs} from '@shopify/remix-oxygen';
import {useLoaderData, type MetaFunction, useSearchParams} from '@remix-run/react';
import {getPaginationVariables} from '@shopify/hydrogen';
import {PaginatedResourceSection} from '~/components/PaginatedResourceSection';
import {ProductItem} from '~/components/ProductItem';
import type {Filter, Product} from '@shopify/hydrogen/storefront-api-types'; // Import Product type
import { FilterSidebar } from '~/components/FilterSidebar';
import { useState, useEffect } from 'react';

export const meta: MetaFunction<typeof loader> = () => {
  return [{title: `Hydrogen | Products`}];
};

export async function loader(args: LoaderFunctionArgs) {
  // Start fetching non-critical data without blocking time to first byte
  const deferredData = loadDeferredData(args);

  // Await the critical data required to render initial state of the page
  const criticalData = await loadCriticalData(args);

  return {...deferredData, ...criticalData};
}

/**
 * Load data necessary for rendering content above the fold. This is the critical data
 * needed to render the page. If it's unavailable, the whole page should 400 or 500 error.
*/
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
      // Add the query term if needed, here we search for all products '*',
      query: searchParams.get('q') || '*',
      productFilters: filters,
      // country and language context
      country: storefront.i18n.country,
      language: storefront.i18n.language,
    },
  });

  return {searchResult: search};
}

// Helper function to parse filters from URL
function getAppliedFilters(searchParams: URLSearchParams) {
  const filters: any[] = [];

  // Handle price filter (min/max)
  const minPrice = searchParams.get('minPrice');
  const maxPrice = searchParams.get('maxPrice');
  if (minPrice || maxPrice) {
    const priceFilter: { min?: number; max?: number } = {};
    if (minPrice) priceFilter.min = parseFloat(minPrice);
    if (maxPrice) priceFilter.max = parseFloat(maxPrice);
    filters.push({
      price: priceFilter,
    });
  }

  // Handle availability filter
  const available = searchParams.get('available');
  if (available) {
    filters.push({
      available: available === 'true',
    });
  }

  // Handle category filter
  const categories = searchParams.getAll('category'); // Use 'category' key from API input
  if (categories.length > 0) {
    categories.forEach(categoryJSON => {
      const parsedValue = tryParseJSON(categoryJSON); // Parse the JSON string like {"id":"..."}
      if (parsedValue) {
        // Wrap the parsed object {id: "..."} inside { category: ... } as expected by the API
        filters.push({ category: parsedValue }); 
      } else {
        console.warn(`Failed to parse category filter JSON: ${categoryJSON}`);
      }
    });
  }

  // Handle vendor filter (Commented out - Add if needed)
  /*
  const vendors = searchParams.getAll('vendor');
  if (vendors.length > 0) {
    vendors.forEach(vendor => {
      const value = tryParseJSON(vendor) || vendor;
      filters.push({
        vendor: value
      });
    });
  }
  */

  // Handle collection filter (Commented out - Add if needed)
  /*
  const collections = searchParams.getAll('collection');
  if (collections.length > 0) {
    collections.forEach(collection => {
      const value = tryParseJSON(collection) || collection;
      filters.push({
        collection: value
      });
    });
  }
  */

  // Helper function to try parsing JSON
  function tryParseJSON(str: string) {
    try {
      return JSON.parse(str);
    } catch {
      return null;
    }
  }

  return filters;
}

/**
 * Load data for rendering content below the fold. This data is deferred and will be
 * fetched after the initial page load. If it's unavailable, the page should still 200.
 * Make sure to not throw any errors here, as it will cause the page to 500.
 */
function loadDeferredData({context}: LoaderFunctionArgs) {
  // If you have deferred data loading logic, it goes here.
  // Example: const { data } = await context.storefront.query(...);
  return {};
}

export default function Collection() {
  const {searchResult} = useLoaderData<typeof loader>();
  const [searchParams] = useSearchParams();
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const totalCount = searchResult?.totalCount ?? 0;

  return (
    <div className="collection-page">
      <header className="collection-header">
        <h1 className="collection-title">Productos</h1>
        <button 
          className="mobile-filter-toggle"
          onClick={() => setIsMobileSidebarOpen(true)}
          aria-label="Toggle filters"
          aria-expanded={isMobileSidebarOpen}
        >
          <span>Filtros</span>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M3 6H21M10 12H21M17 18H21" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        </button>
      </header>

      <div className="catalog-container">
        <aside className={`catalog-sidebar modal ${isMobileSidebarOpen ? 'open' : ''}`}>
          <div className="sidebar-header">
            <h2>Filtrar por</h2>
            <button 
              className="close-sidebar"
              onClick={() => setIsMobileSidebarOpen(false)}
              aria-label="Cerrar filtros"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            </button>
          </div>
          <FilterSidebar filters={searchResult.productFilters as Filter[]} />
        </aside>
        
        {isMobileSidebarOpen && (
          <div 
            className="sidebar-overlay"
            onClick={() => setIsMobileSidebarOpen(false)}
          ></div>
        )}
        
        <div className="catalog-content">
          <div className="catalog-results-info">
            <p className="results-count">
              {totalCount} productos encontrados
            </p>
          </div>
          
          <PaginatedResourceSection
            connection={searchResult}
            resourcesClassName="products-grid"
          >
            {({node: product, index}) => (
              <ProductItem
                key={(product as any).id}
                product={product as any}
                loading={index < 8 ? 'eager' : undefined}
              />
            )}
          </PaginatedResourceSection>
        </div>
      </div>
    </div>
  );
}

const COLLECTION_ITEM_FRAGMENT = `#graphql
  fragment MoneyCollectionItem on MoneyV2 {
    amount
    currencyCode
  }
  fragment CollectionItem on Product {
    id
    handle
    title
    collections(first: 10) {
      nodes {
        id
        title
        handle
      }
    }
    featuredImage {
      id
      altText
      url
      width
      height
    }
    priceRange {
      minVariantPrice {
        ...MoneyCollectionItem
      }
      maxVariantPrice {
        ...MoneyCollectionItem
      }
    }
  }
` as const;

// NOTE: https://shopify.dev/docs/api/storefront/latest/queries/search
// Changed from CATALOG_QUERY to SEARCH_QUERY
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
           ...CollectionItem
        }
      }
      productFilters { # Request available filters based on the search results
        id
        label
        type # e.g., LIST, PRICE_RANGE
        values {
          id
          label
          count
          input # JSON string, e.g., {"price": {"min": 0, "max": 100}} or {"productType": "Shoes"}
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
  ${COLLECTION_ITEM_FRAGMENT}
` as const;
