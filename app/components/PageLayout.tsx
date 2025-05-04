import {Link} from '@remix-run/react';
import type {
  CartApiQueryFragment,
  FooterQuery,
  HeaderQuery,
  HeaderCollectionsQuery,
} from 'storefrontapi.generated';
import type { CollectionConnection } from '@shopify/hydrogen/storefront-api-types';
import {Header} from '~/components/Header';
import {CartModalProvider} from '~/components/CartModal';
import {ScrollToTopButton} from '~/components/ScrollToTopButton';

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
  // Convert CollectionConnection to HeaderCollectionsQuery format
  const collectionsData: HeaderCollectionsQuery = {
    collections: collections
  };

  return (
    <CartModalProvider cart={cart}>
      {header && (
        <Header
          header={header}
          collections={collectionsData}
          cart={cart}
          isLoggedIn={isLoggedIn}
          publicStoreDomain={publicStoreDomain}
        />
      )}
      <main>{children}</main>
      <ScrollToTopButton />
    </CartModalProvider>
  );
}
