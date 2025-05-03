import {redirect, type LoaderFunctionArgs} from "@shopify/remix-oxygen";
import {useLoaderData, type MetaFunction, Link, useSearchParams} from "@remix-run/react";
import {getPaginationVariables, Analytics} from "@shopify/hydrogen";
import {PaginatedResourceSection} from "~/components/PaginatedResourceSection";
import {redirectIfHandleIsLocalized} from "~/lib/redirect";
import {ProductItem} from "~/components/ProductItem";
import {SlidersHorizontal, X, Info, ChevronRight} from "lucide-react";
import {useState} from "react";
import {FilterSidebar} from "~/components/FilterSidebar";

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
  const {collection} = useLoaderData<typeof loader>();
  const [searchParams] = useSearchParams();
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const totalCount = collection.products?.nodes?.length ?? 0;
  const hasResults = totalCount > 0;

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
            <span className="text-[var(--color-text-dark)] font-medium">{collection.title}</span>
          </li>
        </ol>
      </nav>

      <div className="p-0 flex flex-col md:flex-row gap-4 md:gap-6 mx-auto">
        {/* Filter Sidebar - Only show if filters exist */}
        {collection.products?.filters && collection.products.filters.length > 0 && (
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
                      filters={collection.products.filters} 
                      className="w-full" 
                    />
                  </div>
                </div>
                
                {/* Mobile Apply Button */}
                <div className="p-4 border-t border-gray-200 bg-white md:hidden sticky bottom-0">
                  <button 
                    onClick={() => setIsMobileSidebarOpen(false)}
                    className="w-full py-2.5 px-4 rounded-lg bg-gradient-to-b from-blue-900 to-blue-950 text-white font-medium shadow-lg active:shadow-inner border border-blue-950/10 transition-all duration-200"
                  >
                    Ver {totalCount} productos
                  </button>
                </div>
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
            {collection.products?.filters && collection.products.filters.length > 0 && (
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
              {totalCount} {totalCount === 1 ? "producto" : "productos"} en <span className="font-medium text-gray-900">{collection.title}</span>
            </p>
          </div>

          {/* Products Grid Container or No Results Message */}
          <div className="sm:p-4 md:p-6 mb-8 w-full shadow-lg border border-gray-200 rounded-lg md:bg-white animate-scaleIn delay-200">
            {hasResults ? (
              <PaginatedResourceSection
                connection={collection.products}
                resourcesClassName="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-5"
                totalCount={totalCount}
              >
                {({node, index}: {node: any; index: number}) => (
                  <div 
                    className="animate-slideUp hover-lift" 
                    style={{ animationDelay: `${index * 80}ms` }}
                  >
                    <ProductItem
                      key={node.id}
                      product={node}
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
                <h3 className="text-lg font-semibold text-gray-800 mb-2 animate-slideUp delay-200">No hay productos en esta colección</h3>
                <p className="text-sm text-gray-600 mb-6 animate-slideUp delay-300">
                  Esta colección no tiene productos o están temporalmente agotados.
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

// GraphQL fragments
const PRODUCT_ITEM_FRAGMENT = `#graphql
  fragment MoneyProductItem on MoneyV2 {
    amount
    currencyCode
  }
  fragment ProductItem on Product {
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
        ...MoneyProductItem
      }
      maxVariantPrice {
        ...MoneyProductItem
      }
    }
    variants(first: 1) {
      nodes {
        id
        availableForSale
        compareAtPrice {
          ...MoneyProductItem
        }
        price {
          ...MoneyProductItem
        }
      }
    }
  }
` as const;

const COLLECTION_QUERY = `#graphql
  ${PRODUCT_ITEM_FRAGMENT}
  query Collection(
    $handle: String!
    $country: CountryCode
    $language: LanguageCode
    $first: Int
    $last: Int
    $startCursor: String
    $endCursor: String
    $filters: [ProductFilter!]
  ) @inContext(country: $country, language: $language) {
    collection(handle: $handle) {
      id
      handle
      title
      description
      products(
        first: $first,
        last: $last,
        before: $startCursor,
        after: $endCursor,
        filters: $filters
      ) {
        nodes {
          ...ProductItem
        }
        pageInfo {
          hasPreviousPage
          hasNextPage
          endCursor
          startCursor
        }
        filters {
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
      }
    }
  }
` as const;
