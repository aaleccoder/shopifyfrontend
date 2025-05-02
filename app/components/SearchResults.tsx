import {Link} from '@remix-run/react';
import {Image, Money, Pagination} from '@shopify/hydrogen';
import {urlWithTrackingParams, type RegularSearchReturn} from '~/lib/search';

type SearchItems = RegularSearchReturn['result']['items'];
type PartialSearchResult<ItemType extends keyof SearchItems> = Pick<
  SearchItems,
  ItemType
> &
  Pick<RegularSearchReturn, 'term'>;

type SearchResultsProps = RegularSearchReturn & {
  children: (args: SearchItems & {term: string}) => React.ReactNode;
};

export function SearchResults({
  term,
  result,
  children,
}: Omit<SearchResultsProps, 'error' | 'type'>) {
  if (!result?.total) {
    return null;
  }

  return children({...result.items, term});
}

SearchResults.Articles = SearchResultsArticles;
SearchResults.Pages = SearchResultsPages;
SearchResults.Products = SearchResultsProducts;
SearchResults.Empty = SearchResultsEmpty;

function SearchResultsArticles({
  term,
  articles,
}: PartialSearchResult<'articles'>) {
  if (!articles?.nodes.length) {
    return null;
  }

  return (
    <div className="search-result px-4 py-6 md:px-6 lg:px-8 max-w-4xl mx-auto">
      <h2 className="text-lg font-semibold mb-4">Articles</h2>
      <div className="grid gap-4">
        {articles?.nodes?.map((article) => {
          const articleUrl = urlWithTrackingParams({
            baseUrl: `/blogs/${article.handle}`,
            trackingParams: article.trackingParameters,
            term,
          });

          return (
            <div className="search-results-item border-b border-gray-100 pb-2" key={article.id}>
              <Link prefetch="intent" to={articleUrl} className="text-gray-700 hover:text-gray-900 hover:underline">
                {article.title}
              </Link>
            </div>
          );
        })}
      </div>
      <br />
    </div>
  );
}

function SearchResultsPages({term, pages}: PartialSearchResult<'pages'>) {
  if (!pages?.nodes.length) {
    return null;
  }

  return (
    <div className="search-result px-4 py-6 md:px-6 lg:px-8 max-w-4xl mx-auto">
      <h2 className="text-lg font-semibold mb-4">Pages</h2>
      <div className="grid gap-4">
        {pages?.nodes?.map((page) => {
          const pageUrl = urlWithTrackingParams({
            baseUrl: `/pages/${page.handle}`,
            trackingParams: page.trackingParameters,
            term,
          });

          return (
            <div className="search-results-item border-b border-gray-100 pb-2" key={page.id}>
              <Link prefetch="intent" to={pageUrl} className="text-gray-700 hover:text-gray-900 hover:underline">
                {page.title}
              </Link>
            </div>
          );
        })}
      </div>
      <br />
    </div>
  );
}

function SearchResultsProducts({
  term,
  products,
}: PartialSearchResult<'products'>) {
  if (!products?.nodes.length) {
    return null;
  }

  return (
    <div className="search-result px-4 py-6 md:px-6 lg:px-8 max-w-4xl mx-auto">
      <h2 className="text-lg font-semibold mb-4">Productos</h2>
      <Pagination connection={products}>
        {({nodes, isLoading, NextLink, PreviousLink}) => {
          const ItemsMarkup = nodes.map((product) => {
            const productUrl = urlWithTrackingParams({
              baseUrl: `/products/${product.handle}`,
              trackingParams: product.trackingParameters,
              term,
            });

            const price = product?.selectedOrFirstAvailableVariant?.price;
            const image = product?.selectedOrFirstAvailableVariant?.image;

            return (
              <div className="search-results-item p-6 bg-white rounded-lg shadow-sm" key={product.id}>
                <Link prefetch="intent" to={productUrl} className="flex items-center gap-6 group">
                  {image && (
                    <Image
                      data={image}
                      alt={product.title}
                      width={80}
                      height={80}
                      className="rounded object-cover flex-shrink-0"
                    />
                  )}
                  <div className="flex-grow">
                    <p className="text-base text-gray-900 group-hover:underline">{product.title}</p>
                    <small className="text-gray-500">
                      {price &&
                        <Money data={price} />
                      }
                    </small>
                  </div>
                </Link>
              </div>
            );
          });

          return (
            <div className="flex flex-col gap-4">
              <div className="flex justify-center">
                <PreviousLink className="inline-block px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                  {isLoading ? 'Loading...' : '↑ Load previous'}
                </PreviousLink>
              </div>
              <div className="grid grid-cols-1 gap-y-6">
                {ItemsMarkup}
              </div>
              <div className="flex justify-center mt-4">
                <NextLink className="inline-block px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                  {isLoading ? 'Loading...' : 'Load more ↓'}
                </NextLink>
              </div>
            </div>
          );
        }}
      </Pagination>
      <br />
    </div>
  );
}

function SearchResultsEmpty() {
  return (
    <div className="p-6 text-center max-w-4xl mx-auto">
      <p className="text-gray-500">No se encontraron resultados. Intenta ampliar tu búsqueda.</p>
    </div>
  );
}
