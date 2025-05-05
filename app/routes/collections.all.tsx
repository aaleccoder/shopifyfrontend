import { redirect, type LoaderFunctionArgs } from "@shopify/remix-oxygen";
import { useLoaderData, type MetaFunction, useSearchParams } from "@remix-run/react";
import { getPaginationVariables } from "@shopify/hydrogen";
import { ProductItem } from "~/components/Products-Collections/ProductItem";
import type { Filter, Product } from "@shopify/hydrogen/storefront-api-types";
import { CollectionBreadcrumbs } from "~/components/Products-Collections/CollectionBreadcrumbs";
import { CollectionFilters } from "~/components/Products-Collections/CollectionFilters";
import { ProductGrid } from "~/components/Products-Collections/ProductGrid";
import type { ProductGridProduct } from "~/components/Products-Collections/ProductGrid";
import { COLLECTION_SEARCH_QUERY } from "~/graphql/storefront/CollectionsQuery";

export const meta: MetaFunction = () => {
  return [{ title: "Grupo Loureiro | Products" }];
};

// Define a type for our cursor map
type CursorMap = Record<number, string>;

export async function loader(args: LoaderFunctionArgs) {
  // Start fetching non-critical data without blocking time to first byte
  const deferredData = loadDeferredData(args);

  // Await the critical data required to render initial state of the page
  const criticalData = await loadCriticalData(args);

  return { ...deferredData, ...criticalData };
}

