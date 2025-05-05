import { redirect, type LoaderFunctionArgs } from "@shopify/remix-oxygen";
import { useLoaderData, type MetaFunction, useSearchParams, useNavigate } from "@remix-run/react";
import { getPaginationVariables, Analytics } from "@shopify/hydrogen";
import type { Filter } from "@shopify/hydrogen/storefront-api-types";
import { redirectIfHandleIsLocalized } from "~/lib/redirect";
import { CollectionBreadcrumbs } from "~/components/Products-Collections/CollectionBreadcrumbs";
import { CollectionFilters } from "~/components/Products-Collections/CollectionFilters";
import { ProductGrid } from "~/components/Products-Collections/ProductGrid";
import { COLLECTION_QUERY } from "~/graphql/storefront/CollectionsQuery";
import { useEffect } from "react";
import { storeCursorForPage, getCursorForPage, clearCursorsForCollection } from "~/lib/pagination";

export const meta: MetaFunction<typeof loader> = ({data}) => {
  return [{title: `${data?.collection.title ?? ""} | Catálogo de Productos`}];
};

export async function loader(args: LoaderFunctionArgs) {
  const deferredData = loadDeferredData(args);
  const criticalData = await loadCriticalData(args);
  return {...deferredData, ...criticalData};
}

async function loadCriticalData({
  context,
  params,
  request,
}: LoaderFunctionArgs) {
  const { handle } = params;
  const { storefront } = context;
  const url = new URL(request.url);
  const searchParams = new URLSearchParams(url.search);
  
  // Get page parameter from URL if available
  const pageParam = searchParams.get("page");
  const currentPage = pageParam ? parseInt(pageParam, 10) : 1;
  const pageSize = 20;
  
  // Handle cursor-based pagination
  const cursor = searchParams.get("cursor");
  const direction = searchParams.get("direction");
  
  // Build pagination variables with proper structure for GraphQL API
  // Note: The GraphQL expects these specific parameter names
  const paginationVariables: {
    first?: number;
    last?: number;
    after?: string; // Using 'after' instead of 'endCursor'
    before?: string; // Using 'before' instead of 'startCursor'
  } = {};

  if (cursor && direction) {
    // If we have a cursor, use it for cursor-based navigation with correct param names
    if (direction === "next") {
      paginationVariables.first = pageSize;
      paginationVariables.after = cursor;
    } else if (direction === "prev") {
      paginationVariables.last = pageSize;
      paginationVariables.before = cursor;
    }
  } else {
    // Default to first page approach when no cursor is provided
    paginationVariables.first = pageSize;
  }

  if (!handle) {
    throw redirect("/collections");
  }

  // Parse filters from URL parameters
  const filters = getAppliedFilters(searchParams);

  // Build the title search string for collection query
  let titleSearchString = '';
  const titleSearch = searchParams.get("titleSearch");
  if (titleSearch && titleSearch.trim() !== '') {
    // Add title search to the query
    titleSearchString = titleSearch.trim();
  }

  // The GraphQL query expects different parameter names than what's in our paginationVariables
  // We need to map between them
  const graphqlVariables = {
    handle,
    first: paginationVariables.first,
    last: paginationVariables.last,
    endCursor: paginationVariables.after, // Map 'after' to 'endCursor' 
    startCursor: paginationVariables.before, // Map 'before' to 'startCursor'
    filters,
    titleSearch: titleSearchString || undefined, // Only include if there's a search term
  };

  const [{ collection }] = await Promise.all([
    storefront.query(COLLECTION_QUERY, {
      variables: graphqlVariables,
    }),
  ]);

  if (!collection) {
    throw new Response(`Collection ${handle} not found`, {
      status: 404,
    });
  }

  redirectIfHandleIsLocalized(request, { handle, data: collection });

  // Calculate total products by summing counts from the first filter (e.g., availability)
  let totalProducts = 0;
  if (collection.products?.filters?.[0]?.values) {
    totalProducts = collection.products.filters[0].values.reduce(
      (sum: number, value: { count: number }) => sum + value.count, // Add types here
      0
    );
  }
  // Fallback if filters are empty or structured differently
  if (totalProducts === 0 && collection.products?.nodes) {
    totalProducts = collection.products.nodes.length; // Use node count as a fallback
    // Note: This fallback might only reflect the current page count if filters are missing
  }

  const totalPages = Math.ceil(totalProducts / pageSize);
  
  return {
    collection,
    pagination: {
      currentPage,
      totalPages, // Use derived totalPages
      pageSize,
      filterString: getFilterString(searchParams),
      totalProducts, // Pass derived totalProducts
    }
  };
}

