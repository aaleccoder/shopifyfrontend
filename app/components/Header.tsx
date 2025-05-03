import { Suspense, useState, useEffect, useRef } from 'react';
import { Await, NavLink, useAsyncValue, Link, useLocation } from '@remix-run/react';
import {
  type CartViewPayload,
  useAnalytics,
  useOptimisticCart,
} from '@shopify/hydrogen';
import type { HeaderQuery, HeaderCollectionsQuery, CartApiQueryFragment } from 'storefrontapi.generated';
import { Money } from '@shopify/hydrogen';
// Import icons from lucide-react
import { 
  ShoppingBag, 
  User, 
  Search, 
  Menu, 
  Phone, 
  AtSign, 
  MapIcon, 
  Facebook, 
  Instagram, 
  Twitter,
  X,
  ChevronDown
} from 'lucide-react';
import { SearchForm } from '~/components/SearchForm';
import { ModalOnTop } from './Modal';
import { CartToggleButton } from '~/components/CartModal';

interface HeaderProps {
  header: HeaderQuery;
  collections?: HeaderCollectionsQuery | null;
  cart: Promise<CartApiQueryFragment | null>;
  isLoggedIn: Promise<boolean>;
  publicStoreDomain: string;
  onClickSearch?: any;
}

type Viewport = 'desktop' | 'mobile';

// Define social links
const socialLinks = [
  { name: "Facebook", href: "https://www.facebook.com/profile.php?id=61574278299098", icon: Facebook },
  { name: "Instagram", href: "https://www.instagram.com/grupo_loureiro_srl?igsh=MTQwYWdxamR1Znd4MA%3D%3D&utm_source=qr", icon: Instagram },
];

