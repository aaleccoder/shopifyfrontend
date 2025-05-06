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
      <div className="flex flex-col items-center justify-center py-12 px-4 sm:px-6 text-center animate-fadeIn">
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
    <div className="px-2 sm:px-0">
      {/* Mobile-first grid with optimized spacing and layout */}
      <div 
        className="grid gap-2 sm:gap-3 md:gap-4 auto-grid-products"
        style={{
          // Create a subtle inset shadow effect for the grid container
          boxShadow: 'inset 0 0 20px rgba(0,0,0,0.02)'
        }}
      >
        {products.map((product, index) => (
          <div
            key={product.id}
            className="w-full animate-slideUp"
            style={{
              animationDelay: `${index * 80}ms`,
              // Add subtle depth to each product card container
              transform: 'translateZ(0)',
              willChange: 'transform',
              // Ensure proper spacing on mobile
              minWidth: '140px', // Minimum width for mobile
              maxWidth: '100%'
            }}
          >
            <ProductItem
              product={product}
              loading={index < 8 ? "eager" : 'lazy'}
            />
          </div>
        ))}
      </div>
      
      {/* Add touch-friendly scroll indicators for mobile */}
      <style>{`
        /* Auto-adjusting grid with 2 columns on mobile */
        .auto-grid-products {
          display: grid;
          grid-template-columns: repeat(2, minmax(140px, 1fr));
        }
        
        /* Responsive grid that automatically adjusts columns based on available space */
        @media (min-width: 640px) {
          .auto-grid-products {
            grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
          }
        }
        
        @media (min-width: 768px) {
          .auto-grid-products {
            grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
          }
        }
        
        @media (min-width: 1024px) {
          .auto-grid-products {
            grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
          }
        }
        
        @media (max-width: 640px) {
          .grid {
            scroll-snap-type: x mandatory;
            -webkit-overflow-scrolling: touch;
          }
          
          .grid > div {
            scroll-snap-align: start;
          }
        }
        
        /* Add smooth inertia scrolling for iOS */
        @supports (-webkit-touch-callout: none) {
          .grid {
            -webkit-overflow-scrolling: touch;
          }
        }
        
        /* Optimize touch targets for mobile */
        @media (hover: none) and (pointer: coarse) {
          .grid > div {
            min-height: 44px; /* Minimum touch target size */
          }
        }
      `}</style>
    </div>
  );
}