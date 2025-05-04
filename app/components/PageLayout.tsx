import {Link} from '@remix-run/react';
import type {
  CartApiQueryFragment,
  FooterQuery,
  HeaderQuery,
  HeaderCollectionsQuery,
} from 'storefrontapi.generated';
import {Header} from '~/components/Home/Header';
import {CartModalProvider} from '~/components/Cart/CartModal';
import {ScrollToTopButton} from '~/components/Reusables/ScrollToTopButton';

export interface PageLayoutProps {
  cart: Promise<CartApiQueryFragment | null>;
  footer: Promise<FooterQuery | null>;
  header: HeaderQuery;
  isLoggedIn: Promise<boolean>;
  publicStoreDomain: string;
  collections: HeaderCollectionsQuery['collections'];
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
    <CartModalProvider cart={cart}>
      {header && (
        <Header
          header={header}
          collections={{collections}} 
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
