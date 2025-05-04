import { NavLink, Link, useLocation } from '@remix-run/react';
import { ChevronDown } from 'lucide-react';
import type { HeaderMenuProps } from '../../types/types';

const wholesaleMenu = [
  { id: 'home', title: 'Inicio', url: '/' },
  { id: 'products', title: 'Productos', url: '/collections/all' },
];

export function HeaderMenu({
  menu,
  collections,
  primaryDomainUrl,
  viewport,
  publicStoreDomain,
}: HeaderMenuProps): JSX.Element | null {
  const location = useLocation();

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
            const isCollectionPath = location.pathname.startsWith("/collections/") && location.pathname !== "/collections/all";
            const isExactCollectionsPath = location.pathname === "/collections";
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
          const isCollectionPath = location.pathname.startsWith("/collections/") && location.pathname !== "/collections/all";
          const isExactCollectionsPath = location.pathname === "/collections";
          const shouldBeActive = isExactCollectionsPath || isCollectionPath;
          
          return `group !no-underline px-3 py-2 font-medium transition-all duration-200 relative flex items-center
          ${shouldBeActive ? 'text-[var(--color-navy)]' : 'text-gray-700'} 
          hover:text-[var(--color-navy)]`;
        }}
        prefetch="intent"
      >
        {({ isActive }) => {
          const isCollectionPath = location.pathname.startsWith("/collections/") && location.pathname !== "/collections/all";
          const isExactCollectionsPath = location.pathname === "/collections";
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
