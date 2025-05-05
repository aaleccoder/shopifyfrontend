import {
  type LoaderFunctionArgs,
  type ActionFunctionArgs,
} from '@shopify/remix-oxygen';
import {useLoaderData, type MetaFunction} from '@remix-run/react';
import {getPaginationVariables, Analytics} from '@shopify/hydrogen';
import {FilterSidebar} from '~/components/Products-Collections/FilterSidebar';
import {ProductGrid} from '~/components/Products-Collections/ProductGrid';
import {CollectionBreadcrumbs} from '~/components/Products-Collections/CollectionBreadcrumbs';
import type {Filter} from '@shopify/hydrogen/storefront-api-types';
import {
  type RegularSearchReturn,
  type PredictiveSearchReturn,
  getEmptyPredictiveSearchResult,
} from '~/lib/search';
import {SEARCH_QUERY} from '~/graphql/storefront/search';
import {PREDICTIVE_SEARCH_QUERY} from '~/graphql/storefront/predictiveSearch';

export const meta: MetaFunction = () => {
  return [{title: `Grupo Loureiro | Búsqueda`}];
};

export async function loader({request, context}: LoaderFunctionArgs) {
  const url = new URL(request.url);
  const isPredictive = url.searchParams.has('predictive');
  const searchPromise: Promise<PredictiveSearchReturn | RegularSearchReturn> =
    isPredictive
      ? predictiveSearch({request, context})
      : regularSearch({request, context});

  searchPromise.catch((error: Error) => {
    console.error(error);
    return {term: '', result: null, error: error.message};
  });

  return await searchPromise;
}

export default function SearchPage() {
  const {type, term, result, error} = useLoaderData<typeof loader>();
  if (type === 'predictive') return null;
  
  const products = result?.items?.products?.nodes || [];
  const productFilters = result?.items?.products?.filters || [];
  const totalCount = products.length;
  const pageInfo = result?.items?.products?.pageInfo;

  return (
    <div className="p-4 sm:px-4 md:px-6">
      <CollectionBreadcrumbs collectionTitle={`Búsqueda: ${term}`} />

      {error && (
        <div className="bg-error/10 border border-error/30 text-text-dark p-4 rounded-lg mb-8 animate-fadeIn">
          <div className="flex items-center">
            <svg className="h-5 w-5 text-error mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <p>{error}</p>
          </div>
        </div>
      )}

      <div className="p-0 flex flex-col md:flex-row gap-4 md:gap-6 mx-auto">
        {/* Filter Column */}
        {productFilters && productFilters.length > 0 && (
          <div className="md:w-[280px] flex-shrink-0">
            <FilterSidebar 
              filters={productFilters as Filter[]} 
              totalCount={totalCount}
            />
          </div>
        )}

        {/* Main Content Column */}
        <div className="flex-1 w-full animate-fadeIn">
          {/* Search Results Indicator */}
          <div className="flex items-center justify-between mb-4 sm:mb-6">
            <p className="text-sm text-gray-600 ml-auto animate-slideUp">
              {totalCount} {totalCount === 1 ? "resultado" : "resultados"} para "{term}"
            </p>
          </div>

          {/* Products Grid */}
          {!term || !products.length ? (
            <div className="p-12 text-center max-w-4xl mx-auto bg-white rounded-2xl shadow-md border border-steel animate-fadeIn">
              <div className="flex flex-col items-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-slate mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <p className="text-gray-600 mb-4 text-lg">No se encontraron resultados para "{term}"</p>
                <p className="text-gray-500 mb-6">Intenta con diferentes palabras o amplía tu búsqueda.</p>
              </div>
            </div>
          ) : (
            <div className="sm:p-4 md:p-6 mb-8 w-full md:shadow-lg md:border md:border-gray-200 md:rounded-lg md:bg-white animate-scaleIn delay-200">
              <ProductGrid 
                products={products}
                totalCount={totalCount}
                hasNextPage={pageInfo?.hasNextPage}
                hasPreviousPage={pageInfo?.hasPreviousPage}
                startCursor={pageInfo?.startCursor}
                endCursor={pageInfo?.endCursor}
              />
            </div>
          )}
        </div>
      </div>
      
      <Analytics.SearchView data={{searchTerm: term, searchResults: result}} />
    </div>
  );
}

async function regularSearch({
  request,
  context,
}: Pick<
  LoaderFunctionArgs,
  'request' | 'context'
>): Promise<RegularSearchReturn> {
  const {storefront} = context;
  const url = new URL(request.url);
  const variables = getPaginationVariables(request, {pageBy: 8});
  const term = String(url.searchParams.get('q') || '');

  const {errors, ...items} = await storefront.query(SEARCH_QUERY, {
    variables: {...variables, term},
  });

  if (!items) {
    throw new Error('No search data returned from Shopify API');
  }

  const total = Object.values(items).reduce(
    (acc: number, item: any) => acc + (item.nodes?.length || 0),
    0,
  );

  const error = errors
    ? errors.map(({message}: {message: string}) => message).join(', ')
    : undefined;

  return {type: 'regular', term, error, result: {total, items}};
}

async function predictiveSearch({
  request,
  context,
}: Pick<
  ActionFunctionArgs,
  'request' | 'context'
>): Promise<PredictiveSearchReturn> {
  const {storefront} = context;
  const url = new URL(request.url);
  const term = String(url.searchParams.get('q') || '').trim();
  const limit = Number(url.searchParams.get('limit') || 10);
  const type = 'predictive';

  if (!term) return {type, term, result: getEmptyPredictiveSearchResult()};

  const {predictiveSearch: items, errors} = await storefront.query(
    PREDICTIVE_SEARCH_QUERY,
    {
      variables: {
        limit,
        limitScope: 'EACH',
        term,
      },
    },
  );

  if (errors) {
    throw new Error(
      `Shopify API errors: ${errors.map(({message}) => message).join(', ')}`,
    );
  }

  if (!items) {
    throw new Error('No predictive search data returned from Shopify API');
  }

  const total = Object.values(items).reduce(
    (acc, item) => acc + item.length,
    0,
  );

  return {type, term, result: {items, total}};
}
