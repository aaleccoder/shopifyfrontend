import { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from '@remix-run/react';
import { Menu, X, Search } from 'lucide-react';
import type { HeaderProps } from '../../types/types';
import { HeaderMenu } from './HeaderMenu';
import { HeaderCtas } from './HeaderCtas';
import { TopBar } from './TopBar';
import { SearchForm } from '../Search/SearchForm';
import { ModalOnTop } from '../Reusables/Modal';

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
        <TopBar />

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
            <div className="hidden md:flex flex-1 items-center justify-center gap-4 lg:gap-8 mk-auto">
              {/* Menu with enhanced styling */}
              <HeaderMenu
                menu={menu}
                collections={collections}
                viewport="desktop"
                primaryDomainUrl={header.shop.primaryDomain.url}
                publicStoreDomain={publicStoreDomain}
              />
              
              {/* Search with tactile appearance */}
              <div className="w-full max-w-sm lg:max-w-md ml-auto">
                <SearchForm action="/search" method="get">
                  {({ inputRef }) => (
                    <div className="flex justify-center items-center flex-row w-full bg-white/90 !border !border-gray-200/60 !rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--color-navy)] shadow-inner group-hover:shadow-md transition-shadow duration-300 p-2 h-[5vh]">
                      <button type="submit" className="text-gray-500 hover:text-gray-700">
                        <Search className="" aria-hidden="true" />
                      </button>
                      <input
                        ref={inputRef}
                        type="search"
                        name="q"
                        autoComplete='off'
                        placeholder="Buscar productos..."
                        className="!outline-none !border-none w-full h-[5vh]"
                        ></input>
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

