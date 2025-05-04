import {type LoaderFunctionArgs} from "@shopify/remix-oxygen";
import {useLoaderData, type MetaFunction, useSearchParams, Link} from "@remix-run/react"; // Added Link
import {getPaginationVariables} from "@shopify/hydrogen";
// Removed PaginatedResourceSection import
import {ProductItem} from "~/components/ProductItem";
import type {Filter, Product} from "@shopify/hydrogen/storefront-api-types"; // Import Product type
import {FilterSidebar} from "~/components/FilterSidebar";
import {useState, useEffect} from "react";
import {SlidersHorizontal, X, Info, ChevronRight, ChevronLeft} from "lucide-react"; // Import icons, added ChevronLeft

export const meta: MetaFunction<typeof loader> = () => {
  return [{title: "Grupo Loureiro | Products"}];
};

export async function loader(args: LoaderFunctionArgs) {
  // Start fetching nonº-critical data without blocking time to first byte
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
  const url = new URL(request.url);
  const searchParams = new URLSearchParams(url.search);

  // Pass searchParams to getPaginationVariables
  const variables = getPaginationVariables(request, {
    pageBy: 12,
  });

  const filters = getAppliedFilters(searchParams);

  const {search} = await storefront.query(SEARCH_QUERY, {
    variables: {
      ...variables, // This now includes first/last and startCursor/endCursor based on URL params
      query: searchParams.get('q') || '*',
      productFilters: filters,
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
  const hasResults = totalCount > 0;
  const { hasNextPage, hasPreviousPage, startCursor, endCursor } = searchResult.pageInfo || {};

  // Helper function to generate pagination links
  const getPaginationLink = (direction: 'next' | 'prev') => {
    const newSearchParams = new URLSearchParams(searchParams);
    newSearchParams.delete('cursor'); // Remove old cursor if any
    newSearchParams.delete('direction'); // Remove old direction if any

    if (direction === 'next' && endCursor) {
      newSearchParams.set('cursor', endCursor);
      newSearchParams.set('direction', 'next');
    } else if (direction === 'prev' && startCursor) {
      newSearchParams.set('cursor', startCursor);
      newSearchParams.set('direction', 'prev');
    }
    return `?${newSearchParams.toString()}`;
  };


  return (
    <div className="p-4 sm:px-4 md:px-6">
      {/* Breadcrumbs */}
      <nav className="mb-6 animate-slideRight">
        <ol className="flex items-center space-x-2 text-sm">
          <li>
            <Link 
              to="/" 
              className="text-gray-600 hover:text-[var(--color-navy)] transition-colors"
            >
              Inicio
            </Link>
          </li>
          <ChevronRight className="h-4 w-4 text-gray-400" />
          <li>
            <Link 
              to="/collections" 
              className="text-gray-600 hover:text-[var(--color-navy)] transition-colors"
            >
              Colecciones
            </Link>
          </li>
          <ChevronRight className="h-4 w-4 text-gray-400" />
          <li>
            <span className="text-[var(--color-text-dark)] font-medium">Todos los productos</span>
          </li>
        </ol>
      </nav>

      <div className="p-0 flex flex-col md:flex-row gap-4 md:gap-6 mx-auto">
        {/* Filter Sidebar */}
        {searchResult.productFilters && searchResult.productFilters.length > 0 && (
          <>
            <div
              className={`fixed inset-y-0 left-0 z-50 w-full max-w-[85%] sm:max-w-[350px] transform shadow-2xl transition-transform duration-300 ease-in-out ${isMobileSidebarOpen ? "translate-x-0 animate-slideRight" : "-translate-x-full"} 
                md:relative md:inset-auto md:z-auto md:block md:w-auto md:min-w-[280px] md:max-w-none md:transform-none md:translate-x-0 md:border-0 md:shadow-none md:bg-transparent md:pb-6 md:pt-0 md:animate-slideLeft md:delay-100`}
              role="dialog"
              aria-modal={isMobileSidebarOpen}
              aria-labelledby="filter-heading"
            >
              {/* Card Container */}
              <div className="h-full md:h-auto overflow-hidden bg-white flex flex-col">
                {/* Mobile Header */}
                <div className="flex items-center justify-between border-b border-gray-200 p-4 md:hidden sticky top-0 bg-white z-10 shadow-sm">
                  <h2 id="filter-heading" className="text-lg font-medium text-gray-900">Filtrar por</h2>
                  <button
                    className="p-2 text-gray-500 hover:text-gray-900 transition-colors duration-200 ease-in-out rounded-full hover:bg-gray-100 active:bg-gray-200 active:scale-95"
                    onClick={() => setIsMobileSidebarOpen(false)}
                    aria-label="Cerrar filtros"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {/* Filter Content */}
                <div className="!sticky p-4 md:p-5 overflow-y-auto flex-1">
                  {/* Desktop Title */}
                  <div className="md:sticky md:top-0 md:z-10 md:pb-3 md:bg-white">
                    <h2 id="filter-heading-desktop" className="text-lg font-medium mb-4 hidden md:block p-5 border-b border-gray-200 text-gray-900">
                      Filtrar por
                    </h2>
                  </div>
                  <div className="!sticky">
                    <FilterSidebar 
                      filters={searchResult.productFilters as Filter[]} 
                      className="w-full" 
                    />
                  </div>
                </div>
                {/* Mobile Apply Button */}
                {Object.keys(getAppliedFiltersFromParams(searchParams)).length > 0 && (
                  <div className="p-4 border-t border-gray-200 bg-white md:hidden sticky bottom-0">
                    <button 
                      onClick={() => setIsMobileSidebarOpen(false)}
                      className="w-full py-2.5 px-4 rounded-lg bg-gradient-to-b from-blue-900 to-blue-950 text-white font-medium shadow-lg active:shadow-inner border border-blue-950/10 transition-all duration-200"
                    >
                      Ver {totalCount} productos
                    </button>
                  </div>
                )}
              </div>
            </div>
            {/* Mobile Overlay */}
            {isMobileSidebarOpen && (
              <div
                className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm md:hidden"
                onClick={() => setIsMobileSidebarOpen(false)}
              ></div>
            )}
          </>
        )}

        <div className="flex-1 w-full animate-fadeIn">
          <div className="flex items-center justify-between mb-4 sm:mb-6">
            {/* Filter Button - Only show if filters exist */}
            {searchResult.productFilters && searchResult.productFilters.length > 0 && (
              <button
                className="flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2.5 text-sm md:hidden bg-gradient-to-b from-white to-gray-50 shadow-sm hover:shadow active:shadow-inner active:scale-[0.98] transition-all duration-200 ease-in-out text-gray-700 animate-scaleIn"
                onClick={() => setIsMobileSidebarOpen(true)}
                aria-label="Abrir filtros"
              >
                <SlidersHorizontal className="h-4 w-4" />
                <span>Filtrar</span>
              </button>
            )}
            {/* Collection indicator */}
            <p className="text-sm text-gray-600 ml-auto animate-slideUp">
              {totalCount} {totalCount === 1 ? 'producto encontrado' : 'productos encontrados'}
            </p>
          </div>

          {/* Products Grid Container or No Results Message */}
          <div className="sm:p-4 md:p-6 mb-8 w-full md:shadow-lg md:border md:border-gray-200 md:rounded-lg md:bg-white animate-scaleIn delay-200">
            {hasResults ? (
              <>
                {/* Direct Product Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-5">
                  {searchResult.nodes.map((product, index) => (
                    <div
                      key={(product as any).id}
                      className="animate-slideUp hover-lift"
                      style={{ animationDelay: `${index * 80}ms` }}
                    >
                      <ProductItem
                        product={product as any}
                        loading={index < 8 ? "eager" : undefined}
                      />
                    </div>
                  ))}
                </div>

                {/* Pagination Buttons */}
                {(hasNextPage || hasPreviousPage) && (
                  <div className="flex justify-center items-center gap-4 mt-8 pt-6 border-t border-gray-200">
                    {hasPreviousPage && startCursor && (
                      <Link
                        to={getPaginationLink('prev')}
                        preventScrollReset // Keep scroll position if desired, remove if full page reload feel is needed
                        prefetch="intent"
                        className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-gradient-to-b from-white to-gray-100 text-gray-700 border border-gray-200 shadow-md hover:shadow-lg hover:from-gray-50 hover:to-gray-100 active:shadow-inner active:scale-[0.97] transition-all duration-200 ease-in-out"
                      >
                        <ChevronLeft className="h-4 w-4" />
                        <span>Anterior</span>
                      </Link>
                    )}
                    {hasNextPage && endCursor && (
                      <Link
                        to={getPaginationLink('next')}
                        preventScrollReset // Keep scroll position if desired, remove if full page reload feel is needed
                        prefetch="intent"
                        className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-gradient-to-b from-white to-gray-100 text-gray-700 border border-gray-200 shadow-md hover:shadow-lg hover:from-gray-50 hover:to-gray-100 active:shadow-inner active:scale-[0.97] transition-all duration-200 ease-in-out"
                      >
                        <span>Siguiente</span>
                        <ChevronRight className="h-4 w-4" />
                      </Link>
                    )}
                  </div>
                )}
              </>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 px-6 text-center animate-fadeIn">
                <div className="p-3 mb-4 rounded-full bg-gradient-to-b from-blue-100 to-blue-200 border border-blue-300 shadow-inner animate-scaleIn">
                  <Info className="h-8 w-8 text-blue-600" strokeWidth={1.5} />
                </div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2 animate-slideUp delay-200">No se encontraron productos</h3>
                <p className="text-sm text-gray-600 animate-slideUp delay-300">
                  Intenta ajustar tus filtros o busca un término diferente.
                </p>
                <Link 
                  to="/collections"
                  className="px-6 py-3 bg-gradient-to-b from-navy to-navy-hover text-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 inline-flex items-center"
                >
                  Ver todas las colecciones
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Helper to get a structured representation of applied filters
function getAppliedFiltersFromParams(params: URLSearchParams) {
  const applied: Record<string, string[]> = {};
  params.forEach((value, key) => {
    if (key !== 'q' && key !== 'cursor') {
      if (!applied[key]) {
        applied[key] = [];
      }
      applied[key].push(value);
    }
  });
  return applied;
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
    # Removed collections field as it wasn't used and adds overhead
    # collections(first: 10) {
    #   nodes {
    #     id
    #     title
    #     handle
    #   }
    # }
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
    # Add variants field to get availability
    variants(first: 1) {
      nodes {
        id
        availableForSale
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
