import {Await, Link} from '@remix-run/react';
import {Suspense, useId} from 'react';
import type {
  CartApiQueryFragment,
  FooterQuery,
  HeaderQuery,
} from 'storefrontapi.generated';
import type { CollectionConnection } from '@shopify/hydrogen/storefront-api-types';
import {Aside} from '~/components/Aside';
import {Footer} from '~/components/Footer';
import {Header, HeaderMenu} from '~/components/Header';
import {CartMain} from '~/components/CartMain';
import {
  SearchForm,
} from '~/components/SearchForm';
// Remove SearchResults import for now as the predictive logic is commented out
// import {SearchResults} from '~/components/SearchResults';

export interface PageLayoutProps {
  cart: Promise<CartApiQueryFragment | null>;
  footer: Promise<FooterQuery | null>;
  header: HeaderQuery;
  isLoggedIn: Promise<boolean>;
  publicStoreDomain: string;
  collections: CollectionConnection;
  children?: React.ReactNode;
}

export function PageLayout({
  cart,
  children = null,
  footer,
  header,
  isLoggedIn,
  publicStoreDomain,
  collections,
}: PageLayoutProps) {
  const searchCategories = [
    { name: 'Todo', handle: 'all' }, 
    ...(collections?.nodes || []).map((col: CollectionConnection['nodes'][number]) => ({ 
      name: col.title, 
      handle: col.handle 
    }))
  ];

  return (
    <Aside.Provider>
      <CartAside cart={cart} />
      <SearchAside />
      <MobileMenuAside header={header} publicStoreDomain={publicStoreDomain} />
      {header && (
        <Header
          header={header}
          cart={cart}
          isLoggedIn={isLoggedIn}
          publicStoreDomain={publicStoreDomain}
        />
      )}
      <main>{children}</main>
    </Aside.Provider>
  );
}

function CartAside({cart}: {cart: PageLayoutProps['cart']}) {
  return (
    <Aside type="cart" heading="CART">
      <Suspense fallback={<p>Loading cart ...</p>}>
        <Await resolve={cart}>
          {(cart) => {
            return <CartMain cart={cart} layout="aside" />;
          }}
        </Await>
      </Suspense>
    </Aside>
  );
}

function SearchAside() {
  const queriesDatalistId = useId();
  return (
    <Aside type="search" heading="SEARCH">
      <div className="predictive-search">
        <br />
        {/* Update SearchForm usage - remove fetchResults, goToSearch */}
        <SearchForm action="/search" method="get">
          {({inputRef}) => (
            <>
              <input
                name="q"
                // onChange={fetchResults} // Removed predictive logic
                // onFocus={fetchResults} // Removed predictive logic
                placeholder="Search"
                ref={inputRef}
                type="search"
                list={queriesDatalistId} // Keep datalist for potential browser history
              />
              &nbsp;
              {/* Update button to standard submit */}
              <button type="submit">Search</button>
            </>
          )}
        </SearchForm>

        {/* Comment out SearchResultsPredictive section as it's incompatible with SearchResults */}
        {/*
        <SearchResults>
          {({items, total, term, state, closeSearch}) => {
            const {articles, collections, pages, products, queries} = items;

            if (state === 'loading' && term.current) {
              return <div>Loading...</div>;
            }

            if (!total) {
              return <SearchResults.Empty term={term} />;
            }

            return (
              <>
                <SearchResults.Queries
                  queries={queries}
                  queriesDatalistId={queriesDatalistId}
                />
                <SearchResults.Products
                  products={products}
                  closeSearch={closeSearch}
                  term={term}
                />
                <SearchResults.Collections
                  collections={collections}
                  closeSearch={closeSearch}
                  term={term}
                />
                <SearchResults.Pages
                  pages={pages}
                  closeSearch={closeSearch}
                  term={term}
                />
                <SearchResults.Articles
                  articles={articles}
                  closeSearch={closeSearch}
                  term={term}
                />
                {term.current && total ? (
                  <Link
                    onClick={closeSearch}
                    // Remove link using SEARCH_ENDPOINT
                    // to={`${SEARCH_ENDPOINT}?q=${term.current}`}
                    to={`/search?q=${term.current}`} // Example: link to standard search page
                  >
                    <p>
                      View all results for <q>{term.current}</q>
                      &nbsp; →
                    </p>
                  </Link>
                ) : null}
              </>
            );
          }}
        </SearchResults>
        */}
      </div>
    </Aside>
  );
}

function MobileMenuAside({
  header,
  publicStoreDomain,
}: {
  header: PageLayoutProps['header'];
  publicStoreDomain: PageLayoutProps['publicStoreDomain'];
}) {
  return (
    header.menu &&
    header.shop.primaryDomain?.url && (
      <Aside type="mobile" heading="MENU">
        <HeaderMenu
          menu={header.menu}
          viewport="mobile"
          primaryDomainUrl={header.shop.primaryDomain.url}
          publicStoreDomain={publicStoreDomain}
        />
      </Aside>
    )
  );
}
