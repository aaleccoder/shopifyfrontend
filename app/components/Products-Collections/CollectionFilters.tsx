import { useState, useRef, useEffect } from "react";
import { SlidersHorizontal, X, ChevronDown, ChevronUp } from "lucide-react";
import { FilterSidebar } from "./FilterSidebar";
import type { Filter } from "@shopify/hydrogen/storefront-api-types";
import { useTranslation } from 'react-i18next';
import type { CollectionLink } from './FilterSidebar'; // Added import

interface CollectionFiltersProps {
  filters: Filter[];
  collections: CollectionLink[]; // Added collections prop
  totalCount: number;
  isDesktopView?: boolean;
  onFilterChange: (newSearchParams: URLSearchParams) => void;
}

export function CollectionFilters({ filters, collections, totalCount, isDesktopView = false, onFilterChange }: CollectionFiltersProps) {
  const { t } = useTranslation();
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isDesktopSidebarOpen, setIsDesktopSidebarOpen] = useState(false);
  const mobileRef = useRef<HTMLDivElement>(null);
  const desktopRef = useRef<HTMLDivElement>(null);
  
  // Close sidebars when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      // Only handle clicks if they're not on the button itself or its children (handled by sidebar's own click handler)
      const targetElement = event.target as Node;
      
      if (isMobileSidebarOpen && mobileRef.current && 
          !mobileRef.current.contains(targetElement)) {
        setIsMobileSidebarOpen(false);
      }
      
      if (isDesktopSidebarOpen && desktopRef.current && 
          !desktopRef.current.contains(targetElement)) {
        setIsDesktopSidebarOpen(false);
      }
    };

    if (isMobileSidebarOpen || isDesktopSidebarOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isMobileSidebarOpen, isDesktopSidebarOpen]);

  if (!filters || filters.length === 0) return null;

  return (
    <>
      {/* Mobile Filter Toggle */}
      <div className="relative md:hidden w-full" ref={mobileRef}>
        <button
          className="flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2.5 text-sm bg-gradient-to-b from-white to-gray-50 shadow-sm hover:shadow active:shadow-inner active:scale-[0.98] transition-all duration-200 ease-in-out text-gray-700 animate-scaleIn w-full"
          onClick={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
          aria-label={isMobileSidebarOpen ? t('collections.filters.close') : t('collections.filters.title')}
          aria-expanded={isMobileSidebarOpen}
          aria-controls="mobile-filter-dropdown"
        >
          <SlidersHorizontal className="h-4 w-4" />
          <span>{t('collections.filters.title')}</span>
          {isMobileSidebarOpen ? (
            <ChevronUp className="h-4 w-4 ml-auto" />
          ) : (
            <ChevronDown className="h-4 w-4 ml-auto" />
          )}
        </button>

        {/* Mobile Filter Content - Matching desktop style */}
        {isMobileSidebarOpen && (
          <div 
            id="mobile-filter-dropdown"
            className="absolute left-0 right-0 mt-2 max-h-[40vh] bg-white rounded-lg border border-gray-200 shadow-xl z-[60] w-full flex flex-col" // Added flex flex-col, removed overflow-y-auto
          >
            <div className="p-4 border-b border-gray-200 bg-white z-10 flex justify-between items-center"> {/* sticky top-0 removed */}
              <h2 className="text-base font-medium text-gray-900">
                {t('collections.filters.filterBy')}
              </h2>
              <button
                onClick={() => setIsMobileSidebarOpen(false)}
                className="p-1.5 rounded-full hover:bg-gray-100 transition-colors"
                aria-label={t('collections.filters.close')}
              >
                <X className="h-4 w-4 text-gray-500" />
              </button>
            </div>
            <div className="p-4 flex-1 overflow-y-auto min-h-0"> {/* Added flex-1 overflow-y-auto min-h-0 */}
              <FilterSidebar 
                filters={filters} 
                collections={collections} // Pass collections
                className="w-full space-y-6" 
                onFilterChange={(newParams) => {
                  onFilterChange(newParams);
                  setIsMobileSidebarOpen(false);
                }}
                onClose={() => setIsMobileSidebarOpen(false)}
                isOpen={isMobileSidebarOpen}
              />
            </div>
          </div>
        )}
      </div>

      {/* Desktop Filter Toggle */}
      {isDesktopView && (
        <div className="hidden md:block relative" ref={desktopRef}>
          <button
            className="flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2.5 text-sm bg-gradient-to-b from-white to-gray-50 shadow-sm hover:shadow active:shadow-inner active:scale-[0.98] transition-all duration-200 ease-in-out text-gray-700 animate-scaleIn"
            onClick={() => setIsDesktopSidebarOpen(!isDesktopSidebarOpen)}
            aria-label={isDesktopSidebarOpen ? t('collections.filters.close') : t('collections.filters.title')}
            aria-expanded={isDesktopSidebarOpen}
            aria-controls="filter-dropdown"
          >
            <SlidersHorizontal className="h-4 w-4" />
            <span>{t('collections.filters.filtersButton')}</span>
            {isDesktopSidebarOpen ? (
              <ChevronUp className="h-4 w-4 ml-auto" />
            ) : (
              <ChevronDown className="h-4 w-4 ml-auto" />
            )}
          </button>

          {/* Desktop Dropdown Panel */}
          {isDesktopSidebarOpen && (
            <div 
              id="filter-dropdown"
              className="absolute left-0 top-full mt-2 w-[320px] max-h-[40vh] bg-white rounded-lg border border-gray-200 shadow-xl z-[60] flex flex-col" // Added flex flex-col, removed overflow-y-auto
            >
              <div className="p-4 border-b border-gray-200 bg-white z-10 flex justify-between items-center"> {/* sticky top-0 removed */}
                <h2 className="text-base font-medium text-gray-900">
                  {t('collections.filters.filterBy')}
                </h2>
                <button
                  onClick={() => setIsDesktopSidebarOpen(false)}
                  className="p-1.5 rounded-full hover:bg-gray-100 transition-colors"
                  aria-label={t('collections.filters.close')}
                >
                  <X className="h-4 w-4 text-gray-500" />
                </button>
              </div>
              <div className="p-4 flex-1 overflow-y-auto min-h-0"> {/* Added flex-1 overflow-y-auto min-h-0 */}
                <FilterSidebar 
                  filters={filters} 
                  collections={collections} // Pass collections
                  className="w-full" 
                  onFilterChange={(newParams) => {
                    onFilterChange(newParams);
                    setIsDesktopSidebarOpen(false);
                  }}
                  onClose={() => setIsDesktopSidebarOpen(false)}
                  isOpen={isDesktopSidebarOpen}
                />
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}