export function Header({
  header,
  collections,
  isLoggedIn,
  cart,
  publicStoreDomain,
}: HeaderProps) {
  const location = useLocation()
  const { shop, menu } = header;
  const logoUrl = "https://cdn.shopify.com/s/files/1/0752/2556/3380/files/Diseno_sin_titulo__11_-removebg-preview.png?v=1746022588";
  const [searchOpened, setSearchOpened] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  // State for scroll behavior
  const [isScrolled, setIsScrolled] = useState(false);
  const [headerVisible, setHeaderVisible] = useState(true);
  const lastScrollY = useRef(0);
  const isMobileView = useRef(false);

  // Add effect to detect mobile view
  useEffect(() => {
    const checkMobileView = () => {
      isMobileView.current = window.innerWidth < 768; // 768px is the md breakpoint in Tailwind
    };

    // Check initially
    checkMobileView();

    // Add resize listener
    window.addEventListener('resize', checkMobileView);

    return () => {
      window.removeEventListener('resize', checkMobileView);
    };
  }, []);

  // Effect to handle scroll event for hide/show behavior
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const isHomepage = location.pathname === "/";

      // Update isScrolled state for shadow effect
      setIsScrolled(currentScrollY > 10);

      // Only apply hide/show behavior on mobile
      if (!isMobileView.current) {
        setHeaderVisible(true);
        return;
      }

      // Mobile behavior
      if (currentScrollY < 10 || isHomepage) {
        setHeaderVisible(true);
      } else {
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
    };

    window.addEventListener('scroll', handleScroll, { passive: true });

    // Initial check
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [location.pathname]);

  const isFixed = location.pathname === "/";

  return (
    <>
      <header
        className={`
          ${isFixed ? "fixed" : "sticky"}
          top-0 z-30 w-full
          transition-all duration-300 ease-in-out
          ${!headerVisible && !isFixed ? '-translate-y-full' : 'translate-y-0'}
          ${isScrolled ? 'shadow-lg' : ''}
        `}
      >
        {/* Top bar for contact/social - hidden on mobile */}
        <div className="hidden md:flex items-center justify-between w-full h-8 px-4 sm:px-6 md:px-8 lg:px-12 bg-gradient-to-r from-slate-800 to-slate-700 text-slate-300 text-xs">
          {/* Contact Info */}
          <div className="flex items-center gap-3">
            <a className='flex gap-1 items-center hover:text-white transition-colors duration-200' target='_blank' href='https://maps.app.goo.gl/1sjwcWLEKTkSecaW8' rel="noreferrer">
              <MapIcon size={14} className="text-slate-400" />
              <span>Calle 12 No. 505, Miramar</span>
            </a>
            <a className='flex gap-1 items-center hover:text-white transition-colors duration-200' target='_blank' href='tel:+53 5 5145384' rel="noreferrer">
              <Phone size={14} className="text-slate-400" />
              <span>+53 5 5145384</span>
            </a>
            <a className='flex gap-1 items-center hover:text-white transition-colors duration-200' target='_blank' href='tel:+34 658 72 46 65' rel="noreferrer">
              <Phone size={14} className="text-slate-400" />
              <span>+34 658 72 46 65</span>
            </a>
            <a className='flex gap-1 items-center hover:text-white transition-colors duration-200' target='_blank' href='mailto:ventasloureiro25@gmail.com' rel="noreferrer">
              <AtSign size={14} className="text-slate-400" />
              <span>ventasloureiro25@gmail.com</span>
            </a>
          </div>
          {/* Social Links */}
          <div className="flex items-center space-x-3">
            {socialLinks.map((item) => (
              <a key={item.name} href={item.href} className="hover:text-white transition-colors duration-200 transform hover:scale-110" target="_blank" rel="noopener noreferrer">
                <span className="sr-only">{item.name}</span>
                <item.icon className="h-4 w-4" />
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
                      className="w-full px-4 py-2 !border-1 !border-gray-200 !rounded-lg focus:outline-none focus:ring-2 focus:ring-navy shadow-inner bg-gray-50"
                    />
                    <button type="submit" className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700">
                      <Search className="h-5 w-5" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </SearchForm>
            </div>
          </ModalOnTop>
        }
        
        {/* Main header with skeuomorphic design */}
        <div className="bg-[rgba(223,229,232,0.78)] backdrop-blur-lg shadow-md">
          <div className="flex items-center justify-between w-full h-22 px-4 sm:px-6 md:px-8 lg:px-12">
            {/* Left: Logo with subtle shadow */}
            <div className="flex items-center gap-2 sm:gap-4">
              <Link prefetch="intent" to="/" className="flex items-center gap-2 text-lg font-semibold relative group">
                <div className="relative overflow-hidden transition-transform duration-200 group-hover:scale-105">
                  <img
                    src={logoUrl}
                    alt={`${shop.name} logo`}
                    className="h-8 sm:h-10 w-auto object-contain"
                  />
                </div>
              </Link>
            </div>

            {/* Center: Menu (Desktop) + Search (Desktop) */}
            <div className="hidden md:flex flex-1 items-center justify-center gap-4 lg:gap-8">
              {/* Menu with enhanced styling */}
              <HeaderMenu
                menu={menu}
                collections={collections}
                viewport="desktop"
                primaryDomainUrl={header.shop.primaryDomain.url}
                publicStoreDomain={publicStoreDomain}
              />
              
              {/* Search with tactile appearance */}
              <div className="w-full max-w-sm lg:max-w-md">
                <SearchForm action="/search" method="get">
                  {({ inputRef }) => (
                    <div className="relative group">
                      <input
                        ref={inputRef}
                        type="search"
                        name="q"
                        placeholder="Buscar productos..."
                        className="w-full px-4 py-2 bg-white/90 !border !border-gray-200/60 !rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--color-navy)] shadow-inner group-hover:shadow-md transition-shadow duration-300"
                      />
                      <button type="submit" className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700">
                        <Search className="h-5 w-5" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </SearchForm>
              </div>
            </div>
            <div className="flex items-center ml-1">
              <HeaderCtas onClickSearch={() => setSearchOpened(true)} isLoggedIn={isLoggedIn} cart={cart} />
              <button
                className="md:hidden p-2 rounded-md text-gray-600 hover:text-gray-900 bg-white/50 hover:bg-white/80 backdrop-blur-sm shadow-sm active:shadow-inner transition-all duration-200  ml-1"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                aria-label="Menú"
              >
                <Menu className="h-5 w-5" />
              </button>
            </div>

            {/* Right: CTAs + Mobile Menu Toggle with tactile buttons */}
          </div>
        </div>
      </header>

      {/* Mobile Navigation Menu */}
      <div 
        className={`
          fixed inset-0 bg-black/20 backdrop-blur-sm z-40 transition-opacity duration-300
          ${isMobileMenuOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}
        `}
        onClick={() => setIsMobileMenuOpen(false)}
      >
        <div
          className={`
            fixed top-0 right-0 w-[280px] h-full bg-gradient-to-b from-white to-gray-50
            transform transition-transform duration-300 ease-out shadow-xl
            ${isMobileMenuOpen ? 'translate-x-0' : 'translate-x-full'}
          `}
          onClick={e => e.stopPropagation()}
        >
          {/* Mobile Menu Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Menú</h2>
            <button
              className="p-2 rounded-full hover:bg-gray-100 text-gray-500 hover:text-gray-700 transition-colors duration-200"
              onClick={() => setIsMobileMenuOpen(false)}
              aria-label="Cerrar menú"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Mobile Menu Content */}
          <div className="p-4">
            <HeaderMenu
              menu={menu}
              collections={collections}
              viewport="mobile"
              primaryDomainUrl={header.shop.primaryDomain.url}
              publicStoreDomain={publicStoreDomain}
            />
          </div>
        </div>
      </div>
    </>
  );
}

interface HeaderMenuProps {
  menu: HeaderProps['header']['menu'];
  collections?: HeaderProps['collections'];
  primaryDomainUrl: HeaderProps['header']['shop']['primaryDomain']['url'];
  viewport: Viewport;
  publicStoreDomain: HeaderProps['publicStoreDomain'];
}

export function HeaderMenu({
  menu,
  collections,
  primaryDomainUrl,
  viewport,
  publicStoreDomain,
}: HeaderMenuProps): JSX.Element | null {
  const wholesaleMenu = [
    { id: 'home', title: 'Inicio', url: '/' },
    { id: 'products', title: 'Productos', url: '/collections/all' },
  ];

  if (viewport === 'mobile') {
    return (
      <nav className="flex flex-col space-y-1" role="navigation">
        {wholesaleMenu.map((item) => (
          <NavLink
            key={item.id}
            className={({ isActive }) => 
              `flex items-center px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 !no-underline
              ${isActive 
                ? 'bg-gradient-to-r from-gray-100 to-white text-[var(--color-navy)] shadow-sm' 
                : 'text-gray-600 hover:bg-white hover:text-[var(--color-navy)] hover:shadow-sm'}`
            }
            end
            prefetch="intent"
            to={item.url}
          >
            {item.title}
          </NavLink>
        ))}

        {/* Collections NavLink */}
        <NavLink
          to="/collections"
          className={({ isActive }) => 
            `flex items-center px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 !no-underline
            ${isActive 
              ? 'bg-gradient-to-r from-gray-100 to-white text-[var(--color-navy)] shadow-sm' 
              : 'text-gray-600 hover:bg-white hover:text-[var(--color-navy)] hover:shadow-sm'}`
          }
          prefetch="intent"
        >
          Colecciones
        </NavLink>

        {/* Mobile Collections Menu */}
        {collections && collections.collections && collections.collections.edges.length > 0 && (
          <div className="mt-1 pl-4">
            <div className="pl-2 border-l-2 border-gray-200">
              {collections.collections.edges.map(({ node }) => (
                <NavLink
                  key={node.id}
                  to={`/collections/${node.handle}`}
                  className={({ isActive }) => 
                    `flex items-center px-4 py-2 rounded-lg text-sm transition-all duration-200 !no-underline
                    ${isActive 
                      ? 'bg-gradient-to-r from-gray-100 to-white text-[var(--color-navy)] font-medium shadow-sm' 
                      : 'text-gray-600 hover:bg-white hover:text-[var(--color-navy)] hover:shadow-sm'}`
                  }
                  prefetch="intent"
                >
                  {node.title}
                </NavLink>
              ))}
            </div>
          </div>
        )}
      </nav>
    );
  }

  return (
    <nav className="hidden md:flex gap-4 sm:gap-6 ml-12" role="navigation">
      {wholesaleMenu.map((item) => (
        <NavLink
          key={item.id}
          className={({ isActive }) => 
            `!no-underline px-3 py-2 font-medium transition-all duration-200 relative 
            ${isActive ? 'text-[var(--color-navy)]' : 'text-gray-700'} 
            hover:text-[var(--color-navy)]`
          }
          end
          prefetch="intent"
          to={item.url}
        >
          {({ isActive }) => (
            <>
              {item.title}
              <span 
                className={`absolute bottom-0 left-0 w-full h-0.5 bg-gradient-to-r from-[var(--color-navy)] to-[var(--color-teal)] transform transition-transform duration-300 ease-out ${isActive ? 'scale-x-100' : 'scale-x-0'}`} 
                style={{ transformOrigin: 'center' }}
              ></span>
            </>
          )}
        </NavLink>
      ))}

      {/* Collections NavLink with Dropdown */}
      <NavLink
        to="/collections"
        className={({ isActive }) => 
          `group !no-underline px-3 py-2 font-medium transition-all duration-200 relative flex items-center
          ${isActive ? 'text-[var(--color-navy)]' : 'text-gray-700'} 
          hover:text-[var(--color-navy)]`
        }
        prefetch="intent"
      >
        {({ isActive }) => (
          <>
            <span className="flex items-center">
              Colecciones
              <ChevronDown className="ml-1 h-4 w-4 transition-transform duration-200 group-hover:rotate-180" />
            </span>
            <span 
              className={`absolute bottom-0 left-0 w-full h-0.5 bg-gradient-to-r from-[var(--color-navy)] to-[var(--color-teal)] transform transition-transform duration-300 ease-out ${isActive ? 'scale-x-100' : 'scale-x-0'}`} 
              style={{ transformOrigin: 'center' }}
            ></span>

            {/* Dropdown menu with modern skeuomorphic design */}
            {collections && collections.collections && collections.collections.edges.length > 0 && (
              <div 
                className="absolute right-0 left-1/2 -translate-x-1/2 top-full mt-1 w-64 bg-white/95 backdrop-blur-sm border border-gray-200 rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform origin-top scale-95 group-hover:scale-100 z-50 shadow-[0_4px_20px_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,0.9)]"
              >
                {/* Subtle inner shadow for depth */}
                <div className="absolute inset-0 rounded-lg shadow-inner pointer-events-none"></div>
                
                <div className="py-1.5 max-h-[70vh] overflow-y-auto">
                  {collections.collections.edges.map(({ node }) => (
                    <NavLink
                      key={node.id}
                      to={`/collections/${node.handle}`}
                      className={({ isActive }) => 
                        `block px-4 py-2.5 text-sm transition-all duration-200 relative
                        ${isActive 
                          ? 'bg-gradient-to-r from-gray-100 to-transparent text-[var(--color-navy)] font-medium' 
                          : 'text-gray-700 hover:bg-gray-50'}`
                      }
                      prefetch="intent"
                    >
                      {node.title}
                    </NavLink>
                  ))}
                  <div className="px-4 py-2 mt-1 border-t border-gray-100">
                    <Link 
                      to="/collections"
                      className="flex items-center justify-center w-full px-3 py-2 rounded-lg bg-gradient-to-b from-[var(--color-fog)] to-[var(--color-steel-hover)] text-[var(--color-text-dark)] shadow-[0_2px_6px_rgba(0,0,0,0.06),inset_0_1px_0_rgba(255,255,255,0.8)] hover:shadow-[0_3px_8px_rgba(0,0,0,0.1),inset_0_1px_0_rgba(255,255,255,0.8)] active:shadow-[inset_0_2px_6px_rgba(0,0,0,0.1)] active:scale-[0.98] transition-all duration-200 border border-[rgba(0,0,0,0.05)] text-center text-xs font-medium"
                    >
                      Ver todas las colecciones
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </NavLink>
    </nav>
  );
}

function HeaderCtas({
  isLoggedIn,
  cart,
  onClickSearch,
}: Pick<HeaderProps, 'isLoggedIn' | 'cart' | 'onClickSearch'>): JSX.Element {
  return (
    <nav className="flex items-center gap-1 sm:gap-2" role="navigation">
      {/* Mobile Search Icon with tactile effect */}
      <button
        onClick={onClickSearch}
        className='md:hidden cursor-pointer inline-flex items-center justify-center p-2 rounded-md text-gray-600 hover:text-gray-900 bg-white/50 hover:bg-white/80 backdrop-blur-sm shadow-sm active:shadow-inner transition-all duration-200'
        aria-label="Buscar"
      >
        <Search className="h-5 w-5" aria-hidden="true" />
      </button>
      {/* Account Icon with tactile effect */}
      <NavLink
        prefetch="intent"
        to="/account"
        className="inline-flex items-center justify-center p-2 rounded-md text-gray-600 hover:text-gray-900 bg-white/50 hover:bg-white/80 backdrop-blur-sm shadow-sm active:shadow-inner transition-all duration-200"
        aria-label="Cuenta"
      >
        <User className="h-5 w-5" aria-hidden="true" />
      </NavLink>
      {/* Cart Toggle */}
      <CartToggle cart={cart} />
    </nav>
  );
}

function CartToggle({ cart }: Pick<HeaderProps, 'cart'>) {
  return (
    <Suspense fallback={<CartToggleButton count={null} />}>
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
    <CartToggleButton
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

