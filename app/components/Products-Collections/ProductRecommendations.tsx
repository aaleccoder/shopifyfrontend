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
        <div className="text-center mb-8 md:mb-12">
          <h2 className="text-2xl md:text-3xl font-bold text-[var(--color-text-dark)]">
            Productos Recomendados
          </h2>
          <p className="mt-2 text-base md:text-lg text-[var(--color-text-medium)]">
            Quizás te interesen estos productos
          </p>
        </div>
      </ScrollAnimator>

      <StaggeredContainer
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-8 sm:gap-x-5 lg:gap-x-6 lg:gap-y-10 p-4"
        threshold={0.1}
      >
        {products.map((product) => (
          <ProductItem key={product.id} product={product} />
        ))}
      </StaggeredContainer>
    </section>
  );
}