// Helper function to create a string representation of filters for caching
function getFilterString(searchParams: URLSearchParams): string {
  // Create an array of key-value pairs for all filter-related parameters
  const filterParams: string[] = [];
  searchParams.forEach((value, key) => {
    if (key === 'category' || key === 'available' || 
        key === 'minPrice' || key === 'maxPrice' ||
        key === 'titleSearch') {
      filterParams.push(`${key}=${value}`);
    }
  });
  
  // Sort to ensure consistent order regardless of how parameters were added
  filterParams.sort();
  return filterParams.join('&');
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
  const categories = searchParams.getAll('category');
  if (categories.length > 0) {
    categories.forEach(categoryJSON => {
      const parsedValue = tryParseJSON(categoryJSON);
      if (parsedValue) {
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

function loadDeferredData({context}: LoaderFunctionArgs) {
  return {};
}

export default function Collection() {
  const { collection, pagination } = useLoaderData<typeof loader>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const { 
    currentPage, 
    totalPages, 
    pageSize, 
    filterString, 
    totalProducts // Get totalProducts from pagination
  } = pagination || { 
    currentPage: 1, 
    totalPages: 1, 
    pageSize: 20,
    filterString: "",
    totalProducts: 0 // Default totalProducts
  };
  // const totalCount = collection.products?.totalCount ?? 0; // Remove this line
  const { hasNextPage, hasPreviousPage, startCursor, endCursor } = collection.products?.pageInfo || {};

  // Store cursor for current page when component renders or cursor changes
  useEffect(() => {
    if (endCursor) {
      // Store the cursor for the current page to enable direct page navigation
      storeCursorForPage(collection.handle, currentPage, endCursor, filterString);
    }
  }, [collection.handle, endCursor, currentPage, filterString]);

  // When filter parameters change, clear stored cursors to avoid inconsistent pagination
  useEffect(() => {
    const filterParams = getFilterString(searchParams);
    // If filter parameters have changed, clear the stored cursors
    if (filterParams !== filterString && filterString !== "") {
      clearCursorsForCollection(collection.handle);
    }
  }, [collection.handle, searchParams, filterString]);

  // Clear cursors when unmounting if filters have changed
  useEffect(() => {
    return () => {
      // This cleanup function runs when component unmounts
      const currentFilterString = getFilterString(searchParams);
      if (currentFilterString !== filterString) {
        clearCursorsForCollection(collection.handle);
      }
    };
  }, [collection.handle, filterString, searchParams]);

  // Helper function to generate pagination links
  const getPaginationLink = (direction: 'next' | 'prev') => {
    const newSearchParams = new URLSearchParams(searchParams);
    newSearchParams.delete('cursor');
    newSearchParams.delete('direction');

    if (direction === 'next' && endCursor) {
      newSearchParams.set('cursor', endCursor);
      newSearchParams.set('direction', 'next');
      // Update page number for UI consistency
      newSearchParams.set('page', (currentPage + 1).toString());
    } else if (direction === 'prev' && startCursor) {
      newSearchParams.set('cursor', startCursor);
      newSearchParams.set('direction', 'prev');
      // Update page number for UI consistency
      newSearchParams.set('page', (currentPage - 1).toString());
    }
    return `?${newSearchParams.toString()}`;
  };

  // Helper function to get link for specific page number
  const getPageLink = (page: number) => {
    const newSearchParams = new URLSearchParams(searchParams);
    newSearchParams.delete('cursor');
    newSearchParams.delete('direction');
    
    // If jumping to the first page, simply remove cursor parameters
    if (page === 1) {
      newSearchParams.set('page', '1');
      return `?${newSearchParams.toString()}`;
    }
    
    // For direct navigation to other pages
    newSearchParams.set('page', page.toString());
    
    // Try to get a stored cursor for this page
    const storedCursor = getCursorForPage(collection.handle, page - 1, filterString);
    if (storedCursor) {
      // If we have a stored cursor for the page before the target page, use it
      newSearchParams.set('cursor', storedCursor);
      newSearchParams.set('direction', 'next');
    }
    
    return `?${newSearchParams.toString()}`;
  };

  return (
    // Remove base horizontal padding, keep for sm and larger screens
    <div className="sm:px-3 md:px-4"> 
      <CollectionBreadcrumbs collectionTitle={collection.title} />

      {/* Reduced outer padding, adjust gap */}
      <div className="flex flex-col md:flex-row gap-3 md:gap-4 mx-auto"> 
        {/* Filter Column */}
        {collection.products?.filters && collection.products.filters.length > 0 && (
          <div className="md:w-[280px] flex-shrink-0">
            <CollectionFilters 
              filters={collection.products.filters as Filter[]} 
              totalCount={totalProducts} 
            />
          </div>
        )}

        {/* Main Content Column */}
        <div className="flex-1 w-full animate-fadeIn">
          {/* Collection indicator */}
          <div className="flex items-center justify-between mb-3 sm:mb-4"> {/* Reduced margin-bottom */}
            <p className="text-sm text-gray-600 ml-auto animate-slideUp">
              {totalProducts} {totalProducts === 1 ? "producto" : "productos"} en{" "}
              <span className="font-medium text-gray-900">{collection.title}</span>
            </p>
          </div>

          {/* Products Grid Wrapper - Keep padding for larger screens */}
          <div className="sm:p-3 md:p-4 mb-6 w-full shadow-lg border border-gray-200 rounded-lg md:bg-white animate-scaleIn delay-200"> 
            <ProductGrid 
              products={collection.products.nodes}
              totalCount={totalProducts} // Use totalProducts
              hasNextPage={hasNextPage}
              hasPreviousPage={hasPreviousPage}
              startCursor={startCursor}
              endCursor={endCursor}
              currentPage={currentPage}
              totalPages={totalPages} // Keep using derived totalPages
              getPageLink={getPageLink}
              getPaginationLink={getPaginationLink}
            />
          </div>
        </div>
      </div>

      {/* Analytics tracking */}
      <Analytics.CollectionView
        data={{
          collection: {
            id: collection.id,
            handle: collection.handle,
          },
        }}
      />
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
