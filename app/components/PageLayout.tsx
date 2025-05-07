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
import {Footer} from '~/components/Home/Footer';
import { memo } from 'react'; // Import memo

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
    <div className="min-h-screen flex flex-col">
      <CartModalProvider cart={cart}>
        {header && (
          <div className="fixed top-0 left-0 right-0 z-50 bg-white">
            <Header
              header={header}
              collections={{collections}} 
              cart={cart}
              isLoggedIn={isLoggedIn}
              publicStoreDomain={publicStoreDomain}
            />
          </div>
        )}
        <main className="flex-grow pt-[72px]">{children}</main>
        <ScrollToTopButton />
        <Footer />
      </CartModalProvider>
    </div>
  );
}

export const MemoizedPageLayout = memo(PageLayout); // Export memoized version
