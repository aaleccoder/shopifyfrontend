import { Suspense, useState, useEffect, useRef } from 'react';
import { Await, NavLink, useAsyncValue, Link, useLocation } from '@remix-run/react';
import {
  type CartViewPayload,
  useAnalytics,
  useOptimisticCart,
} from '@shopify/hydrogen';
import type { HeaderQuery, CartApiQueryFragment } from 'storefrontapi.generated';
import { useAside } from '~/components/Aside';
import { Money } from '@shopify/hydrogen';
// Import Menu icon from lucide-react
// Import additional icons
import { ShoppingCart, User, LifeBuoy, Search, Menu, Phone, AtSign, MapIcon, Facebook, Instagram, Twitter } from 'lucide-react';
import { SearchForm } from '~/components/SearchForm';
import Modal, { ModalOnTop } from './Modal';

interface HeaderProps {
  header: HeaderQuery;
  cart: Promise<CartApiQueryFragment | null>;
  isLoggedIn: Promise<boolean>;
  publicStoreDomain: string;
  onClickSearch?: any;
}

type Viewport = 'desktop' | 'mobile'; // Corrected: Added union operator

// Define social links (copied from Footer.tsx, adjust hrefs as needed)
const socialLinks = [
  { name: 'Facebook', href: '#', icon: Facebook },
  { name: 'Instagram', href: '#', icon: Instagram },
  { name: 'Twitter', href: '#', icon: Twitter },
  // Add more social links as needed
];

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
  // State for scroll behavior
  const [isScrolled, setIsScrolled] = useState(false); // Keep for potential background change
  const [headerVisible, setHeaderVisible] = useState(true);
  const lastScrollY = useRef(0); // Use ref to store last scroll position without causing re-renders

  // Effect to handle scroll event for hide/show behavior
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const isHomepage = location.pathname === "/";

      // Always show header near the top or if it's fixed on the homepage
      if (currentScrollY < 10 || isHomepage) {
        setHeaderVisible(true);
      } else {
        // Determine scroll direction
        if (currentScrollY > lastScrollY.current) {
          // Scrolling down
          setHeaderVisible(false);
        } else {
          // Scrolling up
          setHeaderVisible(true);
        }
      }

      // Update last scroll position
      lastScrollY.current = currentScrollY;

      // Also update the isScrolled state if needed for other effects (like background change)
      setIsScrolled(currentScrollY > 10);
    };

    window.addEventListener('scroll', handleScroll, { passive: true }); // Use passive listener

    // Initial check
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [location.pathname]); // Re-run effect if pathname changes (e.g., navigating from homepage)

  const isFixed = location.pathname === "/";

  return (
    // Apply transition and conditional transform for hide/show effect
    // Only apply transform if not fixed (not homepage)
    <header
      className={`
        ${isFixed ? "fixed" : "sticky"}
        top-0 z-30 w-full bg-[var(--color-info)] backdrop-blur-md
        transition-transform duration-300 ease-in-out
        ${!headerVisible && !isFixed ? '-translate-y-full' : 'translate-y-0'}
      `}
    >
      {/* Top bar for contact/social - hidden on mobile */}
      <div className="hidden md:flex items-center justify-between w-full h-8 px-4 sm:px-6 md:px-8 lg:px-12 bg-slate-800 text-slate-300 text-xs">
        {/* Contact Info */}
        <div className="flex items-center gap-3">
          <a className='flex gap-1 items-center hover:text-white' target='_blank' href='https://maps.app.goo.gl/1sjwcWLEKTkSecaW8' rel="noreferrer">
            <MapIcon size={14} />
            <span>Calle 12 No. 505, Miramar</span> {/* Shortened for space */}
          </a>
          <a className='flex gap-1 items-center hover:text-white' target='_blank' href='tel:+53 5 5145384' rel="noreferrer">
            <Phone size={14} />
            <span>+53 5 5145384</span>
          </a>
          <a className='flex gap-1 items-center hover:text-white' target='_blank' href='tel:+34 658 72 46 65' rel="noreferrer">
            <Phone size={14} />
            <span>+34 658 72 46 65</span>
          </a>
          <a className='flex gap-1 items-center hover:text-white' target='_blank' href='mailto:ventasloureiro25@gmail.com' rel="noreferrer">
            <AtSign size={14} />
            <span>ventasloureiro25@gmail.com</span>
          </a>
        </div>
        {/* Social Links */}
        <div className="flex items-center space-x-3">
          {socialLinks.map((item) => (
            <a key={item.name} href={item.href} className="hover:text-white" target="_blank" rel="noopener noreferrer">
              <span className="sr-only">{item.name}</span>
              <item.icon className="h-4 w-4" /> {/* Adjusted size */}
            </a>
          ))}
        </div>
      </div>

      {/* Keep the mobile search modal */}
      {
        searchOpened &&
        <ModalOnTop onClose={() => setSearchOpened(false)} title={"Buscar productos"}>
          <div className=''>
            <SearchForm onSubmit={() => setSearchOpened(false)} action="/search" method="get">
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
                    <Search className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>
              )}
            </SearchForm> {/* Correctly closed SearchForm */}
          </div>
        </ModalOnTop>
      }
      {/* Single row for all header content */}
      <div className="flex items-center justify-between w-full h-16 px-4 sm:px-6 md:px-8 lg:px-12">

        {/* Left: Logo */}
        <div className="flex items-center gap-2 sm:gap-4">
          <Link prefetch="intent" to="/" className="flex items-center gap-2 text-lg font-semibold">
            <img
              src={logoUrl}
              alt={`${shop.name} logo`}
              className="h-8 sm:h-10 w-auto"
            />
          </Link>
        </div>

        {/* Center: Menu (Desktop) + Search (Desktop) */}
        {/* Reduced gap for a tighter layout */}
        <div className="hidden md:flex flex-1 items-center justify-center gap-4 lg:gap-8"> {/* Combined Menu and Search with reduced gap */}
          {/* Menu */}
          <HeaderMenu
            menu={menu}
            viewport="desktop"
            primaryDomainUrl={header.shop.primaryDomain.url}
            publicStoreDomain={publicStoreDomain}
          />
          {/* Search */}
          {/* Increased max-width for the search form container */}
          <div className="w-full max-w-sm lg:max-w-md"> {/* Changed max-w-xs to max-w-sm and lg:max-w-sm to lg:max-w-md */}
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
                    <Search className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>
              )}
            </SearchForm>
          </div>
        </div>

        {/* Right: CTAs + Mobile Menu Toggle */}
        <div className="flex items-center">
          <HeaderCtas onClickSearch={() => setSearchOpened(true)} isLoggedIn={isLoggedIn} cart={cart} />
          <HeaderMenuMobileToggle />
        </div>
      </div> {/* Removed potentially problematic comment */}
    </header>
  );
}

