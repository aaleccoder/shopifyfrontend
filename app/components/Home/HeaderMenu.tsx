import { NavLink, Link, useLocation } from '@remix-run/react';
import { ChevronDown } from 'lucide-react';
import type { HeaderMenuProps } from '../../types/types';
import { useEffect, useRef, useState } from 'react';

export function HeaderMenu({
  menu,
  collections,
  primaryDomainUrl,
  viewport,
  publicStoreDomain,
}: HeaderMenuProps): JSX.Element | null {
  const location = useLocation();
  const navRef = useRef<HTMLDivElement>(null);
  const [visibleCollections, setVisibleCollections] = useState<Array<any>>([]);
  const [overflowCollections, setOverflowCollections] = useState<Array<any>>([]);
  const itemRefs = useRef<Map<string, HTMLAnchorElement>>(new Map());

  // Calculate which collections fit in the header
  useEffect(() => {
    if (viewport === 'desktop' && navRef.current && collections?.collections?.edges) {
      const calculateVisibleItems = () => {
        const navWidth = navRef.current?.clientWidth || 0;
        const allProductsWidth = itemRefs.current.get('all-products')?.offsetWidth || 0;
        const moreDropdownWidth = 150; // Estimated width for "More Collections" dropdown
        let availableWidth = navWidth - allProductsWidth - 32; // 32px for padding/gaps
        
        const visibleItems: typeof collections.collections.edges = [];
        const overflowItems: typeof collections.collections.edges = [];
        
        collections.collections.edges.forEach((edge) => {
          const itemWidth = itemRefs.current.get(edge.node.handle)?.offsetWidth || 0;
          
          if (availableWidth >= itemWidth + 16) { // 16px for margin
            visibleItems.push(edge);
            availableWidth -= (itemWidth + 16);
          } else {
            if (availableWidth >= moreDropdownWidth || overflowItems.length > 0) {
              overflowItems.push(edge);
            } else {
              visibleItems.push(edge);
            }
          }
        });

        setVisibleCollections(visibleItems);
        setOverflowCollections(overflowItems);
      };

      // Initial calculation
      calculateVisibleItems();

      // Recalculate on window resize
      const handleResize = () => {
        calculateVisibleItems();
      };

      window.addEventListener('resize', handleResize);
      return () => window.removeEventListener('resize', handleResize);
    }
  }, [collections, viewport]);

  if (viewport === 'mobile') {
    return (
      <nav className="flex flex-col space-y-1" role="navigation">
        {/* Collections NavLink */}
        <NavLink
          to="/collections/all"
          className={({ isActive }) => {
            const isCollectionPath = location.pathname === "/collections/all";
            const hasCollectionFilter = new URLSearchParams(location.search).has('collection');
            const shouldBeActive = isCollectionPath || hasCollectionFilter;
            
            return `flex items-center px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 !no-underline
            ${shouldBeActive 
              ? 'bg-gradient-to-r from-gray-100 to-white text-[var(--color-navy)] shadow-sm' 
              : 'text-gray-600 hover:bg-white hover:text-[var(--color-navy)] hover:shadow-sm'}`;
          }}
          prefetch="intent"
        >
          Todos los productos
        </NavLink>

        {/* Mobile Collections List */}
        {collections?.collections?.edges.map(({ node }) => (
          <NavLink
            key={node.id}
            to={`/collections/all?collection=${node.handle}`}
            className={({ isActive }) => {
              const currentCollection = new URLSearchParams(location.search).get('collection');
              const isActiveCollection = currentCollection === node.handle;
              
              return `flex items-center px-4 py-2 rounded-lg text-sm transition-all duration-200 !no-underline
              ${isActiveCollection 
                ? 'bg-gradient-to-r from-gray-100 to-white text-[var(--color-navy)] font-medium shadow-sm' 
                : 'text-gray-600 hover:bg-white hover:text-[var(--color-navy)] hover:shadow-sm'}`;
            }}
            prefetch="intent"
          >
            {node.title}
          </NavLink>
        ))}
      </nav>
    );
  }

  return (
    <div ref={navRef} className="hidden md:flex gap-4 sm:gap-6 ml-12 items-center" role="navigation">
      {/* All Products Link */}
      <NavLink
        ref={(el) => el && itemRefs.current.set('all-products', el)}
        to="/collections/all"
        className={({ isActive }) => {
          const isCollectionPath = location.pathname === "/collections/all";
          const hasCollectionFilter = new URLSearchParams(location.search).has('collection');
          const shouldBeActive = isCollectionPath && !hasCollectionFilter;
          
          return `!no-underline px-3 py-2 font-medium transition-all duration-200 relative flex items-center
          ${shouldBeActive ? 'text-[var(--color-navy)]' : 'text-gray-700'} 
          hover:text-[var(--color-navy)]`;
        }}
        prefetch="intent"
      >
        {({ isActive }) => {
          const isCollectionPath = location.pathname === "/collections/all";
          const hasCollectionFilter = new URLSearchParams(location.search).has('collection');
          const shouldBeActive = isCollectionPath && !hasCollectionFilter;
          
          return (
            <>
              <span>Todos los productos</span>
              <span 
                className={`absolute bottom-0 left-0 w-full h-0.5 bg-gradient-to-r from-[var(--color-navy)] to-[var(--color-teal)] transform transition-transform duration-300 ease-out ${shouldBeActive ? 'scale-x-100' : 'scale-x-0'}`} 
                style={{ transformOrigin: 'center' }}
              ></span>
            </>
          );
        }}
      </NavLink>

      {/* Visible Collections */}
      {visibleCollections.map(({ node }) => (
        <NavLink
          key={node.id}
          ref={(el) => el && itemRefs.current.set(node.handle, el)}
          to={`/collections/all?collection=${node.handle}`}
          className={({ isActive }) => {
            const currentCollection = new URLSearchParams(location.search).get('collection');
            const isActiveCollection = currentCollection === node.handle;
            
            return `!no-underline px-3 py-2 font-medium transition-all duration-200 relative flex items-center
            ${isActiveCollection ? 'text-[var(--color-navy)]' : 'text-gray-700'} 
            hover:text-[var(--color-navy)]`;
          }}
          prefetch="intent"
        >
          {({ isActive }) => {
            const currentCollection = new URLSearchParams(location.search).get('collection');
            const isActiveCollection = currentCollection === node.handle;
            
            return (
              <>
                <span>{node.title}</span>
                <span 
                  className={`absolute bottom-0 left-0 w-full h-0.5 bg-gradient-to-r from-[var(--color-navy)] to-[var(--color-teal)] transform transition-transform duration-300 ease-out ${isActiveCollection ? 'scale-x-100' : 'scale-x-0'}`} 
                  style={{ transformOrigin: 'center' }}
                ></span>
              </>
            );
          }}
        </NavLink>
      ))}

      {/* More Collections Dropdown */}
      {overflowCollections.length > 0 && (
        <div className="relative group">
          <button
            className="!no-underline px-3 py-2 font-medium transition-all duration-200 relative flex items-center text-gray-700 hover:text-[var(--color-navy)]"
          >
            <span className="flex items-center">
              Más colecciones
              <ChevronDown className="ml-1 h-4 w-4 transition-transform duration-200 group-hover:rotate-180" />
            </span>
          </button>

          {/* Dropdown Menu */}
          <div 
            className="absolute right-0 top-full mt-1 w-64 bg-white/95 backdrop-blur-sm border border-gray-200 rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform origin-top scale-95 group-hover:scale-100 z-50 shadow-[0_4px_20px_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,0.9)]"
          >
            <div className="absolute inset-0 rounded-lg shadow-inner pointer-events-none"></div>
            <div className="py-1.5">
              {overflowCollections.map(({ node }) => (
                <NavLink
                  key={node.id}
                  to={`/collections/all?collection=${node.handle}`}
                  className={({ isActive }) => {
                    const currentCollection = new URLSearchParams(location.search).get('collection');
                    const isActiveCollection = currentCollection === node.handle;
                    
                    return `block px-4 py-2.5 text-sm transition-all duration-200 relative
                    ${isActiveCollection 
                      ? 'bg-gradient-to-r from-gray-100 to-transparent text-[var(--color-navy)] font-medium' 
                      : 'text-gray-700 hover:bg-gray-50'}`;
                  }}
                  prefetch="intent"
                >
                  {node.title}
                </NavLink>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
