import { Suspense, useState, useEffect } from 'react';
import { Await, NavLink, useAsyncValue, Link, useLocation } from '@remix-run/react';
import {
  type CartViewPayload,
  useAnalytics,
  useOptimisticCart,
} from '@shopify/hydrogen';
import type { HeaderQuery, CartApiQueryFragment } from 'storefrontapi.generated';
import { useAside } from '~/components/Aside';
import { Money } from '@shopify/hydrogen';
import { ShoppingCart, User, LifeBuoy, Search } from 'lucide-react';
import { SearchForm } from '~/components/SearchForm';
import Modal, { ModalOnTop } from './Modal';

interface HeaderProps {
  header: HeaderQuery;
  cart: Promise<CartApiQueryFragment | null>;
  isLoggedIn: Promise<boolean>;
  publicStoreDomain: string;
  onClickSearch?: any;
}

type Viewport = 'desktop' | 'mobile';

export function Header({
  header,
  isLoggedIn,
  cart,
  publicStoreDomain,
}: HeaderProps) {
  const location = useLocation()
  console.log(location.pathname)
  const { shop, menu } = header;
  const logoUrl = "https://cdn.shopify.com/s/files/1/0752/2556/3380/files/Diseno_sin_titulo__11_-removebg-preview.png?v=1746022588";
  const [searchOpened, setSearchOpened] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false); // State to track scroll

  // Effect to handle scroll event
  useEffect(() => {
    const handleScroll = () => {
      // Set state based on scroll position (e.g., scrolled past 10 pixels)
      setIsScrolled(window.scrollY > 10);
    };

    // Add event listener
    window.addEventListener('scroll', handleScroll);

    // Initial check in case the page loads already scrolled
    handleScroll();

    // Cleanup function to remove event listener
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []); // Empty dependency array ensures this runs only on mount and unmount

  return (
    <header className={`${location.pathname == "/" ? "fixed" : "sticky"} top-0 z-30 w-full bg-[var(--color-navbar)] backdrop-blur-md `}>
      <div className='flex flex-col'>
        {
          searchOpened &&
          <ModalOnTop onClose={()=>setSearchOpened(false)} title={"Buscar productos"}>
            <div className=''>
              <SearchForm onSubmit={()=>setSearchOpened(false)} action="/search" method="get">
                {({ inputRef }) => (
                  <div className="relative">
                    <input
                      ref={inputRef}
                      type="search"
                      name="q"
                      placeholder="Buscar productos..."
                      className="w-full px-4 py-2 shadow-sm  !border-1 !border-gray-200 !rounded-lg focus:outline-none"
                    />
                    <button type="submit" className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700">
                      <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                      </svg>
                    </button>
                  </div>
                )}
              </SearchForm>
            </div>
          </ModalOnTop>
        }
        <div className="flex items-center justify-between w-full h-16 px-4 sm:px-6 md:px-8 lg:px-12">

          <div className="flex items-center gap-2 sm:gap-4">
            <Link prefetch="intent" to="/" className="flex items-center gap-2 text-lg font-semibold">
              <img
                src={logoUrl}
                alt={`${shop.name} logo`}
                className="h-8 sm:h-10 w-auto"
              />
            </Link>
            
          </div>

          <div className="hidden md:flex flex-1 justify-center px-4">
            <div className="w-full max-w-md">
              <SearchForm action="/search" method="get">
                {({ inputRef }) => (
                  <div className="relative">
                    <input
                      ref={inputRef}
                      type="search"
                      name="q"
                      placeholder="Buscar productos..."
                      className="w-full px-4 py-2 shadow-sm bg-white !border-1 !border-gray-200 !rounded-lg focus:outline-none"
                    />
                    <button type="submit" className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700">
                      <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                      </svg>
                    </button>
                  </div>
                )}
              </SearchForm>
            </div>
          </div>

          <div className="flex items-center">
            <HeaderCtas onClickSearch={() => setSearchOpened(true)} isLoggedIn={isLoggedIn} cart={cart} />
          </div>
          <HeaderMenuMobileToggle />
        </div>
      </div>

      <div className="hidden md:flex items-center justify-center w-full h-12  border-gray-100">
        <HeaderMenu
          menu={menu}
          viewport="desktop"
          primaryDomainUrl={header.shop.primaryDomain.url}
          publicStoreDomain={publicStoreDomain}
        />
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
  const className = `header-menu-${viewport} flex gap-4 sm:gap-6`;
  const { close } = useAside();

  const wholesaleMenu = [
    { id: 'home', title: 'Inicio', url: '/' },
    { id: 'products', title: 'Productos', url: '/collections/all' },
  ];

  return (
    <nav className={className} role="navigation">
      {wholesaleMenu.map((item) => (
        <NavLink
          key={item.id}
          className="header-menu-item !no-underline"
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
  onClickSearch,
}: Pick<HeaderProps, 'isLoggedIn' | 'cart' | 'onClickSearch'>) {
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
      <div onClick={onClickSearch} className='md:hidden cursor-pointer inline-flex items-center justify-center p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100'>
        <Search className=" h-5 w-5" aria-hidden="true" />
      </div>
      <NavLink
        prefetch="intent"
        to="/account"
        className="inline-flex items-center justify-center p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100"
        aria-label="Cuenta"
      >
        <User className="h-5 w-5" aria-hidden="true" />
      </NavLink>
      <div className='cursor-pointer'>
        <CartToggle cart={cart} />
      </div>
    </nav>
  );
}

function HeaderMenuMobileToggle() {
  const { open } = useAside();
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

function CartBadge({ count, total }: { count: number | null; total?: CartApiQueryFragment['cost']['totalAmount'] }) {
  const { open } = useAside();
  const { publish, shop, cart, prevCart } = useAnalytics();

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

function CartToggle({ cart }: Pick<HeaderProps, 'cart'>) {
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
