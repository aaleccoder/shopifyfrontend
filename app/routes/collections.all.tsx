import { redirect, type LoaderFunctionArgs } from "@shopify/remix-oxygen";
import { useLoaderData, type MetaFunction, useSearchParams, useFetcher, Link } from "@remix-run/react";
import { getPaginationVariables } from "@shopify/hydrogen";
import { ProductItem } from "~/components/Products-Collections/ProductItem";
import type { Filter, Product, PageInfo } from "@shopify/hydrogen/storefront-api-types";
import { CollectionBreadcrumbs } from "~/components/Products-Collections/CollectionBreadcrumbs";
import { CollectionFilters } from "~/components/Products-Collections/CollectionFilters";
import { ProductGrid } from "~/components/Products-Collections/ProductGrid";
import type { ProductGridProduct } from "~/components/Products-Collections/ProductGrid";
import { COLLECTION_SEARCH_QUERY } from "~/graphql/storefront/CollectionsQuery";
import { useEffect, useState, useRef } from "react";
import { ActiveFilters } from "~/components/Products-Collections/ActiveFilters";
import { ChevronDown } from "lucide-react";

export const meta: MetaFunction = () => {
  return [{ title: "Grupo Loureiro | Products" }];
};

// Define the expected shape of the loader data
interface LoaderData {
  searchResult: {
    nodes: Product[]; // Use the imported Product type
    pageInfo: PageInfo; // Use the imported PageInfo type
    productFilters?: { // Define structure based on usage
      id: string;
      label: string;
      type: string;
      values: {
        id: string;
        label: string;
        count: number;
        input: string; // JSON stringified object
      }[];
    }[];
    totalCount: number;
  };
  collections: { handle: string; title: string }[];
}

// Define sort options
export type SortParam = 
  | "price-low-high" 
  | "price-high-low" 
  | "";

export async function loader(args: LoaderFunctionArgs) {
  // Start fetching non-critical data without blocking time to first byte
  // const deferredData = loadDeferredData(args); // Removed deferred data for simplicity, can be added back if needed

  // Await the critical data required to render initial state of the page
  const criticalData = await loadCriticalData(args);

  // return { ...deferredData, ...criticalData };
  return criticalData; // Return only critical data now
}

/**
 * Load data necessary for rendering content above the fold. This is the critical data
 * needed to render the page. If it's unavailable, the whole page should 400 or 500 error.
*/
async function loadCriticalData({context, request}: LoaderFunctionArgs): Promise<LoaderData> {
  const {storefront} = context;
  const url = new URL(request.url);
  const searchParams = new URLSearchParams(url.search);

  // Get collection filter from URL
  const collectionFilter = searchParams.get("collection");
  
  // Get sort option from URL
  const sortParam = searchParams.get("sort") as SortParam || "";

  // Convert sort param to Shopify's sort key
  const sortKey = getSortKeyFromParam(sortParam);

  // Use a fixed page size for infinite scroll
  const PAGE_SIZE = 50;

  // Pass searchParams to getPaginationVariables - it handles 'first' and 'after' (cursor)
  const variables = getPaginationVariables(request, {
    pageBy: PAGE_SIZE,
  });

  // Get applied filters and add collection filter if present
  const filters = getAppliedFilters(searchParams);
  if (collectionFilter) {
    filters.push({
      productType: collectionFilter // Add collection as a product type filter
    });
  }

  // Build the query string combining q parameter and titleSearch if present
  let queryString = "";
  const searchQuery = searchParams.get("q");
  const titleSearch = searchParams.get("titleSearch");

  if (searchQuery && searchQuery.trim() !== "") {
    queryString = searchQuery.trim();
  } else if (titleSearch && titleSearch.trim() !== "") {
    queryString = titleSearch.trim();
  }

  // Default to "*" if no search terms to show all products
  if (!queryString) {
    queryString = "*";
  }

  // Fetch products with API-level filtering
  const { search }: { search: { nodes: Product[], pageInfo: PageInfo, productFilters?: any[], totalCount: number } } = await storefront.query(COLLECTION_SEARCH_QUERY, {
    variables: {
      ...variables,
      query: queryString,
      productFilters: filters,
      country: storefront.i18n.country,
      language: storefront.i18n.language,
      sortKey: sortKey.key,
      reverse: sortKey.reverse,
    },
    cache: storefront.CacheNone(),
  });

  // Update the collection gathering logic to use Map for uniqueness
  const collectionsMap = new Map<string, { handle: string; title: string }>();
  search.nodes.forEach((product: Product) => {
    product.collections?.nodes?.forEach(collection => {
      if (collection.handle && collection.title) {
        collectionsMap.set(collection.handle, {
          handle: collection.handle,
          title: collection.title
        });
      }
    });
  });

  return {
    searchResult: {
      ...search,
      nodes: search.nodes,
      totalCount: search.totalCount,
      productFilters: search.productFilters 
    },
    collections: Array.from(collectionsMap.values()),
  };
}

