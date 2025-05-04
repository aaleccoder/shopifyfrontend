import { useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { FilterSidebar } from "./FilterSidebar";
import type { Filter } from "@shopify/hydrogen/storefront-api-types";

interface CollectionFiltersProps {
  filters: Filter[];
  totalCount: number;
}

export function CollectionFilters({ filters, totalCount }: CollectionFiltersProps) {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  if (!filters || filters.length === 0) return null;

  return (
    <>
      {/* Mobile Filter Toggle */}
      <button
        className="flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2.5 text-sm md:hidden bg-gradient-to-b from-white to-gray-50 shadow-sm hover:shadow active:shadow-inner active:scale-[0.98] transition-all duration-200 ease-in-out text-gray-700 animate-scaleIn"
        onClick={() => setIsMobileSidebarOpen(true)}
        aria-label="Abrir filtros"
      >
        <SlidersHorizontal className="h-4 w-4" />
        <span>Filtrar</span>
      </button>

      {/* Filter Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 z-50 w-full max-w-[85%] sm:max-w-[350px] transform shadow-2xl transition-transform duration-300 ease-in-out ${
          isMobileSidebarOpen ? "translate-x-0 animate-slideRight" : "-translate-x-full"
        } md:relative md:inset-auto md:z-auto md:block md:w-auto md:min-w-[280px] md:max-w-none md:transform-none md:translate-x-0 md:border-0 md:shadow-none md:bg-transparent md:pb-6 md:pt-0 md:animate-slideLeft md:delay-100`}
        role="dialog"
        aria-modal={isMobileSidebarOpen}
        aria-labelledby="filter-heading"
      >
        {/* Card Container */}
        <div className="h-full md:h-auto overflow-hidden bg-white flex flex-col">
          {/* Mobile Header */}
          <div className="flex items-center justify-between border-b border-gray-200 p-4 md:hidden sticky top-0 bg-white z-10 shadow-sm">
            <h2 id="filter-heading" className="text-lg font-medium text-gray-900">
              Filtrar por
            </h2>
            <button
              className="p-2 text-gray-500 hover:text-gray-900 transition-colors duration-200 ease-in-out rounded-full hover:bg-gray-100 active:bg-gray-200 active:scale-95"
              onClick={() => setIsMobileSidebarOpen(false)}
              aria-label="Cerrar filtros"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Filter Content */}
          <div className="!sticky p-4 md:p-5 overflow-y-auto flex-1">
            {/* Desktop Title */}
            <div className="md:sticky md:top-0 md:z-10 md:pb-3 md:bg-white">
              <h2 id="filter-heading-desktop" className="text-lg font-medium mb-4 hidden md:block p-5 border-b border-gray-200 text-gray-900">
                Filtrar por
              </h2>
            </div>
            <div className="!sticky">
              <FilterSidebar filters={filters} className="w-full" />
            </div>
          </div>

          {/* Mobile Apply Button */}
          <div className="p-4 border-t border-gray-200 bg-white md:hidden sticky bottom-0">
            <button
              onClick={() => setIsMobileSidebarOpen(false)}
              className="w-full py-2.5 px-4 rounded-lg bg-gradient-to-b from-blue-900 to-blue-950 text-white font-medium shadow-lg active:shadow-inner border border-blue-950/10 transition-all duration-200"
            >
              Ver {totalCount} productos
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Overlay */}
      {isMobileSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm md:hidden"
          onClick={() => setIsMobileSidebarOpen(false)}
        ></div>
      )}
    </>
  );
}