import {Suspense} from 'react';
import {Await, NavLink, useAsyncValue, Link} from '@remix-run/react';
import {
  type CartViewPayload,
  useAnalytics,
  useOptimisticCart,
} from '@shopify/hydrogen';
import type {HeaderQuery, CartApiQueryFragment} from 'storefrontapi.generated';
import {useAside} from '~/components/Aside';
import {Money} from '@shopify/hydrogen';
import { ShoppingCart, User, LifeBuoy } from 'lucide-react';

interface HeaderProps {
  header: HeaderQuery;
  cart: Promise<CartApiQueryFragment | null>;
  isLoggedIn: Promise<boolean>;
  publicStoreDomain: string;
}

type Viewport = 'desktop' | 'mobile';

export function Header({
  header,
  isLoggedIn,
  cart,
  publicStoreDomain,
}: HeaderProps) {
  const {shop, menu} = header;
  const logoUrl = "https://cdn.shopify.com/s/files/1/0752/2556/3380/files/Diseno_sin_titulo__11_-removebg-preview.png?v=1746022588";

  return (
    <header className="sticky top-0 z-10 flex items-center justify-between w-full h-16 px-4 sm:px-6 bg-white border-b md:px-8 lg:px-12 border-gray-200 shadow-sm">
      <div className="flex items-center gap-2 sm:gap-4">
        <HeaderMenuMobileToggle />
        <Link prefetch="intent" to="/" className="flex items-center gap-2 text-lg font-semibold">
          <img 
            src={logoUrl} 
            alt={`${shop.name} logo`} 
            className="h-8 sm:h-10 w-auto"
            />
        </Link>
      </div>

      <div className="hidden md:flex items-center flex-1 justify-center">
        <HeaderMenu
          menu={menu}
          viewport="desktop"
          primaryDomainUrl={header.shop.primaryDomain.url}
          publicStoreDomain={publicStoreDomain}
        />
      </div>
      
      <div className="flex items-center">
        <HeaderCtas isLoggedIn={isLoggedIn} cart={cart} />
      </div>
    </header>
  );
}

export function HeaderMenu({
  menu,
  primaryDomainUrl,
  viewport,
  publicStoreDomain,
}: {
  menu: HeaderProps['header']['menu'];
  primaryDomainUrl: HeaderProps['header']['shop']['primaryDomain']['url'];
  viewport: Viewport;
  publicStoreDomain: HeaderProps['publicStoreDomain'];
}) {
  const className = `header-menu-${viewport}`;
  const {close} = useAside();

  const wholesaleMenu = [
    { id: 'catalog', title: 'Catálogo', url: '/collections/all' },
    { id: 'new', title: 'Novedades', url: '/collections/new' },
    { id: 'offers', title: 'Ofertas mayoristas', url: '/collections/offers' },
    { id: 'resources', title: 'Recursos', url: '/pages/resources' },
  ];

  return (
    <nav className={className} role="navigation">
      {viewport === 'mobile' && (
        <NavLink
          end
          onClick={close}
          prefetch="intent"
          className="header-menu-item"
          to="/"
        >
          Inicio
        </NavLink>
      )}
      {wholesaleMenu.map((item) => (
        <NavLink
          key={item.id}
          className="header-menu-item"
          end
          onClick={close}
          prefetch="intent"
          to={item.url}
        >
          {item.title}
        </NavLink>
      ))}
    </nav>
  );
}

function HeaderCtas({
  isLoggedIn,
  cart,
}: Pick<HeaderProps, 'isLoggedIn' | 'cart'>) {
  return (
    <nav className="flex items-center gap-1 sm:gap-2" role="navigation">
      <NavLink 
        prefetch="intent" 
        to="/pages/support" 
        className="inline-flex items-center justify-center p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100"
        aria-label="Soporte"
      >
        <LifeBuoy className="h-5 w-5" aria-hidden="true" />
      </NavLink>
      <NavLink
        prefetch="intent"
        to="/account"
        className="inline-flex items-center justify-center p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100"
        aria-label="Cuenta"
      >
        <User className="h-5 w-5" aria-hidden="true" />
      </NavLink>
      <CartToggle cart={cart} />
    </nav>
  );
}

function HeaderMenuMobileToggle() {
  const {open} = useAside();
  return (
    <button
      className="header-menu-mobile-toggle reset"
      onClick={() => open('mobile')}
      aria-label="Menú"
    >
      <span>☰</span>
    </button>
  );
}

function CartBadge({count, total}: {count: number | null; total?: CartApiQueryFragment['cost']['totalAmount']}) {
  const {open} = useAside();
  const {publish, shop, cart, prevCart} = useAnalytics();

  return (
    <button
      className="relative flex items-center justify-center p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100"
      onClick={() => {
        open('cart');
        publish('cart_viewed', {
          cart,
          prevCart,
          shop,
          url: window.location.href || '',
        } as CartViewPayload);
      }}
      aria-label="Carrito"
    >
      <ShoppingCart className="h-5 w-5" aria-hidden="true" />
      {count !== null && count > 0 && (
        <span className="absolute -top-1 -right-1 inline-flex items-center justify-center px-1.5 py-0.5 text-xs font-medium leading-none text-red-100 bg-red-600 rounded-full">
          {count}
        </span>
      )}
    </button>
  );
}

function CartToggle({cart}: Pick<HeaderProps, 'cart'>) {
  return (
    <Suspense fallback={<CartBadge count={null} />}>
      <Await resolve={cart}>
        <CartBanner />
      </Await>
    </Suspense>
  );
}

function CartBanner() {
  const cart = useAsyncValue() as CartApiQueryFragment | null;
  const optimisticCart = useOptimisticCart(cart);
  
  return (
    <CartBadge
      count={optimisticCart?.totalQuantity ?? 0}
      total={optimisticCart?.cost?.totalAmount ? {
        amount: optimisticCart.cost.totalAmount.amount ?? "0",
        currencyCode: optimisticCart.cost.totalAmount.currencyCode!
      } : undefined}
    />
  );
}

const FALLBACK_HEADER_MENU = {
  id: 'gid://shopify/Menu/199655587896',
  items: [
    {
      id: 'gid://shopify/MenuItem/461609500728',
      resourceId: null,
      tags: [],
      title: 'Collections',
      type: 'HTTP',
      url: '/collections',
      items: [],
    },
    {
      id: 'gid://shopify/MenuItem/461609533496',
      resourceId: null,
      tags: [],
      title: 'Blog',
      type: 'HTTP',
      url: '/blogs/journal',
      items: [],
    },
    {
      id: 'gid://shopify/MenuItem/461609566264',
      resourceId: null,
      tags: [],
      title: 'Policies',
      type: 'HTTP',
      url: '/policies',
      items: [],
    },
    {
      id: 'gid://shopify/MenuItem/461609599032',
      resourceId: 'gid://shopify/Page/92591030328',
      tags: [],
      title: 'About',
      type: 'PAGE',
      url: '/pages/about',
      items: [],
    },
  ],
};

function activeLinkStyle({
  isActive,
  isPending,
}: {
  isActive: boolean;
  isPending: boolean;
}) {
  return {
    fontWeight: isActive ? 'bold' : undefined,
    color: isPending ? 'grey' : 'black',
  };
}
