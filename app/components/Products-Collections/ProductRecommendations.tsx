import type { ProductCardFragment, RecommendedProductsQuery } from "storefrontapi.generated";
import { ScrollAnimator, StaggeredContainer } from "~/components/Reusables/ScrollAnimator";
import { ProductItem } from "~/components/Products-Collections/ProductItem";

export function ProductRecommendations({
  productsData,
}: {
  productsData: RecommendedProductsQuery;
}) {
  const products = productsData.products?.nodes as ProductCardFragment[] || [];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <ScrollAnimator type="slide-up" delay={100}>
        <div className="text-center mb-4 md:mb-6">
          <h2 className="section-heading" style={{
            color: 'var(--color-text-dark)',
            textShadow: '0 1px 2px rgba(0,0,0,0.1)',
            fontSize: '2rem',
          }}>
            Productos Recomendados
          </h2>
          <p className="section-subheading" style={{
            color: 'var(--color-text-medium)',
            fontSize: '1.25rem',
          }}>
            Quizás te interesen estos productos
          </p>
        </div>
      </ScrollAnimator>

      <StaggeredContainer
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-3 gap-y-6 sm:gap-x-4 lg:gap-x-5 lg:gap-y-8 p-2 sm:p-3"
        threshold={0.1}
      >
        {products.map((product) => (
          <ProductItem key={product.id} product={product} />
        ))}
      </StaggeredContainer>
    </section>
  );
}