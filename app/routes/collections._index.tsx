import {useLoaderData, Link} from "@remix-run/react";
import {type LoaderFunctionArgs, type MetaFunction} from "@shopify/remix-oxygen";
import {getPaginationVariables, Image} from "@shopify/hydrogen";
import type {CollectionFragment} from "storefrontapi.generated";
import {PaginatedResourceSection} from "~/components/Reusables/PaginatedResourceSection";
import {FolderOpen, ExternalLink, FolderClosed as CollectionIcon, ChevronRight} from "lucide-react";
import { STORE_COLLECTIONS_QUERY } from "~/graphql/storefront/CollectionsQuery";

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
    context.storefront.query(STORE_COLLECTIONS_QUERY, {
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

  return (
    <div className="p-4 sm:px-4 md:px-6">
      {/* Collection breadcrumbs */}
      <nav className="mb-4">
        <ol className="flex items-center space-x-2 text-sm">
          <li>
            <Link to="/" className="text-gray-500 hover:text-gray-800 transition-colors">
              Inicio
            </Link>
          </li>
          <ChevronRight className="h-4 w-4 text-gray-400" />
          <li className="font-medium text-gray-800">Colecciones</li>
        </ol>
      </nav>

      <div className="flex flex-col md:flex-row gap-4 md:gap-6 mx-auto">
        {/* Main Content Column */}
        <div className="flex-1 w-full animate-fadeIn">
          {/* Collection indicator */}
          <div className="flex items-center justify-between mb-4 sm:mb-6">
            <p className="text-sm text-gray-600 ml-auto animate-slideUp">
              {collections.nodes.length} {collections.nodes.length === 1 ? "colección" : "colecciones"}
            </p>
          </div>

          {/* Collections Grid */}
          <div className="sm:p-4 md:p-6 mb-8 w-full md:shadow-lg md:border md:border-gray-200 md:rounded-lg md:bg-white animate-scaleIn delay-200">
            {hasCollections ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {collections.nodes.map((collection: CollectionFragment, index: number) => (
                  <Link 
                    key={collection.id}
                    to={`/collections/${collection.handle}`}
                    className="group block overflow-hidden rounded-lg border border-gray-200 bg-white hover:border-gray-300 transition-all duration-300"
                    prefetch="intent"
                  >
                    <div className="relative aspect-[3/2] overflow-hidden bg-gray-100">
                      {collection?.image ? (
                        <Image
                          alt={collection.image.altText || collection.title}
                          aspectRatio="3/2"
                          data={collection.image}
                          loading={index < 3 ? "eager" : undefined}
                          sizes="(min-width: 45em) 400px, 100vw"
                          className="absolute inset-0 h-full w-full object-cover transform transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <CollectionIcon className="h-12 w-12 text-gray-400" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                    </div>
                    <div className="p-4">
                      <h2 className="text-base font-medium text-gray-900 group-hover:text-gray-600 transition-colors">
                        {collection.title}
                      </h2>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <CollectionIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h2 className="text-lg font-medium text-gray-900">No hay colecciones disponibles</h2>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
