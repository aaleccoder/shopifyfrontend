import {Link} from '@remix-run/react';
import {Image, Money} from '@shopify/hydrogen';
import type {
  ProductItemFragment,
  CollectionItemFragment,
  RecommendedProductFragment,
} from 'storefrontapi.generated';
import {useVariantUrl} from '~/lib/variants';
import {CartForm} from '@shopify/hydrogen';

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
  availableForSale?: boolean;
  collections?: {
    nodes: Array<{
      id: string;
      title: string;
      handle: string;
    }>;
  };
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
        className={viewMode === 'grid' ? 'product-item-add-button' : 'product-item-details-button'}
        disabled={!isAvailable}
      >
        {isAvailable ? 'Añadir al carrito' : 'Agotado'}
      </button>
    </CartForm>
  );

  if (viewMode === 'list') {
    return (
      <div className="product-item-list">
        <div className="product-item-image">
          {image && (
            <Image
              alt={image.altText || product.title}
              aspectRatio="1/1"
              data={image}
              loading={loading}
              sizes="200px"
            />
          )}
        </div>
        <div className="product-item-details">
          <div className="product-item-info">
            <h3 className="product-item-title">{product.title}</h3>
            {product.vendor && (
              <div className="product-item-vendor">{product.vendor}</div>
            )}
            {collections.length > 0 && (
              <div className="product-item-collections">
                {collections.map((collection) => (
                  <span key={collection.id} className="product-item-collection">
                    {collection.title}
                  </span>
                ))}
              </div>
            )}
            <div className="product-item-description">
              {product.description && (
                <p>{product.description.substring(0, 150)}...</p>
              )}
            </div>
          </div>
          
          <div className="product-item-actions">
            <div className="product-item-price">
              <Money data={product.priceRange.minVariantPrice} />
              {firstVariant?.compareAtPrice && (
                <s className="product-item-compare-price">
                  <Money data={firstVariant.compareAtPrice as { amount: string; currencyCode: any }} />
                </s>
              )}
              <div className="product-item-unit">Precio por unidad</div>
            </div>
            
            <div className="product-item-status">
              {isAvailable ? (
                <span className="product-item-available">En stock</span>
              ) : (
                <span className="product-item-unavailable">Agotado</span>
              )}
            </div>

            <div className="product-item-buttons">
              <Link
                to={variantUrl}
                prefetch="intent"
                className="product-item-details-button"
              >
                Ver detalles
              </Link>
              {addToCartButton}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="product-item-grid">
      <Link
        className="product-item-link"
        prefetch="intent"
        to={variantUrl}
      >
        {image && (
          <div className="product-item-image">
            <Image
              alt={image.altText || product.title}
              aspectRatio="1/1"
              data={image}
              loading={loading}
              sizes="(min-width: 45em) 300px, 100vw"
            />
            {!isAvailable && (
              <div className="product-item-sold-out">Agotado</div>
            )}
          </div>
        )}
        <div className="product-item-info">
          <h3 className="product-item-title">{product.title}</h3>
          <div className="product-item-price">
            <Money data={product.priceRange.minVariantPrice} />
            {firstVariant?.compareAtPrice && (
              <s className="product-item-compare-price">
                <Money data={firstVariant.compareAtPrice} />
              </s>
            )}
          </div>
        </div>
      </Link>
      {addToCartButton}
    </div>
  );
}
