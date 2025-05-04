import { redirect, type LoaderFunctionArgs } from "@shopify/remix-oxygen";
import { useLoaderData, type MetaFunction, useSearchParams } from "@remix-run/react";
import { getPaginationVariables, Analytics } from "@shopify/hydrogen";
import type { Filter } from "@shopify/hydrogen/storefront-api-types";
import { redirectIfHandleIsLocalized } from "~/lib/redirect";
import { CollectionBreadcrumbs } from "~/components/Products-Collections/CollectionBreadcrumbs";
import { CollectionFilters } from "~/components/Products-Collections/CollectionFilters";
import { ProductGrid } from "~/components/Products-Collections/ProductGrid";
import { COLLECTION_QUERY } from "~/graphql/storefront/CollectionsQuery";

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
  const {handle} = params;
  const {storefront} = context;
  const url = new URL(request.url);
  const searchParams = new URLSearchParams(url.search);
  const paginationVariables = getPaginationVariables(request, {
    pageBy: 8,
  });

  if (!handle) {
    throw redirect("/collections");
  }

  // Parse filters from URL parameters
  const filters = getAppliedFilters(searchParams);

  const [{collection}] = await Promise.all([
    storefront.query(COLLECTION_QUERY, {
      variables: {
        handle, 
        ...paginationVariables,
        filters, // Pass filters to the GraphQL query
      },
    }),
  ]);

  if (!collection) {
    throw new Response(`Collection ${handle} not found`, {
      status: 404,
    });
  }

  redirectIfHandleIsLocalized(request, {handle, data: collection});

  return {
    collection,
  };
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
  const { collection } = useLoaderData<typeof loader>();
  const [searchParams] = useSearchParams();
  
  const totalCount = collection.products?.nodes?.length ?? 0;
  const { hasNextPage, hasPreviousPage, startCursor, endCursor } = collection.products?.pageInfo || {};

  // Helper function to generate pagination links
  const getPaginationLink = (direction: 'next' | 'prev') => {
    const newSearchParams = new URLSearchParams(searchParams);
    newSearchParams.delete('cursor');
    newSearchParams.delete('direction');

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
      <CollectionBreadcrumbs collectionTitle={collection.title} />

      <div className="p-0 flex flex-col md:flex-row gap-4 md:gap-6 mx-auto">
        {/* Filter Column */}
        {collection.products?.filters && collection.products.filters.length > 0 && (
          <div className="md:w-[280px] flex-shrink-0">
            <CollectionFilters 
              filters={collection.products.filters as Filter[]} 
              totalCount={totalCount}
            />
          </div>
        )}

        {/* Main Content Column */}
        <div className="flex-1 w-full animate-fadeIn">
          {/* Collection indicator */}
          <div className="flex items-center justify-between mb-4 sm:mb-6">
            <p className="text-sm text-gray-600 ml-auto animate-slideUp">
              {totalCount} {totalCount === 1 ? "producto" : "productos"} en{" "}
              <span className="font-medium text-gray-900">{collection.title}</span>
            </p>
          </div>

          {/* Products Grid */}
          <div className="sm:p-4 md:p-6 mb-8 w-full shadow-lg border border-gray-200 rounded-lg md:bg-white animate-scaleIn delay-200">
            <ProductGrid 
              products={collection.products.nodes}
              totalCount={totalCount}
              hasNextPage={hasNextPage}
              hasPreviousPage={hasPreviousPage}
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
