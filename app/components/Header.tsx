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
            <button className='flex gap-1 items-center hover:text-white transition-colors duration-200 relative group' onClick={() => {
              navigator.clipboard.writeText('+53 5 5145384');
              const tooltip = document.getElementById('tooltip-phone1');
              if (tooltip) tooltip.textContent = "¡Copiado!";
              setTimeout(() => {
                if (tooltip) tooltip.textContent = "Haga clic para copiar";
              }, 2000);
            }}>
              <svg xmlns="http://www.w3.org/2000/svg" x="0px" y="0px" width="14" height="14" viewBox="0 0 50 50">
                <path d="M 25 2 C 12.309534 2 2 12.309534 2 25 C 2 29.079097 3.1186875 32.88588 4.984375 36.208984 L 2.0371094 46.730469 A 1.0001 1.0001 0 0 0 3.2402344 47.970703 L 14.210938 45.251953 C 17.434629 46.972929 21.092591 48 25 48 C 37.690466 48 48 37.690466 48 25 C 48 12.309534 37.690466 2 25 2 z M 25 4 C 36.609534 4 46 13.390466 46 25 C 46 36.609534 36.609534 46 25 46 C 21.278025 46 17.792121 45.029635 14.761719 43.333984 A 1.0001 1.0001 0 0 0 14.033203 43.236328 L 4.4257812 45.617188 L 7.0019531 36.425781 A 1.0001 1.0001 0 0 0 6.9023438 35.646484 C 5.0606869 32.523592 4 28.890107 4 25 C 4 13.390466 13.390466 4 25 4 z M 16.642578 13 C 16.001539 13 15.086045 13.23849 14.333984 14.048828 C 13.882268 14.535548 12 16.369511 12 19.59375 C 12 22.955271 14.331391 25.855848 14.613281 26.228516 L 14.615234 26.228516 L 14.615234 26.230469 C 14.588494 26.195329 14.973031 26.752191 15.486328 27.419922 C 15.999626 28.087653 16.717405 28.96464 17.619141 29.914062 C 19.422612 31.812909 21.958282 34.007419 25.105469 35.349609 C 26.554789 35.966779 27.698179 36.339417 28.564453 36.611328 C 30.169845 37.115426 31.632073 37.038799 32.730469 36.876953 C 33.55263 36.755876 34.456878 36.361114 35.351562 35.794922 C 36.246248 35.22873 37.12309 34.524722 37.509766 33.455078 C 37.786772 32.688244 37.927591 31.979598 37.978516 31.396484 C 38.003976 31.104927 38.007211 30.847602 37.988281 30.609375 C 37.969311 30.371148 37.989581 30.188664 37.767578 29.824219 C 37.302009 29.059804 36.774753 29.039853 36.224609 28.767578 C 35.918939 28.616297 35.048661 28.191329 34.175781 27.775391 C 33.303883 27.35992 32.54892 26.991953 32.083984 26.826172 C 31.790239 26.720488 31.431556 26.568352 30.914062 26.626953 C 30.396569 26.685553 29.88546 27.058933 29.587891 27.5 C 29.305837 27.918069 28.170387 29.258349 27.824219 29.652344 C 27.819619 29.649544 27.849659 29.663383 27.712891 29.595703 C 27.284761 29.383815 26.761157 29.203652 25.986328 28.794922 C 25.2115 28.386192 24.242255 27.782635 23.181641 26.847656 L 23.181641 26.845703 C 21.603029 25.455949 20.497272 23.711106 20.148438 23.125 C 20.171937 23.09704 20.145643 23.130901 20.195312 23.082031 L 20.197266 23.080078 C 20.553781 22.728924 20.869739 22.309521 21.136719 22.001953 C 21.515257 21.565866 21.68231 21.181437 21.863281 20.822266 C 22.223954 20.10644 22.02313 19.318742 21.814453 18.904297 L 21.814453 18.902344 C 21.828863 18.931014 21.701572 18.650157 21.564453 18.326172 C 21.426943 18.001263 21.251663 17.580039 21.064453 17.130859 C 20.690033 16.232501 20.272027 15.224912 20.023438 14.634766 L 20.023438 14.632812 C 19.730591 13.937684 19.334395 13.436908 18.816406 13.195312 C 18.298417 12.953717 17.840778 13.022402 17.822266 13.021484 L 17.820312 13.021484 C 17.450668 13.004432 17.045038 13 16.642578 13 z M 16.642578 15 C 17.028118 15 17.408214 15.004701 17.726562 15.019531 C 18.054056 15.035851 18.033687 15.037192 17.970703 15.007812 C 17.906713 14.977972 17.993533 14.968282 18.179688 15.410156 C 18.423098 15.98801 18.84317 16.999249 19.21875 17.900391 C 19.40654 18.350961 19.582292 18.773816 19.722656 19.105469 C 19.863021 19.437122 19.939077 19.622295 20.027344 19.798828 L 20.027344 19.800781 L 20.029297 19.802734 C 20.115837 19.973483 20.108185 19.864164 20.078125 19.923828 C 19.867096 20.342656 19.838461 20.445493 19.625 20.691406 C 19.29998 21.065838 18.968453 21.483404 18.792969 21.65625 C 18.639439 21.80707 18.36242 22.042032 18.189453 22.501953 C 18.016221 22.962578 18.097073 23.59457 18.375 24.066406 C 18.745032 24.6946 19.964406 26.679307 21.859375 28.347656 C 23.05276 29.399678 24.164563 30.095933 25.052734 30.564453 C 25.940906 31.032973 26.664301 31.306607 26.826172 31.386719 C 27.210549 31.576953 27.630655 31.72467 28.119141 31.666016 C 28.607627 31.607366 29.02878 31.310979 29.296875 31.007812 L 29.298828 31.005859 C 29.655629 30.601347 30.715848 29.390728 31.224609 28.644531 C 31.246169 28.652131 31.239109 28.646231 31.408203 28.707031 L 31.408203 28.708984 L 31.410156 28.708984 C 31.487356 28.736474 32.454286 29.169267 33.316406 29.580078 C 34.178526 29.990889 35.053561 30.417875 35.337891 30.558594 C 35.748225 30.761674 35.942113 30.893881 35.992188 30.894531 C 35.995572 30.982516 35.998992 31.07786 35.986328 31.222656 C 35.951258 31.624292 35.8439 32.180225 35.628906 32.775391 C 35.523582 33.066746 34.975018 33.667661 34.283203 34.105469 C 33.591388 34.543277 32.749338 34.852514 32.4375 34.898438 C 31.499896 35.036591 30.386672 35.087027 29.164062 34.703125 C 28.316336 34.437036 27.259305 34.092596 25.890625 33.509766 C 23.114812 32.325956 20.755591 30.311513 19.070312 28.537109 C 18.227674 27.649908 17.552562 26.824019 17.072266 26.199219 C 16.592866 25.575584 16.383528 25.251054 16.208984 25.021484 L 16.207031 25.019531 C 15.897202 24.609805 14 21.970851 14 19.59375 C 14 17.077989 15.168497 16.091436 15.800781 15.410156 C 16.132721 15.052495 16.495617 15 16.642578 15 z" fill="white"></path>
              </svg>
              <span>+53 5 5145384</span>
              <span id="tooltip-phone1" className="absolute top-full mt-1 hidden group-hover:block text-xs text-white bg-black p-1 rounded z-50">Haga clic para copiar</span>
            </button>
            <button className='flex gap-1 items-center hover:text-white transition-colors duration-200 relative group' onClick={() => {
              navigator.clipboard.writeText('+34 658 72 46 65');
              const tooltip = document.getElementById('tooltip-phone2');
              if (tooltip) tooltip.textContent = "¡Copiado!";
              setTimeout(() => {
                if (tooltip) tooltip.textContent = "Haga clic para copiar";
              }, 2000);
            }}>
              <Phone size={14} className="text-slate-400" />
              <span>+34 658 72 46 65</span>
              <span id="tooltip-phone2" className="absolute top-full mt-1 hidden group-hover:block text-xs text-white bg-black p-1 rounded z-50">Haga clic para copiar</span>
            </button>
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
  const location = useLocation();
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
          className={({ isActive }) => {
            // Only mark as active when on /collections path or on a specific collection page
            // but not on /collections/all (which is the Products page)
            const isCollectionPath = location.pathname.startsWith("/collections/") && location.pathname !== "/collections/all";
            const isExactCollectionsPath = location.pathname === "/collections";
            // Only activate if it's exactly /collections or a specific collection (but not /collections/all)
            const shouldBeActive = isExactCollectionsPath || isCollectionPath;
            
            return `flex items-center px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 !no-underline
            ${shouldBeActive 
              ? 'bg-gradient-to-r from-gray-100 to-white text-[var(--color-navy)] shadow-sm' 
              : 'text-gray-600 hover:bg-white hover:text-[var(--color-navy)] hover:shadow-sm'}`;
          }}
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
        className={({ isActive }) => {
          // Only mark as active when on /collections path or on a specific collection page
          // but not on /collections/all (which is the Products page)
          const isCollectionPath = location.pathname.startsWith("/collections/") && location.pathname !== "/collections/all";
          const isExactCollectionsPath = location.pathname === "/collections";
          // Only activate if it's exactly /collections or a specific collection (but not /collections/all)
          const shouldBeActive = isExactCollectionsPath || isCollectionPath;
          
          return `group !no-underline px-3 py-2 font-medium transition-all duration-200 relative flex items-center
          ${shouldBeActive ? 'text-[var(--color-navy)]' : 'text-gray-700'} 
          hover:text-[var(--color-navy)]`;
        }}
        prefetch="intent"
      >
        {({ isActive }) => {
          // Consider it active on general collections page or any specific collection
          // but not on the "all" products page
          const isCollectionPath = location.pathname.startsWith("/collections/") && location.pathname !== "/collections/all";
          const isExactCollectionsPath = location.pathname === "/collections";
          // Only activate if it's exactly /collections or a specific collection (but not /collections/all)
          const shouldBeActive = isExactCollectionsPath || isCollectionPath;
          
          return (
            <>
              <span className="flex items-center">
                Colecciones
                <ChevronDown className="ml-1 h-4 w-4 transition-transform duration-200 group-hover:rotate-180" />
              </span>
              <span 
                className={`absolute bottom-0 left-0 w-full h-0.5 bg-gradient-to-r from-[var(--color-navy)] to-[var(--color-teal)] transform transition-transform duration-300 ease-out ${shouldBeActive ? 'scale-x-100' : 'scale-x-0'}`} 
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
          );
        }}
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

