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
import { 
  Building2, 
  Truck, 
  Users, 
  ShieldCheck, 
  Boxes,
  GanttChartSquare,
  Globe2,
  Factory
} from "lucide-react";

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
    maxVariantPrice: {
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
      <div className="py-12 md:py-20 bg-[rgba(230,224,224,0.62)]">
        <BenefitsSection />
      </div>
      
      <div className="py-12 md:py-20 bg-[rgba(230,224,224,0.62)]">
        <ProductRecommendations productsData={recommendedProducts} />
      </div>
    </div>
  );
}

function BenefitsSection() {
  const tiles = [
    {
      title: "Presencia Internacional",
      description: "Operaciones en Europa, América y Asia, facilitando el comercio internacional",
      icon: Globe2,
      size: "medium",
      accent: "golden"
    },
    {
      title: "Gestión Industrial",
      description: "Optimización de procesos industriales y transferencia tecnológica",
      icon: Factory,
      size: "small",
      accent: "navy"
    },
    {
      title: "Experiencia Comercial",
      description: "Sólidas relaciones con proveedores y clientes desde 2008",
      icon: Users,
      size: "small",
      accent: "steel"
    },
    {
      title: "Distribución Eficiente",
      description: "Red logística optimizada para entregas rápidas en toda Europa",
      icon: Truck,
      size: "small",
      accent: "golden"
    },
    {
      title: "Calidad Garantizada",
      description: "Estrictos controles de calidad en todos nuestros productos",
      icon: ShieldCheck,
      size: "small",
      accent: "navy"
    },
    {
      title: "Servicios Integrales",
      description: "Importación, exportación y asesoría especializada para negocios",
      icon: GanttChartSquare,
      size: "medium",
      accent: "steel"
    }
  ];

  return (
    <section className="py-12 sm:py-16">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl md:text-4xl font-bold text-[var(--color-text-dark)] mb-4 [text-wrap:balance]
                         drop-shadow-sm">
            Por qué elegirnos como su proveedor
          </h2>
          <p className="text-base md:text-lg text-[var(--color-text-medium)] max-w-2xl mx-auto [text-wrap:pretty]">
            Grupo Loureiro Europa ofrece soluciones integrales desde 2008
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3 auto-rows-fr">
          {tiles.map((tile, index) => (
            <div
              key={tile.title}
              className={`group relative overflow-hidden rounded-xl bg-white
                         ${tile.size === 'medium' ? 'col-span-2' : 'col-span-1'}
                         animate-[fadeIn_0.5s_ease-out_forwards]
                         opacity-0 [animation-delay:${index * 0.1}s]
                         transition-all duration-200
                         shadow-[0_2px_10px_rgba(0,0,0,0.06)]
                         hover:shadow-[0_4px_16px_rgba(0,0,0,0.1)]
                         border border-[rgba(0,0,0,0.03)]`}
            >
              <div className="relative z-10 h-full p-4 flex flex-col">
                <div className={`mb-3 inline-flex items-center justify-center rounded-lg w-10 h-10
                               ${tile.accent === 'golden' 
                                 ? 'bg-gradient-to-b from-[var(--color-golden)] to-[var(--color-golden-hover)] shadow-[0_2px_6px_rgba(201,157,75,0.2)]'
                                 : tile.accent === 'navy'
                                 ? 'bg-gradient-to-b from-[var(--color-navy)] to-[var(--color-navy-hover)] shadow-[0_2px_6px_rgba(20,54,86,0.2)]'
                                 : 'bg-gradient-to-b from-[var(--color-steel)] to-[var(--color-steel-hover)] shadow-[0_2px_6px_rgba(122,140,153,0.2)]'}
                               group-hover:shadow-[0_3px_8px_rgba(0,0,0,0.15)]
                               transition-all duration-200`}>
                  <tile.icon 
                    className="h-5 w-5 text-white" 
                    strokeWidth={2}
                  />
                </div>
                <h3 className="mb-2 text-base font-semibold text-[var(--color-text-dark)]
                             tracking-tight">
                  {tile.title}
                </h3>
                <p className="text-[var(--color-text-medium)] text-sm leading-relaxed">
                  {tile.description}
                </p>
              </div>
              <div className="absolute inset-0 z-0 bg-gradient-to-br from-white via-[var(--color-fog)] to-white
                            opacity-0 transition-opacity duration-200 group-hover:opacity-100" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}


function ProductRecommendations({
  productsData,
}: {
  productsData: RecommendedProductsQuery;
}) {
  const products = productsData.products?.nodes as ProductCardData[] || []; 
  
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-8 md:mb-12">
        <h2 className="text-2xl md:text-3xl font-bold text-[var(--color-text-dark)]">Productos Recomendados</h2>
        <p className="mt-2 text-base md:text-lg text-[var(--color-text-medium)]">Quizás te interesen estos productos</p>
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-10">
        {products.map((product) => (
          <ProductItem key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
