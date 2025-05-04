import { useState } from 'react';
import { Filter as FilterIcon, X } from 'lucide-react';
import type { Filter as ShopifyFilter } from '@shopify/hydrogen/storefront-api-types';
import { FilterSidebar } from '~/components/Products-Collections/FilterSidebar'; // Reuse the core filter display

interface MobileFilterSidebarProps {
  filters: ShopifyFilter[];
}

export function MobileFilterSidebar({ filters }: MobileFilterSidebarProps) {
  const [isOpen, setIsOpen] = useState(false);

  const openSidebar = () => setIsOpen(true);
  const closeSidebar = () => setIsOpen(false);

  return (
    <>
      {/* Button to open filters on mobile */}
      <button
        className="filter-toggle-button flex items-center gap-2 p-2 mb-4 border rounded sm:hidden text-sm font-medium"
        onClick={openSidebar}
        aria-label="Abrir filtros"
      >
        <FilterIcon className="h-4 w-4" />
        <span>Filtrar</span>
      </button>

      {/* Mobile Sidebar Panel - Ensure overflow-y-auto is present */}
      <div
        className={`mobile-filter-sidebar fixed top-0 left-0 h-full w-64 lg:w-72 bg-white z-50 transform ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } transition-transform duration-300 ease-in-out sm:hidden overflow-y-auto`} // Ensure overflow-y-auto and sm:hidden
        role="dialog"
        aria-modal="true"
        aria-labelledby="mobile-filter-heading"
      >
        {/* Mobile Sidebar Header (Sticky) */}
        <div className="sidebar-header flex items-center justify-between p-4 border-b sticky top-0 bg-white z-10">
          <h2 id="mobile-filter-heading" className="text-lg font-semibold">Filtrar por</h2>
          <button
            className="close-sidebar p-1"
            onClick={closeSidebar}
            aria-label="Cerrar filtros"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        {/* Filters content */}
        <div className="p-4">
          <FilterSidebar filters={filters} />
        </div>
      </div>
    </>
  );
}
