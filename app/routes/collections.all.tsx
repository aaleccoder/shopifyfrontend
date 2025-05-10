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

  const filters = getAppliedFilters(searchParams);

  // Build the query string combining q parameter and titleSearch if present
  let queryString = searchParams.get("q") || "";
  const titleSearch = searchParams.get("titleSearch");
  if (titleSearch && titleSearch.trim() !== '') {
    // If there's already a query, combine them
    if (queryString && queryString !== "*") {
      queryString = `${queryString} ${titleSearch.trim()}`;
    } else {
      queryString = titleSearch.trim();
    }
  }
  // Default to "*" if no search terms
  if (!queryString || queryString === "") {
    queryString = "*";
  }

  // Fetch initial set of products
  // Explicitly type the result of the query if possible, or rely on inference
  const { search }: { search: { nodes: Product[], pageInfo: PageInfo, productFilters?: any[], totalCount: number } } = await storefront.query(COLLECTION_SEARCH_QUERY, {
    variables: {
      ...variables, // Includes 'first' and potentially 'after' if provided in URL
      query: queryString,
      productFilters: filters,
      country: storefront.i18n.country,
      language: storefront.i18n.language,
      sortKey: sortKey.key,
      reverse: sortKey.reverse,
    },
    cache: storefront.CacheNone(), // Disable cache for search results or use appropriate strategy
  });

  // Filter products by collection if a collection filter is present
  // Note: This filtering happens *after* the API call. Consider if filtering via API is possible.
  let filteredProducts = search.nodes;
  if (collectionFilter) {
    filteredProducts = search.nodes.filter((product: Product) =>
      product.collections?.nodes?.some(collection =>
        collection.handle === collectionFilter
      )
    );
    // Recalculate pageInfo based on filtered results - this is tricky and might not be accurate
    // for hasNextPage if filtering removes items from the end.
    // A better approach might be to include collection handle in the productFilters if possible.
    // For now, we'll use the original pageInfo but acknowledge this limitation.
  }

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
      ...search, // Contains original pageInfo and productFilters
      nodes: filteredProducts, // Use the client-side filtered products
      totalCount: search.totalCount, // Use original total count from search
      // Ensure productFilters are passed correctly
      productFilters: search.productFilters 
    },
    collections: Array.from(collectionsMap.values()),
    // Removed pagination object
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
  const initialData = useLoaderData<typeof loader>();
  const [searchParams, setSearchParams] = useSearchParams();
  const fetcher = useFetcher<LoaderData>(); // Fetcher to load more products
  const filterFetcher = useFetcher<LoaderData>(); // Fetcher for applying filters

  // Initialize totalCount and productFilters from initialData first
  const totalCount = initialData.searchResult?.totalCount ?? 0;
  const productFilters = initialData.searchResult?.productFilters;
  const collections = initialData.collections;

  const [products, setProducts] = useState<ProductGridProduct[]>(
    // Ensure initialData.searchResult.nodes exists before mapping
    initialData.searchResult?.nodes?.map((node: Product) => node as unknown as ProductGridProduct) || []
  );
  const [nextPageCursor, setNextPageCursor] = useState<string | null>(
    initialData.searchResult?.pageInfo?.endCursor ?? null
  );
  const [hasNextPage, setHasNextPage] = useState<boolean>(
    initialData.searchResult?.pageInfo?.hasNextPage ?? false
  );
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const loadMoreTriggerRef = useRef<HTMLDivElement>(null); // Ref for the element that triggers loading more
  const sortDropdownRef = useRef<HTMLDivElement>(null); // Ref for the sort dropdown

  // Derive displayed products from filterFetcher if it has data, otherwise from initial load or infinite scroll fetcher
  const displayedProducts = filterFetcher.data?.searchResult?.nodes?.map((node: Product) => node as unknown as ProductGridProduct) || products;
  const displayedProductFilters = filterFetcher.data?.searchResult?.productFilters || productFilters;
  const displayedTotalCount = filterFetcher.data?.searchResult?.totalCount ?? totalCount;
  
  // Get current sort parameter
  const currentSort = searchParams.get("sort") || "";

  // Find the current sort option label
  const currentSortOption = SORT_OPTIONS.find(option => option.value === currentSort) || SORT_OPTIONS[0];

  // Store previous search params in a ref to detect meaningful changes
  const prevSearchParamsRef = useRef<string | null>(null);

  // Refined effect to listen for URL search parameter changes
  useEffect(() => {
    // Convert current searchParams to string for comparison
    const currentParamsString = searchParams.toString();
    
    // Skip if this is the initial render or filterFetcher is already loading
    if (filterFetcher.state !== 'idle' || prevSearchParamsRef.current === null) {
      prevSearchParamsRef.current = currentParamsString;
      return;
    }
    
    // Check if there are actual changes in search-related parameters
    const prevParams = new URLSearchParams(prevSearchParamsRef.current);
    const titleSearchChanged = prevParams.get('titleSearch') !== searchParams.get('titleSearch');
    const qParamChanged = prevParams.get('q') !== searchParams.get('q');
    
    // Only reload if search parameters have changed
    if (titleSearchChanged || qParamChanged) {
      // Update the reference to current params
      prevSearchParamsRef.current = currentParamsString;
      
      // We construct the current URL with all the parameters
      const currentParams = new URLSearchParams(searchParams);
      // Reset pagination parameters when filtering changes
      currentParams.delete('cursor');
      currentParams.delete('direction');
      currentParams.delete('page');
      currentParams.delete('cursorMap');
      
      // Load data with the current filters
      const path = `/collections/all?${currentParams.toString()}`;
      filterFetcher.load(path);
    } else {
      // Update the reference without triggering a fetch
      prevSearchParamsRef.current = currentParamsString;
    }
  }, [searchParams, filterFetcher]);

  // Effect for filterFetcher data
  useEffect(() => {
    if (filterFetcher.data && filterFetcher.state === 'idle') {
      // Update products directly from filterFetcher, don't append
      setProducts(filterFetcher.data.searchResult?.nodes?.map((node: Product) => node as unknown as ProductGridProduct) || []);
      setNextPageCursor(filterFetcher.data.searchResult?.pageInfo?.endCursor ?? null);
      setHasNextPage(filterFetcher.data.searchResult?.pageInfo?.hasNextPage ?? false);
    }
  }, [filterFetcher.data, filterFetcher.state]);

  // Effect to append new products when fetcher returns data (for infinite scroll)
  useEffect(() => {
    if (!fetcher.data || fetcher.state !== 'idle' || fetcher.data === filterFetcher.data) { // Avoid processing if data is from filterFetcher
      return;
    }

    // Ensure fetcher.data.searchResult and its properties exist
    const newProducts = fetcher.data.searchResult?.nodes?.map((node: Product) => node as unknown as ProductGridProduct) || [];
    setProducts((prevProducts) => [...prevProducts, ...newProducts]);
    setNextPageCursor(fetcher.data.searchResult?.pageInfo?.endCursor ?? null);
    setHasNextPage(fetcher.data.searchResult?.pageInfo?.hasNextPage ?? false);
    setIsLoadingMore(false); // Reset loading state

  }, [fetcher.data, fetcher.state]);

  // Function to load the next page of products
  const loadMoreProducts = () => {
    if (!hasNextPage || isLoadingMore || fetcher.state !== 'idle') return;

    setIsLoadingMore(true);
    const currentParams = new URLSearchParams(searchParams);
    if (nextPageCursor) {
      currentParams.set('cursor', nextPageCursor);
      currentParams.set('direction', 'next'); // Indicate fetching the next page
    }
    // Ensure page and cursorMap are removed if they exist from previous pagination
    currentParams.delete('page');
    currentParams.delete('cursorMap');

    // Construct the path for the fetcher
    // We need to include the base path and the search parameters
    const fetcherPath = `/collections/all?${currentParams.toString()}`;
    fetcher.load(fetcherPath);
  };

  // Handle filter change
  const handleFilterChange = (newSearchParams: URLSearchParams) => {
    // Reset pagination for filters
    newSearchParams.delete('cursor');
    newSearchParams.delete('direction');
    newSearchParams.delete('page');
    newSearchParams.delete('cursorMap');

    const path = `/collections/all?${newSearchParams.toString()}`;
    filterFetcher.load(path); // Use filterFetcher to load new filtered data
    setSearchParams(newSearchParams, { replace: true, preventScrollReset: true });
  };

  // Handle sort change
  const handleSortChange = (sortValue: string) => {
    const newParams = new URLSearchParams(searchParams);
    if (sortValue) {
      newParams.set("sort", sortValue);
    } else {
      newParams.delete("sort");
    }
    
    // Instead of setSearchParams directly, use handleFilterChange to re-fetch with new sort
    handleFilterChange(newParams);
    setIsDropdownOpen(false);
  };

  // Effect for Intersection Observer
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        // Check if the trigger element is intersecting
        if (entries[0].isIntersecting) {
          loadMoreProducts();
        }
      },
      { threshold: 1.0 } // Trigger when the element is fully visible
    );

    const triggerElement = loadMoreTriggerRef.current;
    if (triggerElement) {
      observer.observe(triggerElement);
    }

    // Cleanup observer on component unmount
    return () => {
      if (triggerElement) {
        observer.unobserve(triggerElement);
      }
    };
  }, [loadMoreProducts, hasNextPage, nextPageCursor]); // Re-run effect if dependencies change

  // Effect to close sort dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (sortDropdownRef.current && !sortDropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    }

    if (isDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isDropdownOpen]);


  // Note: handleCollectionChange is removed as changing filters/collections
  // should trigger a full page navigation/reload via standard Remix links/forms,
  // which will fetch new initial data with the updated filters.

  return (
    <div className="md:px-6 md:p-4 mt-8 p-5">
      {/* Products Grid with Filters Header */}
      <div className="mb-8 w-full md:bg-white md:p-6 md:shadow-lg md:border md:border-gray-200 md:rounded-lg animate-scaleIn delay-200 relative md:z-[20]">
        {/* Filters and Sort Header */}
        {(displayedProductFilters && displayedProductFilters.length > 0) && (
          <div className="md:sticky md:top-[120px] z-[50] px-4 md:px-0">
            <div className="relative">
              <div className="absolute inset-0 hidden md:block" aria-hidden="true" />
              <div className="relative md:bg-white md:backdrop-blur-2xl">
                <div className="py-3">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4"> {/* MODIFIED: Main container for layout */}
                    {/* Unit A: Filters (CollectionFilters + ActiveFilters) */}
                    <div className="flex flex-col sm:flex-row sm:flex-wrap items-center gap-4 w-full md:w-auto"> {/* MODIFIED: Wrapper for filters */}
                      <CollectionFilters
                        filters={displayedProductFilters as Filter[]}
                        totalCount={displayedTotalCount}
                        isDesktopView={true}
                        onFilterChange={handleFilterChange} // Pass the handler
                      />
                      
                      {/* Active Filters Row */}
                      <ActiveFilters 
                        filters={displayedProductFilters as Filter[]}
                        searchParams={searchParams}
                        onFilterChange={handleFilterChange} // Pass the handler
                      />
                    </div>
                    
                    {/* Unit B: Sort Dropdown */}
                    <div className="w-full md:w-auto"> {/* MODIFIED: Wrapper for sort */}
                      <div className="flex items-center md:justify-end gap-2"> {/* MODIFIED: Inner wrapper for sort, added md:justify-end */}
                        <span className="text-sm text-gray-600 font-medium hidden md:inline">Ordenar por:</span>
                        <div className="relative w-full md:w-auto" ref={sortDropdownRef}> {/* This div is w-full on mobile, md:w-auto on desktop */}
                          <button
                            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                            className="flex items-center justify-between w-full px-4 py-2.5 text-sm text-gray-700 bg-gradient-to-b from-white to-gray-50 border border-gray-200 rounded-lg shadow-sm hover:shadow active:shadow-inner active:scale-[0.98] transition-all duration-200 ease-in-out animate-scaleIn"
                            aria-haspopup="true"
                            aria-expanded={isDropdownOpen}
                          >
                            <span>{currentSortOption.label}</span>
                            <ChevronDown className="ml-2 h-4 w-4" aria-hidden="true" />
                          </button>

                          {isDropdownOpen && (
                            <div 
                              className="absolute right-0 z-30 mt-2 w-56 origin-top-right rounded-lg bg-white border border-gray-200 shadow-xl focus:outline-none"
                              role="listbox"
                              tabIndex={-1}
                            >
                              <div className="p-1 max-h-60 overflow-auto"> {/* MODIFIED: Added p-1 for padding */}
                                {SORT_OPTIONS.map((option) => (
                                  <button
                                    key={option.value}
                                    className={`block w-full text-left px-3 py-2 text-sm rounded-md transition-colors duration-150 ease-in-out ${ /* MODIFIED: Base classes */
                                      currentSort === option.value
                                        ? "font-semibold text-gray-900 bg-gray-50 shadow-sm ring-1 ring-inset ring-gray-200" /* MODIFIED: Selected state */
                                        : "text-gray-700 hover:bg-gray-100 hover:text-gray-900 active:bg-gray-200" /* MODIFIED: Default, hover, active states */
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
          {/* Loading overlay for filterFetcher */}
          {filterFetcher.state === 'loading' && (
            <div className="absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center z-10">
              <div className="text-center">
                {/* You can use a spinner component here */}
                <svg className="animate-spin h-8 w-8 text-gray-500 mx-auto" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <p className="text-gray-500 mt-2">Aplicando filtros...</p>
              </div>
            </div>
          )}
          <ProductGrid
            products={displayedProducts}
          />
          {/* Trigger element for Intersection Observer */}
          <div ref={loadMoreTriggerRef} style={{ height: '1px', marginTop: '20px' }} />

          {/* Loading indicator */}
          {isLoadingMore && (
            <div className="text-center py-6">
              <p className="text-gray-500">Cargando más productos...</p>
            </div>
          )}

          {/* Message when all products are loaded */}
          {!hasNextPage && products.length > 0 && (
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
