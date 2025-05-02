import {Await, Link} from '@remix-run/react';
import {Suspense, useId} from 'react';
import type {
  CartApiQueryFragment,
  FooterQuery,
  HeaderQuery,
} from 'storefrontapi.generated';
import type { CollectionConnection } from '@shopify/hydrogen/storefront-api-types';
import {Sidebar} from '~/components/Sidebar';
import {CartSidebar} from '~/components/CartSidebar';
import {Header} from '~/components/Header';
import {SearchForm} from '~/components/SearchForm';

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
  return (
    <Sidebar.Provider>
      <CartSidebarWrapper cart={cart} />
      <SearchAside />
      {header && (
        <Header
          header={header}
          cart={cart}
          isLoggedIn={isLoggedIn}
          publicStoreDomain={publicStoreDomain}
        />
      )}
      <main>{children}</main>
    </Sidebar.Provider>
  );
}

function CartSidebarWrapper({cart}: {cart: PageLayoutProps['cart']}) {
  return (
    <Sidebar type="cart" heading="CART">
      <Suspense fallback={<p>Loading cart ...</p>}>
        <Await resolve={cart}>
          {(cart) => {
            return <CartSidebar cart={cart} />;
          }}
        </Await>
      </Suspense>
    </Sidebar>
  );
}

function SearchAside() {
  const queriesDatalistId = useId();
  return (
    <Sidebar type="search" heading="SEARCH">
      <div className="predictive-search">
        <br />
        <SearchForm action="/search" method="get">
          {({inputRef}) => (
            <>
              <input
                name="q"
                placeholder="Search"
                ref={inputRef}
                type="search"
                list={queriesDatalistId}
              />
              &nbsp;
              <button type="submit">Search</button>
            </>
          )}
        </SearchForm>
      </div>
    </Sidebar>
  );
}
