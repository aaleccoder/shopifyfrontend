import {
  type LoaderFunctionArgs,
  type ActionFunctionArgs,
} from '@shopify/remix-oxygen';
import {useLoaderData, type MetaFunction} from '@remix-run/react';
import {getPaginationVariables, Analytics} from '@shopify/hydrogen';
import {SearchForm} from '~/components/Search/SearchForm';
import {SearchResults} from '~/components/Search/SearchResults';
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

  return (
    <div className="search min-h-screen px-4 py-10 md:px-8 lg:px-12 bg-fog">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12 animate-fadeIn">
          <h1 className="text-3xl md:text-4xl font-bold text-navy mb-6 relative inline-block">
            <span className="relative z-10">Búsqueda</span>
            <span className="absolute bottom-0 left-0 w-full h-4 bg-golden opacity-30 transform -rotate-1"></span>
          </h1>
        </div>
        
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

        <div className="transition-all duration-300 animate-fadeIn">
          {!term || !result?.total ? (
            <SearchResults.Empty />
          ) : (
            <div className="relative">
              <div className="absolute inset-0 bg-white opacity-50 rounded-2xl blur-3xl transform -translate-y-8 -z-10"></div>
              <SearchResults result={result} term={term}>
                {({articles, pages, products, term}) => (
                  <div className="grid gap-8">
                    <SearchResults.Products products={products} term={term} />
                    <SearchResults.Pages pages={pages} term={term} />
                    <SearchResults.Articles articles={articles} term={term} />
                  </div>
                )}
              </SearchResults>
            </div>
          )}
        </div>
        
        <Analytics.SearchView data={{searchTerm: term, searchResults: result}} />
      </div>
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
