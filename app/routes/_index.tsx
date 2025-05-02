import {type LoaderFunctionArgs} from '@shopify/remix-oxygen';
import {Await, useLoaderData, Link, type MetaFunction} from '@remix-run/react';
import {Suspense} from 'react';
import {Image, Money} from '@shopify/hydrogen';
import type {
  FeaturedCollectionFragment,
  RecommendedProductsQuery,
  // ProductFragment, // Keep removed until codegen
} from 'storefrontapi.generated';
import { HeroSlider } from '~/components/HeroSlider';
import { ProductItem } from '~/components/ProductItem';

// Temporary interface matching the PRODUCT_CARD_FRAGMENT structure
// Replace with ProductCardFragment from generated types after running codegen
interface ProductCardData {
  id: string;
  title: string;
  handle: string;
  vendor?: string; 
  featuredImage?: {
    id?: string; 
    url: string;
    altText?: string | null;
    width?: number | null;
    height?: number | null;
  } | null;
  priceRange: {
    minVariantPrice: {
      amount: string;
      currencyCode: string;
    };
  };
  variants: {
    nodes: Array<{
      id: string;
      image?: {
        url: string;
        altText?: string | null;
        width?: number | null;
        height?: number | null;
      } | null;
      price: {
        amount: string;
        currencyCode: string;
      };
      compareAtPrice?: {
        amount: string;
        currencyCode: string;
      } | null;
    }>;
  };
}

const FEATURED_COLLECTION_QUERY = `#graphql
  fragment FeaturedCollection on Collection {
    id
    title
    handle
    image {
      id
      url
      altText
      width
      height
    }
  }
  query FeaturedCollection($country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
    collections(first: 1, sortKey: UPDATED_AT, reverse: true) {
      nodes {
        ...FeaturedCollection
      }
    }
  }
` as const;

const PRODUCT_CARD_FRAGMENT = `#graphql
  fragment ProductCard on Product {
    id
    title
    handle
    vendor
    featuredImage {
      id
      url
      altText
      width
      height
    }
    priceRange {
      minVariantPrice {
        amount
        currencyCode
      }
    }
    variants(first: 1) { 
      nodes {
        id
        image {
          url
          altText
          width
          height
        }
        price {
          amount
          currencyCode
        }
        compareAtPrice {
          amount
          currencyCode
        }
      }
    }
  }
` as const;

const RECOMMENDED_PRODUCTS_QUERY = `#graphql
  ${PRODUCT_CARD_FRAGMENT} 
  query RecommendedProducts($country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
    products(first: 4, sortKey: UPDATED_AT, reverse: true) {
      nodes {
        ...ProductCard 
      }
    }
  }
` as const;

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
  const {featuredCollection, recommendedProducts} = useLoaderData<typeof loader>();
  
  return (
    <div>
      <HeroSlider />
      <div className="py-12 md:py-20">
        <BenefitsSection />
      </div>
      <WholesaleInfo />
      <div className="py-12 md:py-20">
        <FeaturedCollections collection={featuredCollection} />
      </div>
      <div className="py-12 md:py-20">
        <RecommendedProducts productsData={recommendedProducts} />
      </div>
    </div>
  );
}

