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
  getPaginationLink?: (direction: 'next' | 'prev') => string;
}

export function ProductGrid({
  products,
  totalCount,
  hasNextPage,
  hasPreviousPage,
  getPaginationLink,
}: ProductGridProps) {
  const hasResults = totalCount > 0;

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

  return (
    <>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-5">
        {products.map((product, index) => (
          <div
            key={product.id}
            className="animate-slideUp hover-lift"
            style={{ animationDelay: `${index * 80}ms` }}
          >
            <ProductItem
              product={product}
              loading={index < 8 ? "eager" : undefined}
            />
          </div>
        ))}
      </div>

      {/* Pagination Buttons */}
      {(hasNextPage || hasPreviousPage) && getPaginationLink && (
        <div className="flex justify-center items-center gap-4 mt-8 pt-6 border-t border-gray-200">
          {hasPreviousPage && (
            <Link
              to={getPaginationLink('prev')}
              onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}
              prefetch="intent"
              className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-gradient-to-b from-white to-gray-100 text-gray-700 border border-gray-200 shadow-md hover:shadow-lg hover:from-gray-50 hover:to-gray-100 active:shadow-inner active:scale-[0.97] transition-all duration-200 ease-in-out"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Anterior</span>
            </Link>
          )}
          {hasNextPage && (
            <Link
              to={getPaginationLink('next')}
              onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}
              prefetch="intent"
              className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-gradient-to-b from-white to-gray-100 text-gray-700 border border-gray-200 shadow-md hover:shadow-lg hover:from-gray-50 hover:to-gray-100 active:shadow-inner active:scale-[0.97] transition-all duration-200 ease-in-out"
            >
              <span>Siguiente</span>
              <ChevronRight className="h-4 w-4" />
            </Link>
          )}
        </div>
      )}
    </>
  );
}