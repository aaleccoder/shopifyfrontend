import { useState } from "react";
import { SlidersHorizontal, X, ChevronDown, ChevronUp } from "lucide-react";
import { FilterSidebar } from "./FilterSidebar";
import type { Filter } from "@shopify/hydrogen/storefront-api-types";

interface CollectionFiltersProps {
  filters: Filter[];
  totalCount: number;
  isDesktopView?: boolean;
  onFilterChange: (newSearchParams: URLSearchParams) => void;
}

export function CollectionFilters({ filters, totalCount, isDesktopView = false, onFilterChange }: CollectionFiltersProps) {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isDesktopSidebarOpen, setIsDesktopSidebarOpen] = useState(false);

  if (!filters || filters.length === 0) return null;

  return (
    <>
      {/* Mobile Filter Toggle */}
      <div className="relative md:hidden w-full max-w-screen-sm mx-auto">
        <button
          className="flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2.5 text-sm bg-gradient-to-b from-white to-gray-50 shadow-sm hover:shadow active:shadow-inner active:scale-[0.98] transition-all duration-200 ease-in-out text-gray-700 animate-scaleIn w-full sm:w-auto"
          onClick={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
          aria-label={isMobileSidebarOpen ? "Cerrar filtros" : "Abrir filtros"}
          aria-expanded={isMobileSidebarOpen}
          aria-controls="mobile-filter-dropdown"
        >
          <SlidersHorizontal className="h-4 w-4" />
          <span>Filtros</span>
          {isMobileSidebarOpen ? (
            <ChevronUp className="h-4 w-4 ml-auto" />
          ) : (
            <ChevronDown className="h-4 w-4 ml-auto" />
          )}
        </button>

        {/* Mobile Filter Content - Matching desktop style */}
        {isMobileSidebarOpen && (
          <>
            <div 
              id="mobile-filter-dropdown"
              className="absolute left-0 right-0 mt-2 bg-white rounded-lg border border-gray-200 shadow-xl z-50 w-full sm:w-[380px] sm:mx-0"
              style={{ maxHeight: 'calc(100vh - 180px)' }}
            >
              <div className="overflow-y-auto">
                <div className="p-5 border-b border-gray-200 bg-white sticky top-0">
                  <h2 className="text-base font-medium text-gray-900">
                    Filtrar por
                  </h2>
                </div>
                <div className="p-5">
                  <FilterSidebar filters={filters} className="w-full space-y-6" onFilterChange={onFilterChange} />
                </div>
              </div>
            </div>
            {/* Mobile Overlay - Close filters when clicking outside */}
            <div
              className="fixed inset-0 z-30"
              onClick={() => setIsMobileSidebarOpen(false)}
            />
          </>
        )}
      </div>

      {/* Desktop Filter Toggle */}
      {isDesktopView && (
        <div className="hidden md:block relative">
          <button
            className="flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2.5 text-sm bg-gradient-to-b from-white to-gray-50 shadow-sm hover:shadow active:shadow-inner active:scale-[0.98] transition-all duration-200 ease-in-out text-gray-700 animate-scaleIn"
            onClick={() => setIsDesktopSidebarOpen(!isDesktopSidebarOpen)}
            aria-label={isDesktopSidebarOpen ? "Cerrar filtros" : "Abrir filtros"}
            aria-expanded={isDesktopSidebarOpen}
            aria-controls="filter-dropdown"
          >
            <SlidersHorizontal className="h-4 w-4" />
            <span>Filtros</span>
            {isDesktopSidebarOpen ? (
              <ChevronUp className="h-4 w-4 ml-auto" />
            ) : (
              <ChevronDown className="h-4 w-4 ml-auto" />
            )}
          </button>

          {/* Desktop Dropdown Panel */}
          {isDesktopSidebarOpen && (
            <>
              <div 
                id="filter-dropdown"
                className="absolute left-0 top-full mt-2 w-[280px] bg-white rounded-lg border border-gray-200 shadow-xl z-50"
                style={{ maxHeight: 'calc(100vh - 180px)' }}
              >
                <div className="overflow-y-auto">
                  <div className="p-4 border-b border-gray-200 bg-white sticky top-0">
                    <h2 className="text-base font-medium text-gray-900">
                      Filtrar por
                    </h2>
                  </div>
                  <div className="p-4">
                    <FilterSidebar filters={filters} className="w-full" onFilterChange={onFilterChange} />
                  </div>
                </div>
              </div>
              {/* Desktop Overlay - Close filters when clicking outside */}
              <div
                className="fixed inset-0 z-30"
                onClick={() => setIsDesktopSidebarOpen(false)}
              />
            </>
          )}
        </div>
      )}
    </>
  );
}