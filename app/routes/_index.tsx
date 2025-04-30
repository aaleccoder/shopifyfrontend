import {type LoaderFunctionArgs} from '@shopify/remix-oxygen';
import {Await, useLoaderData, Link, type MetaFunction} from '@remix-run/react';
import {Suspense} from 'react';
import {Image, Money} from '@shopify/hydrogen';
import type {
  FeaturedCollectionFragment,
  RecommendedProductsQuery,
} from 'storefrontapi.generated';

export const meta: MetaFunction = () => {
  return [{title: 'Distribución Mayorista | Inicio'}];
};

export async function loader({context}: LoaderFunctionArgs) {
  const {storefront} = context;
  
  const [collections, recommendedProducts] = await Promise.all([
    storefront.query(FEATURED_COLLECTION_QUERY),
    storefront.query(RECOMMENDED_PRODUCTS_QUERY)
  ]);

  return {
    featuredCollection: collections.collections.nodes[0],
    recommendedProducts
  };
}

export default function Homepage() {
  const {featuredCollection, recommendedProducts} = useLoaderData<typeof loader>();
  
  return (
    <div className="home">
      <HeroSection />
      <BenefitsSection />
      <WholesaleInfo />
      <FeaturedCollections collection={featuredCollection} />
      <RecommendedProducts products={recommendedProducts} />
    </div>
  );
}

function HeroSection() {
  return (
    <div className="hero-section">
      <div className="hero-content">
        <h1>Soluciones mayoristas para tu negocio</h1>
        <p>
          Descubre nuestra amplia gama de productos a precios competitivos. 
          Pedidos mínimos bajos y envíos rápidos en toda España.
        </p>
        <div className="hero-cta-group">
          <Link to="/account/register" className="cta-button primary">
            Crear cuenta mayorista
          </Link>
          <Link to="/collections/all" className="cta-button secondary">
            Ver catálogo completo
          </Link>
        </div>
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
    <div className="benefits-section">
      {benefits.map((benefit) => (
        <div key={benefit.title} className="benefit-card">
          <h3>
            <span className="benefit-icon">{benefit.icon}</span>
            {benefit.title}
          </h3>
          <p>{benefit.description}</p>
        </div>
      ))}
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
    <section className="wholesale-info">
      <h2>¿Por qué elegirnos como tu proveedor?</h2>
      <p>
        Más de 1000 distribuidores confían en nosotros para sus negocios. 
        Únete a nuestra red de mayoristas y aprovecha todas las ventajas.
      </p>
      <div className="wholesale-features">
        {features.map((feature) => (
          <div key={feature.title} className="wholesale-feature">
            <div className="wholesale-feature-icon">
              {feature.icon}
            </div>
            <div className="wholesale-feature-content">
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </div>
          </div>
        ))}
      </div>
      <Link to="/pages/wholesale" className="cta-button primary">
        Más información
      </Link>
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
    {
      ...collection,
      description: "Productos más vendidos con mejor margen",
      minOrder: "500€",
    },
    {
      ...collection,
      description: "Novedades y tendencias del mercado",
      minOrder: "750€",
    },
    {
      ...collection,
      description: "Ofertas especiales para mayoristas",
      minOrder: "1000€",
    }
  ];

  return (
    <section className="featured-collection">
      <div className="section-header">
        <h2>Colecciones destacadas</h2>
        <p>Descubre nuestras líneas de productos más populares para mayoristas</p>
      </div>
      <div className="featured-collection-grid">
        {collections.map((col, index) => (
          <Link
            key={index}
            className="collection-card"
            to={`/collections/${col.handle}`}
          >
            {col.image && (
              <div className="collection-card-image">
                <Image data={col.image} sizes="(min-width: 768px) 33vw, 100vw" />
              </div>
            )}
            <div className="collection-card-content">
              <h3>{col.title}</h3>
              <p>{col.description}</p>
              <div className="collection-card-footer">
                <span className="collection-card-price">
                  Desde {col.minOrder}
                </span>
                <span className="collection-card-details">
                  Ver productos →
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

function RecommendedProducts({
  products,
}: {
  products: RecommendedProductsQuery;
}) {
  if (!products?.products?.nodes?.length) return null;

  return (
    <section className="recommended-products">
      <div className="section-header">
        <h2>Productos más vendidos</h2>
        <p>Los productos con mayor rotación y margen de beneficio</p>
      </div>
      <div className="recommended-products-grid">
        {products.products.nodes.map((product) => (
          <Link 
            key={product.id} 
            to={`/products/${product.handle}`}
            className="product-card"
          >
            {product.featuredImage && (
              <div className="product-card-image">
                <Image 
                  data={product.featuredImage}
                  sizes="(min-width: 768px) 25vw, 50vw"
                  loading="lazy"
                />
              </div>
            )}
            <div className="product-card-info">
              <h3>{product.title}</h3>
              <div className="product-card-meta">
                <div>
                  <Money 
                    data={product.priceRange.minVariantPrice}
                    className="product-card-price"
                  />
                  <div className="product-card-unit">Precio por unidad</div>
                </div>
                <span className="product-card-details">
                  Ver detalles →
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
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

const RECOMMENDED_PRODUCTS_QUERY = `#graphql
  query RecommendedProducts($country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
    products(first: 4, sortKey: UPDATED_AT, reverse: true) {
      nodes {
        id
        title
        handle
        priceRange {
          minVariantPrice {
            amount
            currencyCode
          }
        }
        featuredImage {
          id
          url
          altText
          width
          height
        }
      }
    }
  }
` as const;
