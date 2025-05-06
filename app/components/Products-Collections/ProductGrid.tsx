import { Link } from "@remix-run/react";
import { Info } from "lucide-react"; // Removed unused ChevronLeft, ChevronRight
import { ProductItem } from "./ProductItem";
import type { MoneyV2, Maybe } from "@shopify/hydrogen/storefront-api-types";

export interface ProductGridProduct {
  id: string;
  handle: string;
  title: string;
  collections?: {
    nodes: Array<{
      id: string;
      title: string;
      handle: string;
    }>;
  };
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
}

export function ProductGrid({
  products,
}: ProductGridProps) {
  const hasResults = products.length > 0;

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
      </div>
    );
  }

  return (
    <>
      {/* Use auto-fit for columns on screens larger than mobile */}
      <div className="grid grid-cols-1 sm:grid-cols-[repeat(auto-fit,minmax(15rem,1fr))] gap-2 sm:gap-3 md:gap-4">
        {products.map((product, index) => (
          <div
            key={product.id}
            className="w-full animate-slideUp"
            style={{
              animationDelay: `${index * 80}ms`
            }}
          >
            <ProductItem
              product={product}
              loading={index < 8 ? "eager" : 'lazy'}
            />
          </div>
        ))}
      </div>
    </>
  );
}