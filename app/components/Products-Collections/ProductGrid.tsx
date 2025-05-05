import { Link } from "@remix-run/react";
import { ChevronLeft, ChevronRight, Info } from "lucide-react";
import { ProductItem } from "./ProductItem";
import type { MoneyV2, Maybe } from "@shopify/hydrogen/storefront-api-types";

export interface ProductGridProduct {
  id: string;
  handle: string;
  title: string;
  featuredImage?: Maybe<{
    id?: Maybe<string>;
    altText?: Maybe<string>;
    url: string;
    width?: Maybe<number>;
    height?: Maybe<number>;
  }>;
  priceRange: {
    minVariantPrice: MoneyV2;
    maxVariantPrice: MoneyV2;
  };
  variants: {
    nodes: Array<{
      id: string;
      availableForSale: boolean;
      compareAtPrice?: Maybe<MoneyV2>;
      price: MoneyV2;
    }>;
  };
}

interface ProductGridProps {
  products: ProductGridProduct[];
  totalCount: number;
  hasNextPage?: boolean;
  hasPreviousPage?: boolean;
  startCursor?: string;
  endCursor?: string;
  currentPage?: number;
  totalPages?: number;
  getPageLink?: (page: number) => string;
  getPaginationLink?: (direction: 'next' | 'prev') => string;
}

export function ProductGrid({
  products,
  totalCount,
  hasNextPage,
  hasPreviousPage,
  currentPage = 1,
  totalPages = 1,
  getPageLink,
  getPaginationLink,
}: ProductGridProps) {
  const hasResults = totalCount > 0;
  const pageSize = 20;

  if (!hasResults) {
    return (
      <div className="flex flex-col items-center justify-center py-12 px-6 text-center animate-fadeIn">
        <div className="p-3 mb-4 rounded-full bg-gradient-to-b from-blue-100 to-blue-200 border border-blue-300 shadow-inner animate-scaleIn">
          <Info className="h-8 w-8 text-blue-600" strokeWidth={1.5} />
        </div>
        <h3 className="text-lg font-semibold text-gray-800 mb-2 animate-slideUp delay-200">No se encontraron productos</h3>
        <p className="text-sm text-gray-600 mb-6 animate-slideUp delay-300">
          Intenta ajustar tus filtros o busca un término diferente.
        </p>
        <Link 
          to="/collections"
          className="px-6 py-3 bg-gradient-to-b from-navy to-navy-hover text-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 inline-flex items-center"
        >
          Ver todas las colecciones
        </Link>
      </div>
    );
  }

  // Function to generate page numbers with ellipsis for better UX
  const getPageNumbers = () => {
    if (!totalPages || totalPages <= 1) return [];
    
    const pages: (number | string)[] = [];
    const maxVisiblePages = 7; // Maximum number of page items to show
    const sidePages = 1; // Number of pages to always show on each side of current page
    
    // Handle case with small number of pages
    if (totalPages <= maxVisiblePages) {
      // Just show all pages without ellipsis
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
      return pages;
    }
    
    // Always show first page
    pages.push(1);
    
    // Calculate start and end of page numbers around current page
    const startPage = Math.max(2, currentPage - sidePages);
    const endPage = Math.min(totalPages - 1, currentPage + sidePages);
    
    // Add ellipsis or page 2
    if (startPage > 2) {
      pages.push("...");
    } else if (startPage === 2) {
      pages.push(2);
    }
    
    // Add middle pages (only if they haven't been added already)
    for (let i = Math.max(3, startPage); i <= Math.min(endPage, totalPages - 2); i++) {
      pages.push(i);
    }
    
    // Add ellipsis or second-to-last page
    if (endPage < totalPages - 1) {
      pages.push("...");
    } else if (endPage === totalPages - 1 && !pages.includes(totalPages - 1)) {
      pages.push(totalPages - 1);
    }
    
    // Always show last page if not already added
    if (totalPages > 1 && !pages.includes(totalPages)) {
      pages.push(totalPages);
    }
    
    return pages;
  };

  return (
    <>
      <div
        className="grid gap-2 sm:gap-3 md:gap-4" // Reduced gaps
        style={{
          gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 16rem), 1fr))", // Adjusted size
          gridAutoRows: "auto",
          justifyItems: "center",
        }}
      >
        {products.map((product, index) => (
          <div
            key={product.id}
            className="animate-slideUp w-full"
            style={{
              animationDelay: `${index * 80}ms`,
              maxWidth: '16rem', // More compact width
              minWidth: 'min(100%, 14rem)', // Slightly smaller minimum
              width: '100%',
            }}
          >
            <ProductItem
              product={product}
              loading={index < 8 ? "eager" : undefined}
            />
          </div>
        ))}
      </div>

      {/* Pagination Information */}
      {totalCount > 0 && (
        <div className="text-center text-sm text-gray-600 mt-6">
          Mostrando {Math.min((currentPage - 1) * pageSize + 1, totalCount)} - {Math.min(currentPage * pageSize, totalCount)} de {totalCount} productos
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex flex-wrap justify-center items-center gap-2 mt-6 pt-6 border-t border-gray-200">
          {/* Previous page button */}
          {hasPreviousPage && getPaginationLink && (
            <Link
              to={getPaginationLink('prev')}
              onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}
              prefetch="intent"
              className="flex items-center gap-1 px-3 py-2 rounded-lg bg-gradient-to-b from-white to-gray-100 text-gray-700 border border-gray-200 shadow-sm hover:shadow-md hover:from-gray-50 hover:to-gray-100 active:shadow-inner active:scale-[0.97] transition-all duration-200 ease-in-out"
              aria-label="Página anterior"
            >
              <ChevronLeft className="h-4 w-4" />
              <span className="hidden sm:inline">Anterior</span>
            </Link>
          )}
          
          {/* Page numbers */}
          {getPageLink && getPageNumbers().map((page, index) => 
            typeof page === 'number' ? (
              <Link
                key={index}
                to={getPageLink(page)}
                onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}
                prefetch="intent"
                className={`flex items-center justify-center w-9 h-9 rounded-lg text-sm font-medium transition-all duration-200 ${
                  page === currentPage 
                    ? 'bg-gradient-to-b from-slate-800 to-slate-900 text-white shadow-md' 
                    : 'bg-gradient-to-b from-white to-gray-100 text-gray-700 border border-gray-200 shadow-sm hover:shadow-md hover:from-gray-50 hover:to-gray-100 active:shadow-inner'
                }`}
                aria-label={`Página ${page}`}
                aria-current={page === currentPage ? 'page' : undefined}
              >
                {page}
              </Link>
            ) : (
              <span key={index} className="px-1 text-gray-500">
                {page}
              </span>
            )
          )}
          
          {/* Next page button */}
          {hasNextPage && getPaginationLink && (
            <Link
              to={getPaginationLink('next')}
              onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}
              prefetch="intent"
              className="flex items-center gap-1 px-3 py-2 rounded-lg bg-gradient-to-b from-white to-gray-100 text-gray-700 border border-gray-200 shadow-sm hover:shadow-md hover:from-gray-50 hover:to-gray-100 active:shadow-inner active:scale-[0.97] transition-all duration-200 ease-in-out"
              aria-label="Página siguiente"
            >
              <span className="hidden sm:inline">Siguiente</span>
              <ChevronRight className="h-4 w-4" />
            </Link>
          )}
        </div>
      )}
    </>
  );
}