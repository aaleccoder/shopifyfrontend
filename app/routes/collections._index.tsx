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
  const fewCollections = collections.nodes.length <= 2;

  return (
    <div className="px-3 sm:px-4 md:px-6">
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
            <span className="text-[var(--color-text-dark)] font-medium">Colecciones</span>
          </li>
        </ol>
      </nav>

      <div className="p-3 md:p-5 mx-auto">
        {/* Header section with animation */}
        <div className="mb-8 p-6 bg-gradient-to-b from-blue-50 to-white rounded-xl border border-blue-100 shadow-sm animate-scaleIn">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center mb-4 sm:mb-0">
              <div className="mr-4 p-3 bg-gradient-to-b from-blue-500 to-blue-600 rounded-xl shadow-lg animate-borderGlow">
                <CollectionIcon className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Colecciones</h1>
                <p className="text-sm text-gray-600 mt-1">
                  {collections.nodes.length} {collections.nodes.length === 1 ? "colección" : "colecciones"} disponibles
                </p>
              </div>
            </div>
            
            {/* Updated button with hover animation */}
            <div className="inline-flex items-center px-4 py-2 rounded-lg bg-gradient-to-b from-[var(--color-fog)] to-[var(--color-steel-hover)] text-[var(--color-text-dark)] shadow-[0_2px_6px_rgba(0,0,0,0.06),inset_0_1px_0_rgba(255,255,255,0.8)] hover:shadow-[0_3px_8px_rgba(0,0,0,0.1),inset_0_1px_0_rgba(255,255,255,0.8)] active:shadow-[inset_0_2px_6px_rgba(0,0,0,0.1)] active:scale-[0.98] transition-all duration-300 border border-[rgba(0,0,0,0.05)] hover-scale">
              <span className="text-sm font-medium">Explora nuestras colecciones de productos</span>
            </div>
          </div>
        </div>

        {/* Collections Content with animation */}
        <div className="p-0 sm:p-6 mb-8 w-full bg-transparent sm:bg-white sm:shadow-lg sm:border sm:border-gray-200 sm:rounded-xl animate-fadeIn">
          {hasCollections ? (
            fewCollections ? (
              // Enhanced layout for few collections (1-2) with smaller max width and gap
              <div className="flex flex-col gap-6 md:gap-8 max-w-4xl mx-auto">
                {collections.nodes.map((node: CollectionFragment, index: number) => (
                  <div 
                    key={node.id}
                    className="animate-slideUp" 
                    style={{ animationDelay: `${index * 150}ms` }}
                  >
                    <FeaturedCollectionItem 
                      collection={node}
                      index={index}
                    />
                  </div>
                ))}
              </div>
            ) : (
              // Original grid layout for more than 2 collections
              <PaginatedResourceSection
                connection={collections}
                totalCount={collections.nodes.length} 
                resourcesClassName="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-4 md:gap-6"
              >
                {({node, index}: {node: CollectionFragment; index: number}) => (
                  <div 
                    className="animate-slideUp" 
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    <CollectionItem
                      key={node.id}
                      collection={node}
                      index={index}
                    />
                  </div>
                )}
              </PaginatedResourceSection>
            )
          ) : (
            <div className="text-center py-20 animate-fadeIn">
              <div className="mx-auto w-16 h-16 mb-4 p-4 bg-gray-100 rounded-full flex items-center justify-center animate-scaleIn">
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

// Enhanced collection item for when there are only 1-2 collections
function FeaturedCollectionItem({
  collection,
  index,
}: {
  collection: CollectionFragment;
  index: number;
}) {
  return (
    <div className={`relative overflow-hidden rounded-xl border border-gray-200 hover-lift group ${index % 2 === 0 ? "bg-gradient-to-br from-blue-50 to-white" : "bg-gradient-to-br from-amber-50 to-white"}`}>
      <div className="flex flex-col md:flex-row md:items-center">
        {/* Image section - making smaller */}
        <div className="relative w-full md:w-2/5 overflow-hidden">
          <div className="relative pt-[50%] md:pt-[65%] overflow-hidden rounded-t-xl md:rounded-l-xl md:rounded-tr-none image-zoom">
            {collection?.image ? (
              <Image
                alt={collection.image.altText || collection.title}
                aspectRatio="4/3"
                data={collection.image}
                loading={index < 3 ? "eager" : undefined}
                sizes="(min-width: 45em) 500px, 100vw"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
                <div className="flex flex-col items-center text-center p-4">
                  <CollectionIcon className="w-12 h-12 mb-2 text-blue-500 opacity-50" />
                  <div className="text-blue-900 font-medium">{collection.title}</div>
                </div>
              </div>
            )}
            
            {/* Enhanced gradient overlay with smoother transition */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/20 to-transparent opacity-0 group-hover:opacity-60 transition-opacity duration-400"></div>
            
            {/* Improved shine effect on hover */}
            <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/30 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 transform -translate-x-full group-hover:translate-x-full"></div>
          </div>
        </div>
        
        {/* Content section - reducing padding and text size */}
        <div className="w-full md:w-3/5 p-4 md:p-5 flex flex-col justify-between">
          <div>
            <h2 className="text-xl md:text-2xl font-bold text-gray-900 group-hover:text-blue-800 transition-colors duration-300 mb-2">
              {collection.title}
            </h2>
            <p className="text-sm text-gray-600 mb-4 line-clamp-3">
              {index % 2 === 0 
                ? "Descubre nuestra exclusiva selección de productos de alta calidad diseñados para satisfacer tus necesidades."
                : "Explora nuestra línea de productos premium seleccionados cuidadosamente para ofrecerte lo mejor."}
            </p>
          </div>
          
          <Link 
            to={`/collections/${collection.handle}`}
            prefetch="intent"
            className="self-start"
          >
            <div className="inline-flex items-center px-4 py-2 rounded-lg bg-gradient-to-b from-[var(--color-navy)] to-[var(--color-navy-hover)] text-white shadow-[0_2px_4px_rgba(20,54,86,0.25),inset_0_1px_0_rgba(255,255,255,0.2)] group-hover:shadow-[0_3px_10px_rgba(20,54,86,0.35),inset_0_1px_0_rgba(255,255,255,0.2)] active:shadow-[inset_0_2px_6px_rgba(0,0,0,0.2)] transition-all duration-300 border border-[rgba(0,0,0,0.05)] text-sm font-medium hover:scale-105 transform">
              <span>Explorar Colección</span>
              <ArrowRight className="w-3.5 h-3.5 ml-1.5 stroke-[2.5px]" />
            </div>
          </Link>
        </div>
      </div>
      
      {/* Bottom accent bar that animates on hover */}
      <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500 rounded-b-lg transform scale-x-0 origin-left transition-transform duration-300 group-hover:scale-x-100" />
      
      {/* Corner fold effect - skeuomorphic detail - made smaller */}
      <div className="absolute top-0 right-0 w-12 h-12 bg-gradient-to-br from-white to-gray-100 transform rotate-45 translate-x-6 -translate-y-6 shadow-[-1px_1px_2px_rgba(0,0,0,0.1)]"></div>
    </div>
  );
}

function CollectionItem({
  collection,
  index,
}: {
  collection: CollectionFragment;
  index: number;
}) {
  return (
    <div
      className="group relative overflow-hidden rounded-xl border border-gray-200 hover-lift image-zoom
                transition-all duration-300 ease-out"
      key={collection.id}
    >
      <div className="relative pt-[100%] overflow-hidden">
        {collection?.image ? (
          <Image
            alt={collection.image.altText || collection.title}
            aspectRatio="1/1"
            data={collection.image}
            loading={index < 3 ? "eager" : undefined}
            sizes="(min-width: 45em) 400px, 100vw"
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-b from-gray-50 to-gray-100">
            <div className="flex flex-col items-center text-center p-6">
              <CollectionIcon className="w-12 h-12 mb-2 text-blue-500 opacity-50" />
              <div className="text-blue-900 font-medium">{collection.title}</div>
            </div>
          </div>
        )}
        
        {/* Enhanced gradient overlay with smoother transition */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent opacity-0 group-hover:opacity-60 transition-opacity duration-400"></div>
        
        {/* Improved shine effect on hover */}
        <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/30 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 transform -translate-x-full group-hover:translate-x-full"></div>
      </div>
      
      <div className="p-4 sm:p-5 flex flex-col">
        <h2 className="text-lg font-medium text-gray-900 group-hover:text-blue-800 transition-colors duration-300">{collection.title}</h2>
        <div className="flex items-center justify-between mt-4">
          <Link 
            to={`/collections/${collection.handle}`}
            prefetch="intent"
            className="inline-block"
          >
            <div className="inline-flex items-center px-3 py-1.5 rounded-full bg-gradient-to-b from-[var(--color-navy)] to-[var(--color-navy-hover)] text-white shadow-[0_2px_4px_rgba(20,54,86,0.25),inset_0_1px_0_rgba(255,255,255,0.2)] group-hover:shadow-[0_3px_10px_rgba(20,54,86,0.35),inset_0_1px_0_rgba(255,255,255,0.2)] active:shadow-[inset_0_2px_6px_rgba(0,0,0,0.2)] transition-all duration-300 border border-[rgba(0,0,0,0.05)] text-xs font-medium hover:scale-105 transform">
              <span>Explorar Colección</span>
              <ExternalLink className="w-3 h-3 ml-1.5 stroke-[2.5px]" />
            </div>
          </Link>
        </div>
      </div>
      
      {/* Bottom accent bar that animates on hover */}
      <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500 rounded-b-lg transform scale-x-0 origin-left transition-transform duration-300 group-hover:scale-x-100" />
    </div>
  );
}
