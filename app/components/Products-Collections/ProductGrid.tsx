import { Link, useSearchParams } from "@remix-run/react";
import { Info } from "lucide-react";
import { ProductItem } from "./ProductItem";
import type { MoneyV2, Maybe } from "@shopify/hydrogen/storefront-api-types";
import { useTranslation } from "react-i18next";

type Collection = {
  id: string;
  title: string;
  handle: string;
};

export interface ProductGridProduct {
  id: string;
  handle: string;
  title: string;
  metafields?: Array<{
    value: string;
  }>;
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
  currentCollection?: Collection;
}

export function ProductGrid({
  products,
  currentCollection,
}: ProductGridProps) {
  const { t } = useTranslation();
  const hasResults = products.length > 0;

  if (!hasResults) {
    return (
      <div className="flex flex-col items-center justify-center py-12 px-4 sm:px-6 text-center animate-fadeIn">
        <div className="p-3 mb-4 rounded-full bg-gradient-to-b from-blue-100 to-blue-200 border border-blue-300 shadow-inner animate-scaleIn">
          <Info className="h-8 w-8 text-blue-600" strokeWidth={1.5} />
        </div>
        <h3 className="text-lg font-semibold text-gray-800 mb-2 animate-slideUp delay-200">{t('products.grid.noResults.title')}</h3>
        <p className="text-sm text-gray-600 mb-6 animate-slideUp delay-300">
          {t('products.grid.noResults.description')}
        </p>
      </div>
    );
  }

  const [searchParams] = useSearchParams();
  const collectionParam = searchParams.get('collection');

  // Get collections to display
  const collections = (() => {
    if (collectionParam) {
      // Si hay un parámetro de colección en la URL, buscar la colección correspondiente
      const matchingCollection = products.flatMap(p => p.collections?.nodes || [])
        .find(c => c.handle === collectionParam);
      return matchingCollection ? [matchingCollection] : [];
    } else if (currentCollection) {
      return [currentCollection];
    } else {
      const uniqueCollections = new Map<string, Collection>();
      products.forEach(product => {
        product.collections?.nodes.forEach(collection => {
          if (!uniqueCollections.has(collection.handle)) {
            uniqueCollections.set(collection.handle, collection);
          }
        });
      });
      return Array.from(uniqueCollections.values());
    }
  })();

  return (
    <div className="space-y-6">
      {/* Results Header */}
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <div className="flex flex-col gap-2">
          <p className="text-gray-600 text-lg">
            {t(
              products.length === 1
                ? 'products.grid.results.oneProduct'
                : 'products.grid.results.manyProducts',
              { count: products.length }
            )}
            {collections.length === 1 ? (
              <span className="text-gray-500">
                {t('products.grid.results.inCollection.one')}
              </span>
            ) : collections.length > 0 && (
              <span className="text-gray-500">
                {t('products.grid.results.inCollection.many')}
              </span>
            )}
          </p>
          {collections.length === 1 && (
            <div className="flex flex-wrap gap-2">
              <div className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full">
                <p className="!text-sm">
                  {collections[0].title}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Products Grid */}
      <div className="px-2 sm:px-0">
        <div 
          className="grid gap-2 sm:gap-3 md:gap-4 auto-grid-products"
          style={{
            boxShadow: 'inset 0 0 20px rgba(0,0,0,0.02)'
          }}
        >
          {products.map((product, index) => (
            <div
              key={product.id}
              className="w-full animate-slideUp"
              style={{
                animationDelay: `${index * 80}ms`,
                transform: 'translateZ(0)',
                willChange: 'transform',
                minWidth: '140px',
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
        
        <style>{`
          .auto-grid-products {
            display: grid;
            grid-template-columns: repeat(2, minmax(140px, 1fr));
          }
          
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
          
          @supports (-webkit-touch-callout: none) {
            .grid {
              -webkit-overflow-scrolling: touch;
            }
          }
          
          @media (hover: none) and (pointer: coarse) {
            .grid > div {
              min-height: 44px;
            }
          }
        `}</style>
      </div>
    </div>
  );
}