// Convert URL sort param to Shopify API sort options
function getSortKeyFromParam(sortParam: SortParam): { key: string; reverse: boolean } {
  switch (sortParam) {
    case "price-high-low":
      return { key: "PRICE", reverse: true };
    case "price-low-high":
      return { key: "PRICE", reverse: false };
    default:
      return { key: "RELEVANCE", reverse: false };
  }
}

// Helper function to parse filters from URL
function getAppliedFilters(searchParams: URLSearchParams) {
  const filters: any[] = [];

  // Handle price filter (min/max)
  const minPrice = searchParams.get("minPrice");
  const maxPrice = searchParams.get("maxPrice");
  if (minPrice || maxPrice) {
    const priceFilter: { min?: number; max?: number } = {};
    if (minPrice) priceFilter.min = parseFloat(minPrice);
    if (maxPrice) priceFilter.max = parseFloat(maxPrice);
    filters.push({
      price: priceFilter,
    });
  }

  // Handle availability filter
  const available = searchParams.get("available");
  if (available) {
    filters.push({
      available: available === "true",
    });
  }

  // Handle category filter
  const categories = searchParams.getAll("category"); // Use 'category' key from API input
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

// Sort options with labels for display
const SORT_OPTIONS = [
  { label: "Relevancia", value: "" },
  { label: "Precio: Menor a mayor", value: "price-low-high" },
  { label: "Precio: Mayor a menor", value: "price-high-low" },
];

export default function Collection() {
  const loaderData = useLoaderData<typeof loader>();
  const [currentSearchParams, setSearchParams] = useSearchParams();
  const infiniteScrollFetcher = useFetcher<LoaderData>();
  const filterOrSortFetcher = useFetcher<LoaderData>();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // Store the previous fetcher state to detect when it transitions from loading to idle
  const prevFetcherStateRef = useRef<string | undefined>();
  const sortDropdownRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    prevFetcherStateRef.current = filterOrSortFetcher.state;
  }); // Runs after every render, so prevFetcherStateRef.current has the value from the PREVIOUS render cycle

  let activeData: LoaderData;
  if (
    prevFetcherStateRef.current === 'loading' &&      // It WAS loading
    filterOrSortFetcher.state === 'idle' &&          // Now it's idle
    filterOrSortFetcher.data                         // And it has data
  ) {
    // This means the filterOrSortFetcher has just completed an action (filter/sort on the page).
    // Its data is the most current for this scenario.
    activeData = filterOrSortFetcher.data;
  } else {
    // This covers:
    // 1. Initial page load (filterOrSortFetcher hasn't run or just completed).
    // 2. Navigation to the page (e.g., from SearchForm), where loaderData is new.
    // 3. filterOrSortFetcher is currently loading or has not been used yet in a way that should override loaderData.
    activeData = loaderData;
  }

  // --- Products State for Infinite Scroll & Initial Load/Filter Changes ---
  const [displayedProductsList, setDisplayedProductsList] = useState<ProductGridProduct[]>([]);

  // Effect to initialize/reset products when activeData's primary nodes change
  // This handles initial load, search navigation, and filter/sort changes.
  useEffect(() => {
    const newNodes = activeData.searchResult?.nodes?.map(p => p as unknown as ProductGridProduct) || [];
    setDisplayedProductsList(newNodes);
  }, [activeData.searchResult?.nodes]); // Key dependency

  // --- Effect for handling clicks outside the sort dropdown ---
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (sortDropdownRef.current && !sortDropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };

    if (isDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isDropdownOpen]);

  // Effect to append products from infiniteScrollFetcher
  useEffect(() => {
    // Only proceed if the fetcher is idle and has new data.
    if (infiniteScrollFetcher.state === 'idle' && infiniteScrollFetcher.data?.searchResult?.nodes) {
      const newFetchedProducts = infiniteScrollFetcher.data.searchResult.nodes.map(p => p as unknown as ProductGridProduct) || [];

      if (newFetchedProducts.length > 0) {
        // Append the new products. 
        // The ProductGrid should handle duplicate items if any, or ensure keys are unique.
        // This simplified append assumes loadMoreProducts is triggered correctly and newFetchedProducts are indeed the next set.
        setDisplayedProductsList(prevProducts => {
          // Basic check to prevent adding the exact same block of products if the fetcher data doesn't clear
          // and this effect somehow re-runs with the same data.
          if (prevProducts.length > 0 && newFetchedProducts.length > 0) {
            const lastPrevId = prevProducts[prevProducts.length - 1]?.id;
            const firstNewId = newFetchedProducts[0]?.id;
            if (prevProducts.find(p => p.id === firstNewId)) {
              // Already have these products, likely a re-run with same data, don't append.
              return prevProducts;
            }
          }
          return [...prevProducts, ...newFetchedProducts];
        });
      }
    }
    // Removed displayedProductsList from dependencies to prevent re-running when it's reset by filter changes.
    // This effect should solely react to the infiniteScrollFetcher's own data.
  }, [infiniteScrollFetcher.state, infiniteScrollFetcher.data?.searchResult?.nodes]);


  // --- Derived data from activeData (primary source) ---
  const apiFilters = activeData.searchResult?.productFilters || [];
  const totalCountFromActiveData = activeData.searchResult?.totalCount ?? 0;
  const collectionsFromActiveData = activeData.collections; // Assuming this is relatively stable

  // --- Page Info for Infinite Scroll ---
  // The source of truth for pagination for "load more" should be the latest fetch for *more* items.
  // If filter/sort just happened, activeData is the new "page 1".
  const pageInfoForNextLoad = infiniteScrollFetcher.data?.searchResult?.pageInfo || activeData.searchResult?.pageInfo;

  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const loadMoreTriggerRef = useRef<HTMLDivElement>(null);


  // --- Load More Products (Infinite Scroll) ---
  const loadMoreProducts = () => {
    if (!pageInfoForNextLoad?.hasNextPage || isLoadingMore || infiniteScrollFetcher.state !== 'idle') return;

    setIsLoadingMore(true);
    const paramsForNextPage = new URLSearchParams(currentSearchParams);
    if (pageInfoForNextLoad?.endCursor) {
      paramsForNextPage.set('cursor', pageInfoForNextLoad.endCursor);
      paramsForNextPage.set('direction', 'next');
    }
    paramsForNextPage.delete('page'); // Ensure these are not present
    paramsForNextPage.delete('cursorMap');

    const fetcherPath = `/collections/all?${paramsForNextPage.toString()}`;
    infiniteScrollFetcher.load(fetcherPath);
  };

  // Effect to reset isLoadingMore when infiniteScrollFetcher completes
  useEffect(() => {
    if (infiniteScrollFetcher.state === 'idle') {
      setIsLoadingMore(false);
    }
  }, [infiniteScrollFetcher.state]);


  // --- Handle Filter Change ---
  const handleFilterChange = (newSearchParams: URLSearchParams) => {
    newSearchParams.delete('cursor');
    newSearchParams.delete('direction');
    newSearchParams.delete('page');
    newSearchParams.delete('cursorMap');

    setSearchParams(newSearchParams, { replace: true, preventScrollReset: true });
    // filterOrSortFetcher will cause activeData to update, then products list.
    filterOrSortFetcher.load(`/collections/all?${newSearchParams.toString()}`);
  };

  // --- Handle Sort Change ---
  const handleSortChange = (sortValue: string) => {
    const newParams = new URLSearchParams(currentSearchParams);
    if (sortValue) {
      newParams.set("sort", sortValue);
    } else {
      newParams.delete("sort");
    }
    handleFilterChange(newParams); // Uses the same fetcher and logic
    setIsDropdownOpen(false);
  };

  // --- Intersection Observer for Infinite Scroll ---
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && pageInfoForNextLoad?.hasNextPage) {
          loadMoreProducts();
        }
      },
      { threshold: 1.0 }
    );
    const trigger = loadMoreTriggerRef.current;
    if (trigger) observer.observe(trigger);
    return () => {
      if (trigger) observer.unobserve(trigger);
    };
  }, [loadMoreProducts, pageInfoForNextLoad?.hasNextPage, loadMoreTriggerRef.current]); // Added trigger to deps


  // --- UI Display ---
  const currentSort = currentSearchParams.get("sort") || "";
  const currentSortOption = SORT_OPTIONS.find(opt => opt.value === currentSort) || SORT_OPTIONS[0];
  
  // The 'filters' prop for ActiveFilters should be the API filter definitions.
  // The 'searchParams' prop tells ActiveFilters what's currently selected.
  const filtersForUI = apiFilters; // from activeData
  const totalCountForUI = totalCountFromActiveData; // from activeData
  
  // Logic for what ActiveFilters displays (it already handles 'titleSearch' internally from searchParams)
  // The `filtersForActiveDisplay` variable mentioned in comments might have been a misunderstanding.
  // `ActiveFilters` itself computes displayable active filters from its `filters` and `searchParams` props.

  return (
    <div className="md:px-6 md:p-4 mt-4">
      {/* Products Grid with Filters Header */}
      <div className="mb-8 w-full md:bg-white md:p-6 md:shadow-lg md:border md:border-gray-200 md:rounded-lg animate-scaleIn delay-200 relative md:z-[20]">
        {/* Filters and Sort Header */}
        {/* Conditionally render based on apiFilters having items */}
        {(filtersForUI.length > 0 || currentSearchParams.get('titleSearch')) && ( // Show if API filters exist OR a text search is active
          <div className="md:sticky md:top-[120px] z-[50] px-4 md:px-0">
            <div className="relative">
              <div className="absolute inset-0 hidden md:block" aria-hidden="true" />
              <div className="relative md:bg-white md:backdrop-blur-2xl">
                <div className="py-3">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-4 flex-1">
                      <CollectionFilters
                        filters={filtersForUI as Filter[]}
                        totalCount={totalCountForUI}
                        isDesktopView={true}
                        onFilterChange={handleFilterChange}
                      />
                      
                      {/* Active Filters Row */}
                      <ActiveFilters 
                        filters={filtersForUI as Filter[]} // Pass the API filter definitions
                        searchParams={currentSearchParams} // Pass the current URL search params
                        onFilterChange={handleFilterChange}
                      />
                    </div>
                    
                    {/* Sort Dropdown */}
                    <div className="relative z-20 shrink-0" ref={sortDropdownRef}>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-600 font-medium hidden md:inline">Ordenar por:</span>
                        <div className="relative">
                          <button
                            type="button"
                            className="flex items-center justify-between min-w-[160px] px-4 py-2.5 text-sm bg-gradient-to-b from-white to-[#f9fafb] border border-gray-300 rounded-lg shadow-sm hover:shadow active:shadow-inner active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-blue-500 text-gray-700 transition-all duration-200"
                            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                            aria-haspopup="listbox"
                            aria-expanded={isDropdownOpen}
                          >
                            <span>{currentSortOption.label}</span>
                            <ChevronDown className={`ml-2 h-4 w-4 transition-transform duration-200 ${isDropdownOpen ? "transform rotate-180" : ""}`} aria-hidden="true" />
                          </button>

                          {isDropdownOpen && (
                            <div 
                              className="absolute right-0 z-30 mt-2 w-48 origin-top-right rounded-lg bg-white shadow-xl ring-1 ring-black ring-opacity-5 border border-gray-200 focus:outline-none overflow-hidden"
                              role="listbox"
                              tabIndex={-1}
                            >
                              <div className="py-1 max-h-60 overflow-auto">
                                {SORT_OPTIONS.map((option) => (
                                  <button
                                    key={option.value}
                                    className={`block w-full text-left px-4 py-2.5 text-sm transition-colors duration-150 ${
                                      currentSort === option.value
                                        ? "bg-gradient-to-r from-blue-50 to-blue-100 text-blue-800 font-medium"
                                        : "text-gray-700 hover:bg-gray-50"
                                    }`}
                                    onClick={() => handleSortChange(option.value)}
                                    role="option"
                                    aria-selected={currentSort === option.value}
                                  >
                                    {option.label}
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Products Grid */}
        <div className="mt-6 relative"> {/* Added relative positioning for loading overlay */}
          {/* Loading overlay for filterOrSortFetcher */}
          {filterOrSortFetcher.state === 'loading' && (
            <div className="absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center z-10">
              <div className="text-center">
                <svg className="animate-spin h-8 w-8 text-gray-500 mx-auto" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <p className="text-gray-500 mt-2">Aplicando filtros...</p>
              </div>
            </div>
          )}
          <ProductGrid
            products={displayedProductsList} // Use the state that accumulates products
          />
          {/* Trigger element for Intersection Observer */}
          {pageInfoForNextLoad?.hasNextPage && ( // Only show trigger if there's a next page
             <div ref={loadMoreTriggerRef} style={{ height: '1px', marginTop: '20px' }} />
          )}

          {/* Loading indicator for infinite scroll */}
          {isLoadingMore && (
            <div className="text-center py-6">
              <p className="text-gray-500">Cargando más productos...</p>
            </div>
          )}

          {/* Message when all products are loaded */}
          {!pageInfoForNextLoad?.hasNextPage && displayedProductsList.length > 0 && (
             <div className="text-center py-6 text-gray-500">
               Has llegado al final.
             </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Helper to get a structured representation of applied filters
function getAppliedFiltersFromParams(params: URLSearchParams) {
  const applied: Record<string, string[]> = {};
  params.forEach((value, key) => {
    if (key !== "q" && key !== "cursor") {
      if (!applied[key]) {
        applied[key] = [];
      }
      applied[key].push(value);
    }
  });
  return applied;
}
