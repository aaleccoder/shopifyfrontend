import {type LoaderFunctionArgs} from '@shopify/remix-oxygen';
import {Await, useLoaderData, Link, type MetaFunction} from '@remix-run/react';
import {Suspense} from 'react';
import {Image, Money} from '@shopify/hydrogen';
import type {
  FeaturedCollectionFragment,
  RecommendedProductsQuery,
  ProductCardFragment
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
import { ScrollAnimator, StaggeredContainer } from '~/components/ScrollAnimator';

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
      availableForSale: boolean;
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
      maxVariantPrice {
        amount
        currencyCode
      }
    }
    variants(first: 1) { 
      nodes {
        id
        availableForSale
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
      
      <ScrollAnimator type="fade-in" threshold={0.05} rootMargin="0px 0px -100px 0px">
        <div className="py-12 md:py-20 bg-[rgba(230,224,224,0.62)]">
          <BenefitsSection />
        </div>
      </ScrollAnimator>
      
      <ScrollAnimator type="fade-in" threshold={0.05} rootMargin="0px 0px -100px 0px">
        <div className="py-12 md:py-20 bg-[rgba(230,224,224,0.62)]">
          <ProductRecommendations productsData={recommendedProducts} />
        </div>
      </ScrollAnimator>
    </div>
  );
}

