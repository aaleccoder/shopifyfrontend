import {Link} from '@remix-run/react';
import {Image, Money} from '@shopify/hydrogen';
import type {
  ProductItemFragment,
  CollectionItemFragment,
  RecommendedProductFragment,
} from 'storefrontapi.generated';
import {useVariantUrl} from '~/lib/variants';
import {CartForm} from '@shopify/hydrogen';
import { useState } from 'react';

type CurrencyCode = 'USD' | 'EUR' | 'GBP';

type Product = CollectionItemFragment & {
  variants?: {
    nodes: Array<{
      id: string;
      availableForSale: boolean;
      price: {
        amount: string;
        currencyCode: CurrencyCode;
      };
      compareAtPrice?: {
        amount: string;
        currencyCode: CurrencyCode;
      } | null;
    }>;
  };
  collections: {
    nodes: Array<{
      id: string;
      title: string;
      handle: string;
    }>;
  };
  availableForSale?: boolean;
  vendor?: string;
  description?: string;
};

export function ProductItem({
  product,
  loading,
  viewMode = 'grid',
}: {
  product: Product;
  loading?: 'eager' | 'lazy';
  viewMode?: 'grid' | 'list';
}) {
  const variantUrl = useVariantUrl(product.handle);
  const image = product.featuredImage;
  const firstVariant = product.variants?.nodes[0];
  const isAvailable = product.availableForSale ?? true;
  const collections = product.collections?.nodes || [];
  const [isHovered, setIsHovered] = useState(false);
  
  const hasDiscount = firstVariant?.compareAtPrice && 
    parseFloat(firstVariant.compareAtPrice.amount) > parseFloat(firstVariant.price.amount);

  const addToCartButton = firstVariant && (
    <CartForm
      route="/cart"
      inputs={{
        lines: [
          {
            merchandiseId: firstVariant.id,
            quantity: 1,
          },
        ],
      }}
      action={CartForm.ACTIONS.LinesAdd}
    >
      <button
        className="product-add-button"
        disabled={!isAvailable}
        aria-label={isAvailable ? 'Añadir al carrito' : 'Agotado'}
      >
        {isAvailable ? (
          <>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M3 6H21L19 16H5L3 6Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M8 20C8.55228 20 9 19.5523 9 19C9 18.4477 8.55228 18 8 18C7.44772 18 7 18.4477 7 19C7 19.5523 7.44772 20 8 20Z" stroke="currentColor" strokeWidth="2"/>
              <path d="M16 20C16.5523 20 17 19.5523 17 19C17 18.4477 16.5523 18 16 18C15.4477 18 15 18.4477 15 19C15 19.5523 15.4477 20 16 20Z" stroke="currentColor" strokeWidth="2"/>
              <path d="M12 10V14M10 12H14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
            <span className="sr-only">Añadir al carrito</span>
          </>
        ) : (
          <>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2C6.47 2 2 6.47 2 12C2 17.53 6.47 22 12 22C17.53 22 22 17.53 22 12C22 6.47 17.53 2 12 2ZM12 20C7.59 20 4 16.41 4 12C4 7.59 7.59 4 12 4C16.41 4 20 7.59 20 12C20 16.41 16.41 20 12 20ZM16.59 7.58L10 14.17L7.41 11.59L6 13L10 17L18 9L16.59 7.58Z" fill="currentColor"/>
            </svg>
            <span className="sr-only">Agotado</span>
          </>
        )}
      </button>
    </CartForm>
  );

  if (viewMode === 'list') {
    return (
      <div className="product-item-list">
        <div className="product-item-image-container">
          <Link 
            className="product-image-link"
            to={variantUrl}
            prefetch="intent"
          >
            {image && (
              <Image
                alt={image.altText || product.title}
                aspectRatio="1/1"
                data={image}
                loading={loading}
                sizes="(min-width: 768px) 240px, 120px"
                className="product-image"
              />
            )}
            {hasDiscount && (
              <span className="product-discount-badge">Oferta</span>
            )}
            {!isAvailable && (
              <div className="product-sold-out-badge">Agotado</div>
            )}
          </Link>
        </div>
        
        <div className="product-item-content">
          <div className="product-info">
            {product.vendor && (
              <div className="product-vendor">{product.vendor}</div>
            )}
            
            <Link 
              to={variantUrl}
              prefetch="intent"
              className="product-title-link"
            >
              <h3 className="product-title">{product.title}</h3>
            </Link>
            
            <div className="product-price-container">
              <div className="product-price">
                <Money data={product.priceRange.minVariantPrice} />
              </div>
              {hasDiscount && firstVariant?.compareAtPrice && (
                <div className="product-compare-price">
                  <Money data={firstVariant.compareAtPrice as any} />
                </div>
              )}
            </div>
            
            {collections.length > 0 && (
              <div className="product-tags">
                {collections.map((collection) => (
                  <span key={collection.id} className="product-tag">
                    {collection.title}
                  </span>
                ))}
              </div>
            )}
            
            {product.description && (
              <div className="product-description">
                <p>{product.description.substring(0, 120)}...</p>
              </div>
            )}
          </div>
          
          <div className="product-actions">
            <Link
              to={variantUrl}
              prefetch="intent"
              className="view-details-button"
            >
              Ver detalles
            </Link>
            {addToCartButton}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="product-card"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="product-card-inner">
        <Link
          className="product-card-link"
          prefetch="intent"
          to={variantUrl}
        >
          <div className="product-card-image-container">
            {image && (
              <Image
                alt={image.altText || product.title}
                aspectRatio="1/1"
                data={image}
                loading={loading}
                sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
                className="product-card-image !object-contain"
              />
            )}
            {hasDiscount && (
              <span className="product-discount-badge">Oferta</span>
            )}
            {!isAvailable && (
              <div className="product-sold-out-badge">Agotado</div>
            )}
          </div>
          
          <div className="product-card-content">
            {product.vendor && (
              <div className="product-vendor">{product.vendor}</div>
            )}
            
            <h3 className="product-title">{product.title}</h3>
            
            <div className="product-price-container">
              <div className="product-price">
                <Money data={product.priceRange.minVariantPrice} />
              </div>
              {hasDiscount && firstVariant?.compareAtPrice && (
                <div className="product-compare-price">
                  <Money data={firstVariant.compareAtPrice as any} />
                </div>
              )}
            </div>
          </div>
        </Link>
        
        <div className={`product-card-actions ${isHovered ? 'visible' : ''}`}>
          {addToCartButton}
        </div>
      </div>
    </div>
  );
}
