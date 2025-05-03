import {type LoaderFunctionArgs} from "@shopify/remix-oxygen";
import {useLoaderData, type MetaFunction, useSearchParams} from "@remix-run/react";
import {getPaginationVariables} from "@shopify/hydrogen";
import {PaginatedResourceSection} from "~/components/PaginatedResourceSection";
import {ProductItem} from "~/components/ProductItem";
import type { Collection, Filter, Product } from "@shopify/hydrogen/storefront-api-types"; // Import Collection type
import {FilterSidebar} from "~/components/FilterSidebar";
import {useState, useEffect} from "react";
import {SlidersHorizontal, X, Info, ChevronRight} from "lucide-react"; // Import icons
import { COLLECTIONS_QUERY } from '~/graphql/storefront/CollectionsQuery';
import { Link } from "@remix-run/react";

export const meta: MetaFunction<typeof loader> = () => {
  return [{title: "Grupo Loureiro | Productos"}];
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
  const variables = getPaginationVariables(request, {
    pageBy: 8,
  });
  const url = new URL(request.url);
  const searchParams = new URLSearchParams(url.search);

  // --- Step 1: Fetch all collections first ---
  const {collections: allCollectionsData} = await storefront.query(COLLECTIONS_QUERY, {
    variables: {
      first: 250, 
      country: storefront.i18n.country,
      language: storefront.i18n.language,
    },
  });
  const allCollections = allCollectionsData.nodes as (Pick<Collection, "id" | "title" | "handle">)[];

  // --- Step 2: Prepare filters ---
  const otherFilters = getAppliedFilters(searchParams);

  // Get selected collection handles from URL and convert to collection IDs
  const selectedCollectionHandles = searchParams.getAll('collectionHandle');
  
  // Create filters for each selected collection
  const collectionFilters = selectedCollectionHandles
    .map(handle => {
      const collection = allCollections.find(c => c.handle === handle);
      return collection ? { collection: collection.id } : null;
    })
    .filter((filter): filter is { collection: string } => filter !== null);

  // Combine all filters
  const combinedFilters = [...otherFilters, ...collectionFilters];

  // --- Step 3: Fetch search results using the combined filters ---
  const {search} = await storefront.query(SEARCH_QUERY, {
    variables: {
      ...variables,
      query: searchParams.get('q') || '*',
      productFilters: combinedFilters,
      country: storefront.i18n.country,
      language: storefront.i18n.language,
    },
  });

  return {
    searchResult: search,
    collections: allCollections,
  };
}

