import {useLoaderData, Link} from "@remix-run/react";
import {type LoaderFunctionArgs, type MetaFunction} from "@shopify/remix-oxygen";
import {getPaginationVariables, Image} from "@shopify/hydrogen";
import type {CollectionFragment} from "storefrontapi.generated";
import {PaginatedResourceSection} from "~/components/PaginatedResourceSection";
import {FolderOpen, ExternalLink, FolderClosed as CollectionIcon, ChevronRight} from "lucide-react";

export const meta: MetaFunction = () => {
  return [{title: "Grupo Loureiro | Colecciones"}];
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
  const paginationVariables = getPaginationVariables(request, {
    pageBy: 8,
  });

  const [{collections}] = await Promise.all([
    context.storefront.query(COLLECTIONS_QUERY, {
      variables: paginationVariables,
    }),
    // Add other queries here, so that they are loaded in parallel
  ]);

  return {collections};
}

/**
 * Load data for rendering content below the fold. This data is deferred and will be
 * fetched after the initial page load. If it's unavailable, the page should still 200.
 * Make sure to not throw any errors here, as it will cause the page to 500.
 */
function loadDeferredData({context}: LoaderFunctionArgs) {
  return {};
}

export default function Collections() {
  const {collections} = useLoaderData<typeof loader>();
  const hasCollections = collections.nodes.length > 0;
  const fewCollections = collections.nodes.length <= 2;

  return (
    <div className="px-3 sm:px-4 md:px-6">
      {/* Breadcrumbs */}
      <nav className="py-4">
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
            <span className="text-[var(--color-text-dark)] font-medium">Colecciones</span>
          </li>
        </ol>
      </nav>

      <div className="p-5 mx-auto">
        {/* Header section with gradient background and shadow */}
        <div className="mb-8 p-6 bg-gradient-to-b from-blue-50 to-white rounded-xl border border-blue-100 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center mb-4 sm:mb-0">
              <div className="mr-4 p-3 bg-gradient-to-b from-blue-500 to-blue-600 rounded-xl shadow-lg">
                <CollectionIcon className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Colecciones</h1>
                <p className="text-sm text-gray-600 mt-1">
                  {collections.nodes.length} {collections.nodes.length === 1 ? "colección" : "colecciones"} disponibles
                </p>
              </div>
            </div>
            
            {/* Updated button with skeuomorphic design matching ProductItem */}
            <div className="inline-flex items-center px-4 py-2 rounded-lg bg-gradient-to-b from-[var(--color-fog)] to-[var(--color-steel-hover)] text-[var(--color-text-dark)] shadow-[0_2px_6px_rgba(0,0,0,0.06),inset_0_1px_0_rgba(255,255,255,0.8)] hover:shadow-[0_3px_8px_rgba(0,0,0,0.1),inset_0_1px_0_rgba(255,255,255,0.8)] active:shadow-[inset_0_2px_6px_rgba(0,0,0,0.1)] active:scale-[0.98] transition-all duration-200 border border-[rgba(0,0,0,0.05)]">
              <span className="text-sm font-medium">Explora nuestras colecciones de productos</span>
            </div>
          </div>
        </div>

        {/* Collections Content */}
        <div className="p-0 sm:p-6 mb-8 w-full bg-transparent sm:bg-white sm:shadow-lg sm:border sm:border-gray-200 sm:rounded-lg">
          {hasCollections ? (
            <PaginatedResourceSection
              connection={collections}
              totalCount={collections.nodes.length} 
              resourcesClassName={`grid ${fewCollections 
                ? "grid-cols-1 md:grid-cols-2 max-w-3xl mx-auto" 
                : "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4"} gap-2 sm:gap-4 md:gap-6`}
            >
              {/* Explicitly typed node as CollectionFragment */}
              {({node, index}: {node: CollectionFragment; index: number}) => (
                <CollectionItem
                  key={node.id} // Changed from collection.id to node.id
                  collection={node} // Changed from collection to node
                  index={index}
                  isExpanded={fewCollections}
                />
              )}
            </PaginatedResourceSection>
          ) : (
            <div className="text-center py-20">
              <div className="mx-auto w-16 h-16 mb-4 p-4 bg-gray-100 rounded-full flex items-center justify-center">
                <FolderOpen className="w-8 h-8 text-gray-400" />
              </div>
              <h2 className="text-xl font-medium text-gray-900 mb-2">No hay colecciones disponibles</h2>
              <p className="text-gray-600 mb-8">Actualmente no hay colecciones para mostrar.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function CollectionItem({
  collection,
  index,
  isExpanded = false,
}: {
  collection: CollectionFragment;
  index: number;
  isExpanded?: boolean;
}) {
  return (
    // Changed Link to div, kept group class for hover effects
    <div
      className={`group block overflow-hidden rounded-xl border border-gray-200 bg-white hover:shadow-lg transition-all duration-200 ease-in-out hover:scale-[1.02] shadow-sm ${isExpanded ? "relative" : ""}`}
      key={collection.id}
      // Removed to and prefetch props
    >
      <div className={`relative ${isExpanded ? "pt-[75%] sm:pt-[60%]" : "pt-[100%]"} bg-gradient-to-b from-gray-50 to-gray-100 overflow-hidden`}>
        {collection?.image ? (
          <Image
            alt={collection.image.altText || collection.title}
            aspectRatio={isExpanded ? "16/9" : "1/1"}
            data={collection.image}
            loading={index < 3 ? "eager" : undefined}
            sizes={isExpanded ? "(min-width: 45em) 800px, 100vw" : "(min-width: 45em) 400px, 100vw"}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-in-out group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-b from-blue-50 to-blue-100">
            <div className="flex flex-col items-center text-center p-6">
              <CollectionIcon className="w-12 h-12 mb-2 text-blue-500 opacity-50" />
              <div className="text-blue-900 font-medium">{collection.title}</div>
            </div>
          </div>
        )}
        
        {/* Gradient overlay that's always visible but gets darker on hover */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent opacity-30 group-hover:opacity-60 transition-opacity duration-300"></div>
        
        {/* Shine effect on hover */}
        <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/30 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 transform -translate-x-full group-hover:translate-x-full"></div>
      </div>
      
      <div className="p-4 sm:p-5 flex flex-col">
        <h2 className="text-lg font-medium text-gray-900 group-hover:text-blue-800 transition-colors">{collection.title}</h2>
        <div className="flex items-center justify-between mt-3">
          {/* Wrapped the button structure in a Link */}
          <Link 
            to={`/collections/${collection.handle}`}
            prefetch="intent"
            // Added inline-block to make the link wrap the button correctly
            className="inline-block"
          >
            {/* Kept the existing button div structure for styling */}
            <div className="inline-flex items-center px-3 py-1.5 rounded-full bg-gradient-to-b from-[var(--color-navy)] to-[var(--color-navy-hover)] text-white shadow-[0_2px_4px_rgba(20,54,86,0.25),inset_0_1px_0_rgba(255,255,255,0.2)] group-hover:shadow-[0_3px_6px_rgba(20,54,86,0.35),inset_0_1px_0_rgba(255,255,255,0.2)] active:shadow-[inset_0_2px_6px_rgba(0,0,0,0.2)] transition-all duration-200 border border-[rgba(0,0,0,0.05)] text-xs font-medium">
              <span>Explorar Colección</span>
              <ExternalLink className="w-3 h-3 ml-1.5 stroke-[2.5px]" />
            </div>
          </Link>
        </div>
      </div>
    </div> // Changed closing tag from </Link> to </div>
  );
}

const COLLECTIONS_QUERY = `#graphql
  fragment Collection on Collection {
    id
    title
    handle
    image {
      id
      url
      altText
      width
      height
    }
  }
  query StoreCollections(
    $country: CountryCode
    $endCursor: String
    $first: Int
    $language: LanguageCode
    $last: Int
    $startCursor: String
  ) @inContext(country: $country, language: $language) {
    collections(
      first: $first,
      last: $last,
      before: $startCursor,
      after: $endCursor
    ) {
      nodes {
        ...Collection
      }
      pageInfo {
        hasNextPage
        hasPreviousPage
        startCursor
        endCursor
      }
    }
  }
` as const;
