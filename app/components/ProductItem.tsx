import { Link } from '@remix-run/react';
import { Image, Money, CartForm } from '@shopify/hydrogen';
import type { CollectionItemFragment } from 'storefrontapi.generated';
import { useVariantUrl } from '~/lib/variants';
import { useState } from 'react';
import { ShoppingCart, Info } from 'lucide-react';

// Type definition remains the same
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
  // State and variable definitions remain the same
  const [isHovered, setIsHovered] = useState(false);
  const variantUrl = useVariantUrl(product.handle);
  const image = product.featuredImage;
  const firstVariant = product.variants?.nodes?.[0];
  const firstVariantId = firstVariant?.id;
  const isAvailable = firstVariant?.availableForSale ?? false;
  const price = product.priceRange.minVariantPrice;
  const compareAtPrice = product.priceRange.maxVariantPrice;
  const hasDiscount =
    compareAtPrice &&
    parseFloat(compareAtPrice.amount) > parseFloat(price.amount);

  // Add to Cart Button - with responsive width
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
    >
      {(fetcher) => (
        <button
          className={`w-full sm:w-auto bg-black text-white py-2 px-5 rounded-full shadow-md transition-colors duration-200
            ${!isAvailable ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-800'}
            ${fetcher.state !== 'idle' ? 'opacity-70 cursor-wait' : ''}
          `}
          disabled={!isAvailable || fetcher.state !== 'idle'}
          aria-label={isAvailable ? 'Añadir al carrito' : 'Agotado'}
          onClick={(e) => e.stopPropagation()}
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
      className="w-full sm:w-auto bg-gray-400 text-white py-2 px-5 rounded-full shadow-md opacity-50 cursor-not-allowed"
      disabled
      aria-label="No disponible"
      onClick={(e) => e.stopPropagation()}
    >
      <span className="flex items-center justify-center text-sm font-medium cursor-pointer">
        <ShoppingCart className="w-4 h-4 mr-1.5 cursor-not-allowed" />
        No disponible
      </span>
    </button>
  );

  // Details Button - with responsive width (used only on desktop hover)
  const detailsButton = (
    <Link
      to={variantUrl}
      prefetch="intent"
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
      className="group relative flex flex-col border border-gray-200 rounded-lg bg-white overflow-hidden"
    >
      {/* Image Section - Link wraps the image, uses object-contain */}
      <div className="relative aspect-square overflow-hidden">
        <Link prefetch="intent" to={variantUrl} className="block w-full h-full">
          {image ? (
            <Image
              alt={image.altText || product.title}
              data={image}
              loading={loading}
              sizes="(min-width: 1024px) 20vw, (min-width: 768px) 25vw, 50vw"
              // Use object-contain to show full image
              className="h-full w-full object-contain object-center transition-transform duration-500 ease-in-out group-hover:scale-105"
            />
          ) : (
            // Placeholder SVG remains the same
            <div className="h-full w-full bg-gray-100 flex items-center justify-center text-gray-400">
              <svg className="w-1/3 h-1/3" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4V5h12v10zm-9-4a1 1 0 100 2 1 1 0 000-2zm5-4a1 1 0 11-2 0 1 1 0 012 0z" clipRule="evenodd" />
              </svg>
            </div>
          )}
        </Link>
        {/* Badges remain the same */}
        <div className="absolute top-2 left-2 right-2 flex justify-between pointer-events-none z-[1]">
          {hasDiscount && (
            <span className="bg-red-600 text-white text-xs font-semibold px-2 py-1 rounded">
              Oferta
            </span>
          )}
          {!isAvailable && (
            <span className="bg-gray-700 text-white text-xs font-semibold px-2 py-1 rounded ml-auto">
              Agotado
            </span>
          )}
        </div>
      </div>

      {/* Content Section */}
      <div className="flex flex-1 flex-col p-3 space-y-2">
        {/* Title and Price remain the same */}
        <h3 className="text-sm font-medium text-gray-800 flex-grow">
          <Link prefetch="intent" to={variantUrl} className="hover:underline">
            {product.title}
          </Link>
        </h3>
        <div className="flex items-baseline space-x-2">
          <Money
            data={price}
            className="text-sm font-semibold text-gray-900"
          />
          {hasDiscount && compareAtPrice && (
            <Money
              data={compareAtPrice}
              className="text-xs text-gray-500 line-through"
            />
          )}
        </div>
        {/* Mobile Button Container - Only AddToCart, full width, hidden on sm+ */}
        <div className="flex sm:hidden pt-1">
          {addToCartButton}
        </div>
      </div>

      {/* Hover Overlay Card - Hidden below sm, includes both buttons */}
      <div
        className={`absolute inset-0 bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center gap-2
                   opacity-0 group-hover:opacity-100 transition-opacity duration-300 ease-in-out z-10 p-4
                   pointer-events-none group-hover:pointer-events-auto
                   hidden sm:flex`} // Hidden on mobile, flex on sm+
      >
        {addToCartButton}
        {detailsButton}
      </div>
    </div>
  );
}
