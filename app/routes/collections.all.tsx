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

  // Use a fixed page size for infinite scroll
  const PAGE_SIZE = 10;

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

export default function Collection() {
  const initialData = useLoaderData<typeof loader>();
  const [searchParams] = useSearchParams();
  const fetcher = useFetcher<LoaderData>(); // Fetcher to load more products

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

  const loadMoreTriggerRef = useRef<HTMLDivElement>(null); // Ref for the element that triggers loading more

  const totalCount = initialData.searchResult?.totalCount ?? 0;
  const collections = initialData.collections;
  // Use filters from initial load, ensure it exists
  const productFilters = initialData.searchResult?.productFilters;

  // Effect to append new products when fetcher returns data
  useEffect(() => {
    if (!fetcher.data || fetcher.state !== 'idle') {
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


  // Note: handleCollectionChange is removed as changing filters/collections
  // should trigger a full page navigation/reload via standard Remix links/forms,
  // which will fetch new initial data with the updated filters.

  return (
    <div className="sm:px-4 md:px-6 p-4">

      {/* Collection Header */}
      <div className="mb-8">
        <p className="text-gray-600 !text-xl">
          {totalCount} {totalCount === 1 ? "producto encontrado" : "productos encontrados"}
        </p>
        {/* Consider adding breadcrumbs back if needed */}
        {/* <CollectionBreadcrumbs collectionTitle={currentCollectionTitle} /> */}
      </div>

      <div className="flex flex-col md:flex-row gap-4 md:gap-6 mx-auto">
        {/* Filter Column */}
        <div className="md:w-[280px] flex-shrink-0">
           {/* Render filters using productFilters from the initial load */}
           {/* Check if productFilters exists and has length */}
           {productFilters && productFilters.length > 0 && (
            <div className="mt-4">
              <CollectionFilters
                filters={productFilters as Filter[]} // Cast might be needed depending on exact type
                totalCount={totalCount} // Pass total count if needed by filters
              />
            </div>
          )}
        </div>

        {/* Main Content Column */}
        <div className="flex-1 w-full">
          {/* Products Grid */}
          <div className="bg-white sm:p-4 md:p-6 mb-8 w-full md:shadow-lg md:border md:border-gray-200 md:rounded-lg animate-scaleIn delay-200">
            <ProductGrid
              products={products} // Pass the combined list of products
              // Remove pagination props
            />
            {/* Trigger element for Intersection Observer */}
            <div ref={loadMoreTriggerRef} style={{ height: '1px', marginTop: '20px' }} />

            {/* Loading indicator */}
            {isLoadingMore && (
              <div className="text-center py-6">
                <p className="text-gray-500">Cargando más productos...</p>
                {/* Optional: Add a spinner */}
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
