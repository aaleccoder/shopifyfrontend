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

function SearchResultsEmpty() {
  return (
    <div className="p-12 text-center max-w-4xl mx-auto bg-white rounded-2xl shadow-md border border-steel animate-fadeIn">
      <div className="flex flex-col items-center">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-slate mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <p className="text-gray-600 mb-4 text-lg">No se encontraron resultados para tu búsqueda.</p>
        <p className="text-gray-500 mb-6">Intenta con diferentes palabras o amplía tu búsqueda.</p>
        <div className="mt-2 inline-block px-4 py-2 bg-navy text-white rounded-lg hover:bg-navy-hover transition-colors duration-200 transform hover:-translate-y-1 shadow-md">
          <Link to="/" className="text-sm font-medium">Volver al inicio</Link>
        </div>
      </div>
    </div>
  );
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
    <div className="search-result px-4 py-6 md:px-8 lg:px-12 max-w-6xl mx-auto">
      <h2 className="text-2xl font-bold mb-6 text-gray-900 relative inline-block">
        <span className="relative z-10">Artículos</span>
        <span className="absolute bottom-0 left-0 w-full h-3 bg-teal opacity-30 transform -rotate-1"></span>
      </h2>
      <div className="grid gap-4">
        {articles?.nodes?.map((article, index) => {
          const articleUrl = urlWithTrackingParams({
            baseUrl: `/blogs/${article.handle}`,
            trackingParams: article.trackingParameters,
            term,
          });

          return (
            <div 
              className="search-results-item p-4 border-b border-gray-100 hover:bg-fog rounded-lg transition-all duration-200 animate-fadeIn" 
              style={{animationDelay: `${index * 50}ms`}}
              key={article.id}
            >
              <Link prefetch="intent" to={articleUrl} className="text-navy hover:text-navy-hover transition-colors duration-200 font-medium hover:underline flex items-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-slate" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
                </svg>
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
    <div className="search-result px-4 py-6 md:px-8 lg:px-12 max-w-6xl mx-auto">
      <h2 className="text-2xl font-bold mb-6 text-gray-900 relative inline-block">
        <span className="relative z-10">Páginas</span>
        <span className="absolute bottom-0 left-0 w-full h-3 bg-info opacity-30 transform -rotate-1"></span>
      </h2>
      <div className="grid gap-4">
        {pages?.nodes?.map((page, index) => {
          const pageUrl = urlWithTrackingParams({
            baseUrl: `/pages/${page.handle}`,
            trackingParams: page.trackingParameters,
            term,
          });

          return (
            <div 
              className="search-results-item p-4 border-b border-gray-100 hover:bg-fog rounded-lg transition-all duration-200 animate-fadeIn" 
              style={{animationDelay: `${index * 50}ms`}}
              key={page.id}
            >
              <Link prefetch="intent" to={pageUrl} className="text-navy hover:text-navy-hover transition-colors duration-200 font-medium hover:underline flex items-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-slate" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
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
    <div className="search-result px-4 py-8 md:px-8 lg:px-12 max-w-6xl mx-auto">
      <h2 className="text-2xl font-bold mb-6 text-gray-900 relative inline-block">
        <span className="relative z-10">Productos</span>
        <span className="absolute bottom-0 left-0 w-full h-3 bg-golden opacity-30 transform -rotate-1"></span>
      </h2>
      <Pagination connection={products}>
        {({nodes, isLoading, NextLink, PreviousLink}) => {
          const ItemsMarkup = nodes.map((product) => {
            const productUrl = urlWithTrackingParams({
              baseUrl: `/products/${product.handle}`,
              trackingParams: product.trackingParameters,
              term,
            });

            const price = product?.selectedOrFirstAvailableVariant?.price;
            const compareAtPrice = product?.selectedOrFirstAvailableVariant?.compareAtPrice;
            const image = product?.selectedOrFirstAvailableVariant?.image;
            // Truncate description to a reasonable length
            const description = product?.description 
              ? product.description.substring(0, 120) + (product.description.length > 120 ? '...' : '')
              : '';

            return (
              <div 
                className="search-results-item p-6 bg-white rounded-2xl shadow-md hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1 mb-6 border border-steel animate-fadeIn"
                style={{
                  boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.05), 0 4px 6px -2px rgba(0, 0, 0, 0.02)',
                }}
                key={product.id}
              >
                <Link prefetch="intent" to={productUrl} className="flex flex-col md:flex-row md:items-start gap-6 group">
                  <div className="w-full md:w-1/4 flex-shrink-0 overflow-hidden rounded-lg relative hover-lift">
                    {image && (
                      <div className="aspect-square relative">
                        <Image
                          data={image}
                          alt={product.title}
                          className="object-cover object-center w-full h-full transform transition-transform duration-500 group-hover:scale-105"
                          sizes="(min-width: 768px) 25vw, 100vw"
                        />
                        {price && compareAtPrice && parseFloat(compareAtPrice.amount) > parseFloat(price.amount) && (
                          <div className="absolute top-3 right-3 bg-error text-white text-xs font-bold py-1 px-2 rounded-full shadow-sm animate-fadeIn">
                            Sale
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="flex-grow">
                    <div className="flex flex-col h-full justify-between">
                      <div>
                        <h3 className="text-lg font-semibold text-navy group-hover:text-navy-hover transition-colors duration-200 mb-1">
                          {product.title}
                        </h3>
                        {product.vendor && (
                          <p className="text-sm text-slate mb-2">{product.vendor}</p>
                        )}
                        <p className="text-sm text-text-medium mb-4 line-clamp-3">
                          {description}
                        </p>
                      </div>
                      <div className="flex items-end justify-between mt-2">
                        <div className="flex items-baseline">
                          {price && compareAtPrice && parseFloat(compareAtPrice.amount) > parseFloat(price.amount) && (
                            <span className="text-sm line-through text-slate mr-2">
                              <Money data={compareAtPrice} />
                            </span>
                          )}
                          {price && (
                            <span className="text-lg font-medium text-navy">
                              <Money data={price} />
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              </div>
            );
          });

          return (
            <div className="flex flex-col gap-6">
              <div className="flex justify-center mb-4">
                <PreviousLink className="inline-block px-5 py-2.5 text-sm font-medium text-navy bg-white border border-steel rounded-lg shadow-sm hover:bg-fog hover:border-navy focus:outline-none focus:ring-2 focus:ring-navy focus:ring-offset-2 transition-all duration-200 transform hover:-translate-y-1">
                  {isLoading ? (
                    <span className="flex items-center gap-2">
                      <svg className="animate-spin h-4 w-4 text-navy" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Cargando
                    </span>
                  ) : '↑ Cargar anteriores'}
                </PreviousLink>
              </div>
              <div className="grid grid-cols-1 gap-6">
                {ItemsMarkup}
              </div>
              <div className="flex justify-center mt-6">
                <NextLink className="inline-block px-5 py-2.5 text-sm font-medium text-white bg-navy border border-navy rounded-lg shadow-sm hover:bg-navy-hover focus:outline-none focus:ring-2 focus:ring-navy focus:ring-offset-2 transition-all duration-200 transform hover:-translate-y-1">
                  {isLoading ? (
                    <span className="flex items-center gap-2">
                      <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Cargando
                    </span>
                  ) : 'Cargar más ↓'}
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
