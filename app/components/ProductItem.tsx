import { Link } from '@remix-run/react';
import { Image, Money, CartForm } from '@shopify/hydrogen';
import type { CollectionItemFragment } from 'storefrontapi.generated'; // Assuming this fragment is correct based on collections.all.tsx
import { useVariantUrl } from '~/lib/variants';
import { useState } from 'react';
import { ShoppingCart, Info } from 'lucide-react';

// Updated Product type assumption: It MUST include at least the first variant's ID and availableForSale
// This needs to be ensured by the GraphQL query fetching this data.
type Product = CollectionItemFragment & {
  variants: {
    nodes: Array<{
      id: string;
      availableForSale: boolean;
    }>;
  };
};

export function ProductItem({
  product,
  loading,
}: {
  product: Product;
  loading?: 'eager' | 'lazy';
}) {
  const [isHovered, setIsHovered] = useState(false); // Keep hover state if needed for other effects, though overlay uses group-hover
  const variantUrl = useVariantUrl(product.handle); // Assuming handle is always present

  // Use featuredImage first, fallback logic might be needed if it's often null
  const image = product.featuredImage;

  // Get first variant for price and add-to-cart functionality
  // Ensure the fragment fetching 'product' includes variants(first: 1) { nodes { id availableForSale } }
  const firstVariant = product.variants?.nodes?.[0];
  const firstVariantId = firstVariant?.id;
  const isAvailable = firstVariant?.availableForSale ?? false; // Default to false if variant or availability is missing

  const price = product.priceRange.minVariantPrice;
  const compareAtPrice = product.priceRange.maxVariantPrice; // Assuming max is compareAt if different from min

  const hasDiscount =
    compareAtPrice &&
    parseFloat(compareAtPrice.amount) > parseFloat(price.amount);

  // Add to Cart Button
  const addToCartButton = firstVariantId ? (
    <CartForm
      route="/cart"
      inputs={{
        lines: [
          {
            merchandiseId: firstVariantId,
            quantity: 1,
          },
        ],
      }}
      action={CartForm.ACTIONS.LinesAdd}
      // Removed className="w-full" from CartForm as it's not a valid prop
    >
      {(fetcher) => (
        <button
          // Adjusted button styles: full width for mobile, auto for desktop hover
          className={`w-full sm:w-auto bg-black text-white py-2 px-5 rounded-full shadow-md transition-colors duration-200
            ${!isAvailable ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-800'}
            ${fetcher.state !== 'idle' ? 'opacity-70 cursor-wait' : ''}
          `}
          disabled={!isAvailable || fetcher.state !== 'idle'}
          aria-label={isAvailable ? 'Añadir al carrito' : 'Agotado'}
          onClick={(e) => e.stopPropagation()} // Prevent link navigation on button click
        >
          <span className="flex items-center justify-center text-sm font-medium cursor-pointer">
            <ShoppingCart className="w-4 h-4 mr-1.5" />
            {fetcher.state !== 'idle'
              ? 'Agregando...'
              : isAvailable
              ? 'Agregar'
              : 'Agotado'}
          </span>
        </button>
      )}
    </CartForm>
  ) : (
    <button
      // Adjusted button styles: full width for mobile, auto for desktop hover
      className="w-full sm:w-auto bg-gray-400 text-white py-2 px-5 rounded-full shadow-md opacity-50 cursor-not-allowed"
      disabled
      aria-label="No disponible"
      onClick={(e) => e.stopPropagation()}
    >
      <span className="flex items-center justify-center text-sm font-medium">
        <ShoppingCart className="w-4 h-4 mr-1.5" />
        No disponible
      </span>
    </button>
  );

  // Re-add detailsButton constant
  const detailsButton = (
    <Link
      to={variantUrl}
      prefetch="intent"
      // Adjusted button styles: auto width for desktop hover
      className="w-full sm:w-auto bg-gray-200 text-gray-800 py-2 px-5 rounded-full shadow-md transition-colors duration-200 hover:bg-gray-300"
      onClick={(e) => e.stopPropagation()}
    >
      <span className="flex items-center justify-center text-sm font-medium">
        <Info className="w-4 h-4 mr-1.5" />
        Ver detalles
      </span>
    </Link>
  );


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

      {/* Hover Overlay Card - Hidden below sm breakpoint, includes both buttons */}
      <div
        className={`absolute inset-0 bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center gap-2
                   opacity-0 group-hover:opacity-100 transition-opacity duration-300 ease-in-out z-10 p-4
                   pointer-events-none group-hover:pointer-events-auto
                   hidden sm:flex`} // Keep hidden sm:flex
      >
        {/* Both buttons are here for desktop hover */}
        {addToCartButton}
        {detailsButton}
      </div>
    </div>
  );
}