function BenefitsSection() {
  const benefits = [
    {
      title: "Precios mayoristas",
      description: "Descuentos por volumen y precios especiales para distribuidores",
      icon: "💰"
    },
    {
      title: "Pedido mínimo bajo",
      description: "Comienza con pedidos desde 500€ sin complicaciones",
      icon: "📦"
    },
    {
      title: "Envío rápido",
      description: "Entrega en 24/48h en península y soporte logístico completo",
      icon: "🚚"
    },
    {
      title: "Soporte dedicado",
      description: "Gestor de cuenta personal para todas tus necesidades",
      icon: "👥"
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
        {benefits.map((benefit) => (
          <div key={benefit.title} className="bg-white p-6 rounded-lg shadow-md text-center">
            <span className="text-4xl mb-3 inline-block">{benefit.icon}</span>
            <h3 className="text-lg font-semibold mb-2">{benefit.title}</h3>
            <p className="text-sm text-gray-600">{benefit.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function WholesaleInfo() {
  const features = [
    {
      title: "Dropshipping disponible",
      description: "Envía directamente a tus clientes con tu marca",
      icon: "🏷️"
    },
    {
      title: "Materiales de marketing",
      description: "Acceso a imágenes y contenido promocional",
      icon: "📸"
    },
    {
      title: "Stock garantizado",
      description: "Inventario dedicado para mayoristas",
      icon: "📊"
    }
  ];

  return (
    <section className="bg-gray-50 py-16 sm:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="text-3xl font-bold mb-4">¿Por qué elegirnos como tu proveedor?</h2>
        <p className="text-lg text-gray-600 max-w-3xl mx-auto mb-10">
          Más de 1000 distribuidores confían en nosotros para sus negocios. 
          Únete a nuestra red de mayoristas y aprovecha todas las ventajas.
        </p>
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3 max-w-4xl mx-auto text-left">
          {features.map((feature) => (
            <div key={feature.title} className="flex items-start space-x-4">
              <div className="text-3xl flex-shrink-0 mt-1">{feature.icon}</div>
              <div>
                <h3 className="text-md font-semibold mb-1">{feature.title}</h3>
                <p className="text-sm text-gray-600">{feature.description}</p>
              </div>
            </div>
          ))}
        </div>
        <Link 
          to="/pages/wholesale" 
          className="mt-12 inline-block rounded-md bg-[var(--color-golden)] px-8 py-3 text-lg font-semibold text-slate-900 shadow-sm hover:bg-[var(--color-golden-hover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-golden)] transition-transform duration-200 hover:scale-105"
        >
          Más información
        </Link>
      </div>
    </section>
  );
}

function FeaturedCollections({
  collection
}: {
  collection: FeaturedCollectionFragment;
}) {
  if (!collection) return null;
  const collections = [
    { ...collection, description: "Productos más vendidos", minOrder: "500€" },
    { ...collection, title: "Novedades", handle: "novedades", description: "Tendencias del mercado", minOrder: "750€" },
    { ...collection, title: "Ofertas", handle: "ofertas", description: "Especiales para mayoristas", minOrder: "1000€" }
  ];

  return (
    <section>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="section-header text-center mb-8 md:mb-12">
          <h2 className="text-2xl md:text-3xl font-bold">Colecciones Destacadas</h2>
          <p className="mt-2 text-base md:text-lg text-gray-600">Explora nuestras categorías principales</p>
        </div>
        {/* Grid: 2 cols mobile, 3 cols medium+ */}
        {/* Adjusted gaps for smaller cards */}
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 md:gap-x-6 md:gap-y-10">
          {collections.map((col, index) => (
            <Link
              key={col.id || index}
              className="group relative flex flex-col overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm hover:shadow-md transition-shadow duration-200"
              to={`/collections/${col.handle}`}
            >
              {/* Adjusted image container height: smaller on mobile */}
              <div className="aspect-h-1 aspect-w-1 bg-gray-200 sm:aspect-none h-36 sm:h-48"> 
                {col.image ? (
                  <Image 
                    data={col.image}
                    className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105" 
                    // Adjusted sizes slightly for 2-col layout
                    sizes="(min-width: 768px) 33vw, 50vw" 
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gray-100 text-gray-400">
                     {/* Adjusted text size for placeholder */}
                     <span className="text-xs text-center">Imagen no disponible</span>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </div>
              {/* Reduced padding and text size slightly for mobile */}
              <div className="flex flex-1 flex-col space-y-1 p-3 sm:p-4">
                <h3 className="text-sm sm:text-base font-medium text-gray-900 line-clamp-2">
                    {col.title}
                </h3>
                {/* Added line-clamp to description */}
                <p className="text-xs sm:text-sm text-gray-500 flex-1 line-clamp-3">{col.description}</p>
                <div className="flex items-center justify-between pt-1 sm:pt-2 mt-auto">
                  <span className="text-xs font-medium text-gray-500">
                    Pedido mín: {col.minOrder}
                  </span>
                  {/* Removed badge text on smallest screens */}
                  <span className="inline-flex items-center rounded-full bg-blue-100 px-2 sm:px-3 py-0.5 text-xs font-medium text-blue-800 group-hover:bg-blue-200 transition-colors duration-200">
                    <span className="hidden sm:inline">Ver Más </span>→
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function RecommendedProducts({
  productsData,
}: {
  productsData: RecommendedProductsQuery;
}) {
  const products = productsData.products?.nodes as ProductCardData[] || []; 
  
  return (
    <section>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="section-header text-center mb-8 md:mb-12">
          <h2 className="text-2xl md:text-3xl font-bold">Productos Recomendados</h2>
          <p className="mt-2 text-base md:text-lg text-gray-600">Quizás te interesen estos productos</p>
        </div>
        {/* Grid: 2 cols mobile, 4 cols large+ */}
        {/* Adjusted gaps for smaller cards */}
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-10">
          {products.map((product) => (
            <ProductItem key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}

function ProductCardo({ product }: { product: ProductCardData }) {
  const firstVariant = product.variants.nodes[0];
  const featuredImage = product.featuredImage || firstVariant?.image;
  const price = firstVariant?.price;
  const compareAtPrice = firstVariant?.compareAtPrice;

  return (
    <Link 
      to={`/products/${product.handle}`}
      className="group relative flex flex-col overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm hover:shadow-md transition-shadow duration-200"
    >
      {/* Adjusted image container height: smaller on mobile */}
      <div className="aspect-h-1 aspect-w-1 w-full overflow-hidden bg-gray-200 lg:aspect-none group-hover:opacity-75 h-48 sm:h-64 lg:h-80">
        {featuredImage ? (
          <Image
            data={featuredImage as any} 
            alt={featuredImage.altText || product.title}
            className="h-full w-full object-cover object-center"
            // Adjusted sizes slightly for 2-col layout
            sizes="(min-width: 1024px) 25vw, 50vw" 
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gray-100 text-gray-400">
             {/* Adjusted text size for placeholder */}
             <span className="text-xs text-center">Imagen no disponible</span>
          </div>
        )}
      </div>
      {/* Reduced padding and text size slightly for mobile */}
      <div className="flex flex-col p-3 sm:p-4 flex-1">
        <div>
          {/* Use line-clamp for consistent height */} 
          <h3 className="text-sm font-medium text-gray-700 line-clamp-2">
              {product.title}
          </h3>
        </div>
        <div className="mt-auto pt-2">
          {price && (
            <Money 
              data={price as any}
              className="text-sm font-medium text-gray-900"
            />
          )}
          {compareAtPrice && (
            <Money 
              data={compareAtPrice as any} 
              // Adjusted compareAtPrice size/margin for mobile
              className="text-xs sm:text-sm font-medium text-gray-500 line-through ml-1 sm:ml-2"
            />
          )}
        </div>
      </div>
    </Link>
  );
}