// Helper function to parse filters from URL (EXCLUDING collectionHandle/collectionId)
// This function remains unchanged from the previous step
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

  // Handle category filter (productType)
  const categories = searchParams.getAll('productType'); // Assuming 'category' filter corresponds to 'productType' in API
  if (categories.length > 0) {
    categories.forEach(categoryValue => {
      // The API likely expects the productType string directly
      filters.push({ productType: categoryValue });
      // If the input was JSON like {"productType": "Shoes"}, parsing would be needed:
      // const parsedValue = tryParseJSON(categoryValue);
      // if (parsedValue && parsedValue.productType) {
      //   filters.push({ productType: parsedValue.productType });
      // }
    });
  }

  // DO NOT handle collectionId or collectionHandle here anymore

  // Handle vendor filter (Example - uncomment and adjust if needed)
  /*
  const vendors = searchParams.getAll('productVendor'); // Use 'productVendor' key
  if (vendors.length > 0) {
    vendors.forEach(vendor => {
      filters.push({ productVendor: vendor });
    });
  }
  */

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
  // Destructure collections from loader data
  const {searchResult, collections} = useLoaderData<typeof loader>();
  const [searchParams] = useSearchParams();
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Log the filters received from the API to the browser console for debugging
  useEffect(() => {
    if (typeof window !== 'undefined') { // Ensure this only runs client-side
      console.log("Filters received from API:", searchResult?.productFilters);
    }
  }, [searchResult?.productFilters]);

  const totalCount = searchResult?.totalCount ?? 0;
  const hasResults = totalCount > 0; // Add a boolean check for clarity

  // Prepare filters for the sidebar, potentially adding collections manually later
  // Safely access productFilters with optional chaining and provide a default empty array
  const sidebarFilters = (searchResult?.productFilters as Filter[]) ?? [];

  return (
    <div className="px-4 sm:px-6 lg:px-8">
      {/* Breadcrumbs with animation */}
      <nav className="py-4 animate-slideRight">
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

      <div className="flex flex-col md:flex-row gap-4 md:gap-6 mx-auto">
        {/* Filter Sidebar with animation */}
        <div
          className={`fixed inset-y-0 left-0 z-50 w-full max-w-[85%] sm:max-w-[350px] transform shadow-2xl transition-transform duration-300 ease-in-out ${isMobileSidebarOpen ? "translate-x-0 animate-slideRight" : "-translate-x-full"} 
            md:relative md:inset-auto md:z-auto md:block md:w-auto md:min-w-[280px] md:max-w-none md:transform-none md:translate-x-0 md:border-0 md:shadow-none md:bg-transparent md:pb-6 md:pt-0 md:animate-slideLeft md:delay-100`}
          role="dialog"
          aria-modal={isMobileSidebarOpen}
          aria-labelledby="filter-heading"
        >
          {/* Card Container with animation */}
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
                  filters={sidebarFilters} // Pass filters from search
                  availableCollections={collections} // Pass fetched collections
                  className="w-full" 
                />
              </div>
            </div>
            
            {/* Mobile Apply Button */}
            {Object.keys(getAppliedFiltersFromParams(searchParams)).length > 0 && (
              <div className="p-4 border-t border-gray-200 bg-white md:hidden sticky bottom-0">
                <button 
                  onClick={() => setIsMobileSidebarOpen(false)}
                  className="w-full py-2.5 px-4 rounded-lg bg-gradient-to-b from-blue-900 to-blue-950 text-white font-medium shadow-lg active:shadow-inner border border-blue-950/10 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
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

        {/* Main content with animation */}
        <div className="flex-1 w-full animate-fadeIn">
          <div className="flex items-center justify-between mb-4 sm:mb-6">
            {/* Mobile Filter Button with animation */}
            <button
              className="flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2.5 text-sm md:hidden bg-gradient-to-b from-white to-gray-50 shadow-sm hover:shadow active:shadow-inner active:scale-[0.98] transition-all duration-200 ease-in-out text-gray-700 mr-2 animate-scaleIn"
              onClick={() => setIsMobileSidebarOpen(true)}
              aria-label="Abrir filtros"
            >
              <SlidersHorizontal className="h-4 w-4" />
              <span>Filtrar</span>
            </button>
            <p className="text-sm text-gray-600 ml-auto animate-slideUp">
              {totalCount} {totalCount === 1 ? 'producto encontrado' : 'productos encontrados'}
            </p>
          </div>

          {/* Products Grid Container or No Results Message */}
          <div className="p-0 sm:p-4 md:p-6 mb-8 w-full bg-transparent sm:bg-white sm:shadow-lg sm:border sm:border-gray-200 sm:rounded-lg animate-scaleIn delay-200">
            {hasResults ? (
              <PaginatedResourceSection
                connection={searchResult}
                resourcesClassName="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-4 md:gap-5"
                totalCount={totalCount}
              >
                {({node: product, index}) => (
                  <div 
                    className="animate-slideUp hover-lift" 
                    style={{ animationDelay: `${index * 80}ms` }}
                  >
                    <ProductItem
                      key={(product as any).id}
                      product={product as any}
                      loading={index < 8 ? "eager" : undefined}
                    />
                  </div>
                )}
              </PaginatedResourceSection>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 px-6 text-center animate-fadeIn">
                 <div className="p-3 mb-4 rounded-full bg-gradient-to-b from-blue-100 to-blue-200 border border-blue-300 shadow-inner animate-scaleIn">
                   <Info className="h-8 w-8 text-blue-600" strokeWidth={1.5} />
                 </div>
                 <h3 className="text-lg font-semibold text-gray-800 mb-2 animate-slideUp delay-200">No se encontraron productos</h3>
                 <p className="text-sm text-gray-600 animate-slideUp delay-300">
                   Intenta ajustar tus filtros o busca un término diferente.
                 </p>
                 {/* Optional: Add a button to clear filters */}
                 {/* <Link to="/collections/all" className="mt-4 ...">Clear Filters</Link> */}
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
    selectedOrFirstAvailableVariant {
      id
      availableForSale
      image {
        url
        altText
        width
        height
      }
      price {
        ...MoneyCollectionItem
      }
      compareAtPrice {
        ...MoneyCollectionItem
      }
    }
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
      first: $first
      last: $last
      before: $startCursor
      after: $endCursor
      query: $query
      productFilters: $productFilters
      types: PRODUCT # Changed from [PRODUCT] to PRODUCT
    ) {
      nodes { 
        ... on Product {
           ...CollectionItem
        }
      }
      productFilters {
        id
        label
        type
        values {
          id
          label
          count
          input
        }
      }
      pageInfo {
        hasPreviousPage
        hasNextPage
        startCursor
        endCursor
      }
      totalCount
    }
  }
  ${COLLECTION_ITEM_FRAGMENT}
` as const;