/**
 * Load data necessary for rendering content above the fold. This is the critical data
 * needed to render the page. If it's unavailable, the whole page should 400 or 500 error.
*/
async function loadCriticalData({context, request}: LoaderFunctionArgs) {
  const {storefront} = context;
  const url = new URL(request.url);
  const searchParams = new URLSearchParams(url.search);

  // Get collection filter from URL
  const collectionFilter = searchParams.get("collection");

  // Get page number from URL or default to 1
  const currentPage = Number(searchParams.get("page") || "1");
  const PAGE_SIZE = 20;

  // Pass searchParams to getPaginationVariables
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

  const {search} = await storefront.query(COLLECTION_SEARCH_QUERY, {
    variables: {
      ...variables, // This now includes first/last and startCursor/endCursor based on URL params
      query: queryString,
      productFilters: filters,
      country: storefront.i18n.country,
      language: storefront.i18n.language,
    },
  }); // Ensure this closing structure is correct

  // Store the cursor map for direct page access
  let cursorMap: CursorMap = {};
  try {
    const cursorMapParam = searchParams.get("cursorMap");
    if (cursorMapParam) {
      cursorMap = JSON.parse(decodeURIComponent(cursorMapParam)) as CursorMap;
    }
  } catch (error) {
    console.error("Error parsing cursor map:", error);
    // Continue with empty cursor map if there was an error
  }
  
  // Add current endCursor to the map if we have it
  if (search.pageInfo?.endCursor && currentPage > 0) {
    cursorMap[currentPage] = search.pageInfo.endCursor;
  }

  // Filter products by collection if a collection filter is present
  let filteredProducts = search.nodes;
  if (collectionFilter) {
    filteredProducts = search.nodes.filter((product: Product) => 
      product.collections?.nodes?.some(collection => 
        collection.handle === collectionFilter
      )
    );
  }

  // Update total count based on filtered products
  const totalCount = filteredProducts.length;
  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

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
      nodes: filteredProducts,
      totalCount,
    },
    collections: Array.from(collectionsMap.values()),
    pagination: {
      currentPage,
      totalPages,
      pageSize: PAGE_SIZE,
      cursorMap
    }
  };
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
  const { searchResult, collections, pagination } = useLoaderData<typeof loader>();
  const [searchParams, setSearchParams] = useSearchParams();
  
  const products = searchResult.nodes.map((node: Product) => node as unknown as ProductGridProduct);
  const totalCount = searchResult?.totalCount ?? 0;
  const { hasNextPage, hasPreviousPage } = searchResult.pageInfo || {};
  const { currentPage, totalPages, pageSize, cursorMap } = pagination;
  const currentCollection = searchParams.get("collection") || "";

  // Find current collection title
  const currentCollectionTitle = collections.find(c => c.handle === currentCollection)?.title;

  // Handle collection filter change
  const handleCollectionChange = (collectionHandle: string) => {
    const newSearchParams = new URLSearchParams(searchParams);
    if (collectionHandle) {
      newSearchParams.set("collection", collectionHandle);
    } else {
      newSearchParams.delete("collection");
    }
    // Reset to page 1 when changing collection
    newSearchParams.set("page", "1");
    setSearchParams(newSearchParams);
  };

  // Helper function to generate pagination links for page numbers
  const getPageLink = (page: number) => {
    const newSearchParams = new URLSearchParams(searchParams);
    
    // Set the page number
    newSearchParams.set("page", page.toString());
    
    // Set the correct cursor if we have it in our map
    if (page > 1 && cursorMap && cursorMap[page - 1]) {
      newSearchParams.set("cursor", cursorMap[page - 1]);
      newSearchParams.set("direction", "next");
    } else if (page === 1) {
      // First page doesn't need a cursor
      newSearchParams.delete("cursor");
      newSearchParams.delete("direction");
    }
    
    // Save our cursor map
    if (cursorMap && Object.keys(cursorMap).length > 0) {
      newSearchParams.set("cursorMap", encodeURIComponent(JSON.stringify(cursorMap)));
    }
    
    return `?${newSearchParams.toString()}`;
  };

  // Helper function for next/prev navigation
  const getPaginationLink = (direction: "next" | "prev") => {
    if (direction === "next" && hasNextPage) {
      return getPageLink(currentPage + 1);
    } else if (direction === "prev" && hasPreviousPage) {
      return getPageLink(currentPage - 1);
    }
    return "#";
  };

  return (
    <div className="sm:px-4 md:px-6 p-4"> 

      {/* Collection Header - New section */}
      <div className="mb-8">
        <p className="text-gray-600 !text-xl">
          {totalCount} {totalCount === 1 ? "producto encontrado" : "productos encontrados"}
        </p>
      </div>

      <div className="flex flex-col md:flex-row gap-4 md:gap-6 mx-auto"> 
        {/* Filter Column */}
        <div className="md:w-[280px] flex-shrink-0">
          {/* <div className="bg-white rounded-lg shadow-lg border border-gray-200 overflow-hidden">
            <div className="p-4">
              <h3 className="text-sm font-semibold mb-3 text-[var(--color-text-dark)]">Colecciones</h3>
              <div className="flex flex-col gap-1">
                <button
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all duration-200
                    ${!currentCollection
                      ? 'bg-gradient-to-br from-[var(--color-navy)] to-[var(--color-navy-hover)] text-white shadow-[0_2px_8px_rgba(20,54,86,0.25),inset_0_1px_0_rgba(255,255,255,0.2)]'
                      : 'hover:bg-gray-50 text-gray-700'
                    }`}
                  onClick={() => handleCollectionChange("")}
                >
                  Todas las colecciones
                </button>
                {collections.map((collection) => (
                  <button
                    key={collection.handle}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all duration-200
                      ${currentCollection === collection.handle
                        ? 'bg-gradient-to-br from-[var(--color-navy)] to-[var(--color-navy-hover)] text-white shadow-[0_2px_8px_rgba(20,54,86,0.25),inset_0_1px_0_rgba(255,255,255,0.2)]'
                        : 'hover:bg-gray-50 text-gray-700'
                      }`}
                    onClick={() => handleCollectionChange(collection.handle)}
                  >
                    {collection.title}
                  </button>
                ))}
              </div>
            </div>
          </div> */}
          {searchResult.productFilters && searchResult.productFilters.length > 0 && (
            <div className="mt-4">
              <CollectionFilters 
                filters={searchResult.productFilters as Filter[]} 
                totalCount={totalCount}
              />
            </div>
          )}
        </div>

        {/* Main Content Column */}
        <div className="flex-1 w-full">
          {/* Products Grid */}
          <div className="bg-white sm:p-4 md:p-6 mb-8 w-full md:shadow-lg md:border md:border-gray-200 md:rounded-lg animate-scaleIn delay-200"> 
            <ProductGrid 
              products={products}
              totalCount={totalCount}
              hasNextPage={hasNextPage}
              hasPreviousPage={hasPreviousPage}
              currentPage={currentPage}
              totalPages={totalPages}
              getPageLink={getPageLink}
              getPaginationLink={getPaginationLink}
            />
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
    if (key !== "q" && key !== "cursor") {
      if (!applied[key]) {
        applied[key] = [];
      }
      applied[key].push(value);
    }
  });
  return applied;
}