interface HeaderMenuProps {
  menu: HeaderProps['header']['menu'];
  primaryDomainUrl: HeaderProps['header']['shop']['primaryDomain']['url'];
  viewport: Viewport;
  publicStoreDomain: HeaderProps['publicStoreDomain'];
}

export function HeaderMenu({
  menu,
  primaryDomainUrl,
  viewport, // viewport prop is still here, but the check below is removed
  publicStoreDomain,
}: HeaderMenuProps): JSX.Element | null { // Return type remains
  // Removed the check: if (viewport === 'mobile') return null;
  // Assuming this component is only rendered in the desktop context within Header

  const className = `header-menu-${viewport} flex gap-4 sm:gap-6`;
  const { close } = useAside();

  const wholesaleMenu = [
    { id: 'home', title: 'Inicio', url: '/' },
    { id: 'products', title: 'Productos', url: '/collections/all' },
  ];

  return (
    <nav className={className} role="navigation"> {/* Corrected potential typo: nav instead of Nav */}
      {wholesaleMenu.map((item) => (
        <NavLink
          key={item.id}
          className="header-menu-item !no-underline"
          end
          onClick={close} // Close might not be needed here if it's always desktop
          prefetch="intent"
          style={activeLinkStyle} // Apply active link style if needed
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
}: Pick<HeaderProps, 'isLoggedIn' | 'cart' | 'onClickSearch'>): JSX.Element { // Corrected: Added commas in Pick and added return type
  return (
    <nav className="flex items-center gap-1 sm:gap-2" role="navigation">
      {/* Mobile Search Icon */}
      <button
        onClick={onClickSearch} // Ensure onClickSearch is a function
        className='md:hidden cursor-pointer inline-flex items-center justify-center p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100'
        aria-label="Buscar"
      >
        <Search className=" h-5 w-5" aria-hidden="true" />
      </button>
      {/* Account Icon */}
      <NavLink
        prefetch="intent"
        to="/account"
        className="inline-flex items-center justify-center p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100"
        aria-label="Cuenta"
      >
        <User className="h-5 w-5" aria-hidden="true" />
      </NavLink>
      {/* Cart Toggle */}
      <CartToggle cart={cart} />
    </nav>
  );
}

function HeaderMenuMobileToggle() {
  const { open } = useAside();
  return (
    <button
      className="header-menu-mobile-toggle reset md:hidden p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100" // Added md:hidden and styling
      onClick={() => open('mobile')}
      aria-label="Menú"
    >
      {/* Replace span with Lucide Menu icon */}
      <Menu className="h-6 w-6" />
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
