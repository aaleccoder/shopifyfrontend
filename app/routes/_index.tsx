import {type LoaderFunctionArgs} from '@shopify/remix-oxygen';
import {useLoaderData, type MetaFunction} from '@remix-run/react';
import type {RecommendedProductsQuery} from '@shopify/hydrogen';
import {HeroSlider} from '~/components/Home/HeroSlider';
import {ProductRecommendations} from '~/components/Products-Collections/ProductRecommendations';
import {ScrollAnimator} from '~/components/Reusables/ScrollAnimator';
import {FEATURED_COLLECTION_QUERY, RECOMMENDED_PRODUCTS_QUERY} from '~/graphql/storefront/home';

export const meta: MetaFunction = () => {
  return [{title: 'Distribución Mayorista | Inicio'}];
};

export async function loader({context}: LoaderFunctionArgs) {
  const {storefront} = context;
  
  const [collectionsResult, recommendedProductsResult] = await Promise.all([
    storefront.query(FEATURED_COLLECTION_QUERY),
    storefront.query(RECOMMENDED_PRODUCTS_QUERY)
  ]);

  return {
    featuredCollection: collectionsResult.collections.nodes[0],
    recommendedProducts: recommendedProductsResult
  };
}

export default function Homepage() {
  const {recommendedProducts} = useLoaderData<typeof loader>();
  
  return (
    <div className="relative">
      <HeroSlider />
      <ScrollAnimator type="fade-in" threshold={0.02} rootMargin="0px 0px -50px 0px">
        <div className="py-6 md:py-8">
          <ProductRecommendations productsData={recommendedProducts} />
        </div>
      </ScrollAnimator>
    </div>
  );
}