function BenefitsSection() {
  const tiles = [
    {
      title: "Presencia Internacional",
      description: "Operaciones en Europa, América y Asia, facilitando el comercio internacional y conectando mercados globales con soluciones logísticas avanzadas.",
      icon: Globe2,
      accent: "navy-dark",
      layout: "lg:col-span-2 lg:row-span-2"
    },
    {
      title: "Gestión Industrial",
      description: "Optimización de procesos industriales y transferencia tecnológica para maximizar la eficiencia productiva.",
      icon: Factory,
      accent: "navy",
      layout: "md:row-span-2"
    },
    {
      title: "Red de Distribución",
      description: "Infraestructura logística de última generación con presencia en más de 15 países en tres continentes.",
      icon: Boxes,
      accent: "steel",
      layout: "md:row-span-3 lg:row-span-2"
    },
    {
      title: "Experiencia Comercial",
      description: "Sólidas relaciones con proveedores y clientes desde 2008, respaldadas por más de 500 proyectos exitosos.",
      icon: Users,
      accent: "golden",
      layout: "md:col-span-2"
    },
    {
      title: "Calidad Garantizada",
      description: "Estrictos controles de calidad en todos nuestros productos, certificados bajo estándares internacionales ISO 9001 y 14001.",
      icon: ShieldCheck,
      accent: "navy-dark",
      layout: "md:row-span-2 lg:col-span-2"
    },
    {
      title: "Distribución Eficiente",
      description: "Red logística optimizada para entregas rápidas en toda Europa, con tiempos de entrega reducidos y costos competitivos.",
      icon: Truck,
      accent: "golden",
      layout: "md:col-span-2"
    },
    {
      title: "Tecnología Avanzada",
      description: "Soluciones digitales integradas para el seguimiento en tiempo real de envíos y gestión de inventario.",
      icon: Building2,
      accent: "navy",
      layout: "lg:col-span-2"
    },
    {
      title: "Servicios Integrales",
      description: "Importación, exportación y asesoría especializada para negocios, incluyendo consultoría aduanera y legal.",
      icon: GanttChartSquare,
      accent: "navy-dark",
      layout: "md:col-span-3"
    },
    {
      title: "Sostenibilidad",
      description: "Compromiso con prácticas comerciales sostenibles y minimización del impacto ambiental en toda nuestra cadena de suministro.",
      icon: Factory,
      accent: "golden",
      layout: "lg:col-span-2"
    },
    {
      title: "Soporte 24/7",
      description: "Equipo de atención al cliente disponible las 24 horas para resolver cualquier incidencia o consulta.",
      icon: Users,
      accent: "navy",
      layout: "col-span-full lg:col-span-2"
    }
  ];

  return (
    <section className="py-10 sm:py-14">
      <div className="max-w-[1200px] mx-auto px-3 sm:px-5 lg:px-6">
        <ScrollAnimator type="slide-up" delay={100}>
          <div className="text-center mb-6 md:mb-10">
            <h2 className="text-3xl md:text-4xl font-bold text-[var(--color-navy-dark)] mb-3 [text-wrap:balance]
                          drop-shadow-sm">
              Por qué elegirnos como su proveedor
            </h2>
            <p className="md:text-lg text-[var(--color-text-medium)] max-w-2xl mx-auto">
              Grupo Loureiro Europa ofrece soluciones integrales desde 2008
            </p>
          </div>
        </ScrollAnimator>

        <StaggeredContainer 
          className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5 md:gap-3 lg:grid-cols-6 lg:gap-4"
          threshold={0.05}
        >
          {tiles.map((tile, index) => (
            <ScrollAnimator
              key={tile.title}
              type={index % 2 === 0 ? "slide-up" : "fade-in"} 
              delay={index * 70}
              duration={index % 3 === 0 ? "slow" : "normal"}
              className={`group relative overflow-hidden rounded-lg bg-gradient-to-r from-slate-800 to-slate-700
                        ${tile.layout}
                        transition-all duration-300
                        shadow-[0_3px_12px_rgba(0,0,0,0.12)]
                        hover:shadow-[0_8px_30px_rgba(0,0,0,0.25),0_0_1px_rgba(0,0,0,0.5)]
                        dark:shadow-[0_3px_15px_rgba(0,0,0,0.3)]
                        hover:translate-y-[-6px]
                        border border-[rgba(255,255,255,0.06)]`}
            >
              <div className="relative z-10 h-full p-3 sm:p-4 flex flex-col">
                <div className={`mb-2.5 inline-flex items-center justify-center rounded-md w-9 h-9 sm:w-11 sm:h-11
                               ${tile.accent === 'golden' 
                                 ? 'bg-gradient-to-b from-[var(--color-golden)] to-[var(--color-golden-hover)] shadow-[0_3px_8px_rgba(201,157,75,0.3)]'
                                 : tile.accent === 'navy'
                                 ? 'bg-gradient-to-b from-[var(--color-navy)] to-[var(--color-navy-hover)] shadow-[0_3px_8px_rgba(20,54,86,0.3)]'
                                 : tile.accent === 'navy-dark'
                                 ? 'bg-gradient-to-b from-[#143656] to-[#092036] shadow-[0_3px_8px_rgba(9,32,54,0.3)]' 
                                 : 'bg-gradient-to-b from-[var(--color-steel)] to-[var(--color-steel-hover)] shadow-[0_3px_8px_rgba(122,140,153,0.3)]'}
                               group-hover:shadow-[0_5px_15px_rgba(0,0,0,0.35)]
                               transition-all duration-300 transform group-hover:scale-110`}>
                  <tile.icon 
                    className="h-4.5 w-4.5 sm:h-5.5 sm:w-5.5 text-white transition-transform duration-300" 
                    strokeWidth={2.2}
                  />
                </div>
                <h3 className="mb-1.5 sm:mb-2 text-sm sm:text-base font-semibold text-white leading-tight">
                  {tile.title}
                </h3>
                <p className="text-[rgba(255,255,255,0.7)] text-xs leading-snug flex-grow">
                  {tile.description}
                </p>
              </div>
              <div className={`absolute inset-0 z-0 
                              ${tile.accent === 'golden' 
                                ? 'bg-gradient-to-br from-[rgba(244,176,0,0.05)] via-transparent to-transparent'
                                : tile.accent === 'navy'
                                ? 'bg-gradient-to-br from-[rgba(20,54,86,0.2)] via-transparent to-transparent'
                                : tile.accent === 'navy-dark'
                                ? 'bg-gradient-to-br from-[rgba(9,32,54,0.2)] via-transparent to-transparent'
                                : 'bg-gradient-to-br from-[rgba(122,140,153,0.1)] via-transparent to-transparent'}
                              opacity-0 transition-opacity duration-300 group-hover:opacity-100`} />
              <div className="absolute bottom-0 left-0 right-0 h-1 rounded-b-lg transform scale-x-0 origin-left transition-transform duration-300 group-hover:scale-x-100
                            ${tile.accent === 'golden' 
                              ? 'bg-[var(--color-golden)]'
                              : tile.accent === 'navy'
                              ? 'bg-[var(--color-navy)]'
                              : tile.accent === 'navy-dark'
                              ? 'bg-[#143656]'
                              : 'bg-[var(--color-steel)]'}" />
            </ScrollAnimator>
          ))}
        </StaggeredContainer>
      </div>
    </section>
  );
}


function ProductRecommendations({
  productsData,
}: {
  productsData: RecommendedProductsQuery;
}) {
  const products = productsData.products?.nodes as ProductCardFragment[] || []; 
  
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <ScrollAnimator type="slide-up" delay={100}>
        <div className="text-center mb-8 md:mb-12">
          <h2 className="text-2xl md:text-3xl font-bold text-[var(--color-text-dark)]">Productos Recomendados</h2>
          <p className="mt-2 text-base md:text-lg text-[var(--color-text-medium)]">Quizás te interesen estos productos</p>
        </div>
      </ScrollAnimator>

      <StaggeredContainer className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-10" threshold={0.1}>
        {products.map((product) => (
          <ProductItem key={product.id} product={product} />
        ))}
      </StaggeredContainer>
    </section>
  );
}
