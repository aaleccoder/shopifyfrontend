import type { Product } from "@shopify/hydrogen/storefront-api-types";
import { ScrollAnimator, StaggeredContainer } from "~/components/Reusables/ScrollAnimator";
import { ProductItem } from "~/components/Products-Collections/ProductItem";
import type { ProductGridProduct } from "./ProductGrid";
import '~/lib/i18n';
import { useTranslation } from 'react-i18next';

// Create a simplified version of ProductGrid specifically for recommendations
function RecommendationsGrid({ products }: { products: ProductGridProduct[] }) {
  return (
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
  );
}

export function ProductRecommendations({
  productsData,
}: {
  productsData?: {
    products?: {
      nodes: Product[];
    };
  };
}) {
  const { t } = useTranslation();

  // Return null if no data is provided
  if (!productsData) return null;

  const products = productsData.products?.nodes?.map(node => node as unknown as ProductGridProduct) || [];

  // Return null if no products are available
  if (!products.length) return null;

  return (
    <section className="max-w-7xl mx-auto p-4">
      <ScrollAnimator type="slide-up" delay={100}>
        <div className="text-center mb-4 md:mb-6">
          <h2 className="section-heading" style={{
            color: 'var(--color-text-dark)',
            textShadow: '0 1px 2px rgba(0,0,0,0.1)',
            fontSize: '2rem',
          }}>
            {t('recommendedProducts')}
          </h2>
          <p className="section-subheading" style={{
            color: 'var(--color-text-medium)',
            fontSize: '1.25rem',
          }}>
            {t('mightInterestYou')}
          </p>
        </div>
      </ScrollAnimator>

      <RecommendationsGrid products={products} />
    </section>
  );
}