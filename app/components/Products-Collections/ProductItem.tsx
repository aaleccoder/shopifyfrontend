import { Link } from '@remix-run/react';
import { Image, Money, CartForm, useOptimisticCart } from '@shopify/hydrogen';
import type { ProductGridProduct } from './ProductGrid';
import type { CartApiQueryFragment } from 'storefrontapi.generated';
import { useVariantUrl } from '~/lib/variants';
import { useState, useEffect, useRef } from 'react';
import { ShoppingCart, Info, Plus, Minus } from 'lucide-react';
import { useCartModal } from '~/components/Cart/CartModal';

// Define a type for cart line items to help TypeScript understand the structure
type CartLineItem = {
  id: string;
  quantity: number;
  merchandise: {
    id: string;
    // Add other merchandise properties as needed
  };
  // Add other line properties as needed
};

// Constants
const MIN_QUANTITY = 1;
const MAX_QUANTITY = 50;
const ABSOLUTE_MAX = 200;

// Quantity Picker Component
function QuantityPicker({
  quantity,
  onChange,
  disabled = false,
  cartQuantity = 0,
}: {
  quantity: number;
  onChange: (newQuantity: number) => void;
  disabled?: boolean;
  cartQuantity?: number;
}) {
  const [inputValue, setInputValue] = useState(quantity.toString());
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setInputValue(quantity.toString());
  }, [quantity]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const numValue = parseInt(value, 10);
    
    // Only allow typing numbers up to 50 and show tooltip immediately
    if (!isNaN(numValue)) {
      if (numValue > MAX_QUANTITY) {
        setError(`Máximo ${MAX_QUANTITY} unidades permitidas`);
        setTimeout(() => setError(null), 2000);
        return; // Don't update the input value if it exceeds MAX_QUANTITY
      }
      setError(null);
    }
    
    setInputValue(value);
    
    if (!isNaN(numValue)) {
      if (numValue >= MIN_QUANTITY && numValue <= MAX_QUANTITY) {
        onChange(numValue);
      }
    }
  };

  const handleInputBlur = () => {
    const numValue = parseInt(inputValue, 10);
    if (isNaN(numValue) || numValue < MIN_QUANTITY) {
      onChange(MIN_QUANTITY);
      setInputValue(MIN_QUANTITY.toString());
      setError(null);
    } else if (numValue > MAX_QUANTITY) {
      onChange(MAX_QUANTITY);
      setInputValue(MAX_QUANTITY.toString());
      setError(null);
    } else {
      onChange(numValue);
      setInputValue(numValue.toString());
      setError(null);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      (e.target as HTMLInputElement).blur();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const newValue = Math.min(MAX_QUANTITY, quantity + 1);
      if (newValue === MAX_QUANTITY) {
        setError(`Máximo ${MAX_QUANTITY} unidades permitidas`);
        setTimeout(() => setError(null), 2000);
      }
      onChange(newValue);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      onChange(Math.max(MIN_QUANTITY, quantity - 1));
      setError(null);
    }
  };

  return (
    <div className="flex flex-col items-center gap-1">
      {cartQuantity > 0 && (
        <div className="text-xs text-[var(--color-navy)] font-medium bg-[var(--color-fog)] px-2 py-0.5 rounded-full">
          {cartQuantity} en carrito
        </div>
      )}
      <div className="relative flex flex-col items-center">
        {error && (
          <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 whitespace-nowrap bg-red-50 text-red-600 text-xs font-medium px-2 py-1 rounded-md border border-red-100 shadow-sm">
            {error}
          </div>
        )}
        <div className="flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => {
              onChange(Math.max(MIN_QUANTITY, quantity - 1));
              setError(null);
            }}
            disabled={disabled || quantity <= MIN_QUANTITY}
            className={`w-6 h-6 flex items-center justify-center rounded-full
              ${disabled 
                ? 'bg-gradient-to-b from-gray-400 to-gray-500 opacity-70 cursor-not-allowed' 
                : 'bg-gradient-to-b from-[var(--color-fog)] to-[var(--color-steel-hover)] hover:shadow-[0_2px_4px_rgba(0,0,0,0.1)] active:shadow-[inset_0_1px_3px_rgba(0,0,0,0.1)]'}
              transition-all duration-200`}
            aria-label="Decrease quantity"
          >
            <Minus className="w-3 h-3 text-[var(--color-text-dark)]" />
          </button>
          
          <input
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={2}
            value={inputValue}
            onChange={handleInputChange}
            onBlur={handleInputBlur}
            onKeyDown={handleKeyDown}
            className="w-16 h-8 text-center text-sm font-medium bg-white border border-gray-200 rounded shadow-inner focus:outline-none focus:ring-2 focus:ring-[var(--color-navy)] focus:ring-opacity-50 disabled:opacity-50 disabled:bg-gray-100"
            min={MIN_QUANTITY}
            max={MAX_QUANTITY}
            disabled={disabled}
            aria-label="Cantidad"
          />
          
          <button
            type="button"
            onClick={() => {
              const newValue = Math.min(MAX_QUANTITY, quantity + 1);
              if (newValue === MAX_QUANTITY) {
                setError(`Máximo ${MAX_QUANTITY} unidades permitidas`);
                setTimeout(() => setError(null), 2000);
              }
              onChange(newValue);
            }}
            disabled={disabled || quantity >= MAX_QUANTITY}
            className={`w-6 h-6 flex items-center justify-center rounded-full
              ${disabled 
                ? 'bg-gradient-to-b from-gray-400 to-gray-500 opacity-70 cursor-not-allowed' 
                : 'bg-gradient-to-b from-[var(--color-fog)] to-[var(--color-steel-hover)] hover:shadow-[0_2px_4px_rgba(0,0,0,0.1)] active:shadow-[inset_0_1px_3px_rgba(0,0,0,0.1)]'}
              transition-all duration-200`}
            aria-label="Increase quantity"
          >
            <Plus className="w-3 h-3 text-[var(--color-text-dark)]" />
          </button>
        </div>
      </div>
    </div>
  );
}

export function ProductItem({
  product,
  loading,
}: {
  product: ProductGridProduct;
  loading?: 'eager' | 'lazy';
}) {
  const [isHovered, setIsHovered] = useState(false);
  const [isTitleExpanded, setIsTitleExpanded] = useState(false);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const { openCart } = useCartModal();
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
    
  // Check if the product is already in the cart using the optimistic cart
  const optimisticCart = useOptimisticCart();
  
  // Find the cart line in a type-safe way with proper null checks
  let cartQuantity = 0;
  let cartLineId = '';
  
  if (optimisticCart?.lines?.nodes && firstVariantId) {
    const cartLine = (optimisticCart.lines.nodes as CartLineItem[]).find(
      (line) => line?.merchandise?.id === firstVariantId
    );
    if (cartLine) {
      cartQuantity = cartLine.quantity;
      cartLineId = cartLine.id;
    }
  }
  
  // Initialize quantity state with cart quantity or 1
  const [quantity, setQuantity] = useState(Math.max(1, cartQuantity));
  
  // Update quantity when cart changes
  useEffect(() => {
    if (cartQuantity > 0) {
      setQuantity(cartQuantity);
    } else {
      setQuantity(1); // Reset to 1 if item is removed from cart
    }
  }, [cartQuantity]);

  // Detect if title is overflowing
  useEffect(() => {
    if (titleRef.current) {
      const isOverflowing = titleRef.current.scrollHeight > titleRef.current.clientHeight;
      setIsTitleExpanded(false);
      titleRef.current.style.display = isOverflowing ? '-webkit-box' : 'block';
    }
  }, [product.title]);

  // Create form contents based on whether this item is in the cart
  const renderFormContents = (fetcher: any) => (
    <div className="flex flex-col gap-2 w-full items-center">
      <QuantityPicker
        quantity={quantity}
        onChange={setQuantity}
        disabled={!isAvailable || fetcher.state !== 'idle'}
        cartQuantity={cartQuantity}
      />
      <button
        className={`w-full sm:w-auto px-3 sm:px-4 py-2 sm:py-2.5 rounded-full text-center
          ${isAvailable 
            ? 'bg-gradient-to-b from-[var(--color-navy)] to-[var(--color-navy-hover)] text-white shadow-[0_2px_8px_rgba(20,54,86,0.25),inset_0_1px_0_rgba(255,255,255,0.2)] hover:shadow-[0_3px_10px_rgba(20,54,86,0.35),inset_0_1px_0_rgba(255,255,255,0.2)] active:shadow-[inset_0_2px_6px_rgba(0,0,0,0.2)] cursor-pointer active:scale-[0.98]' 
            : 'bg-gradient-to-b from-gray-400 to-gray-500 text-white opacity-70 cursor-not-allowed'}
          transition-all duration-200 border border-[rgba(0,0,0,0.05)]
          ${fetcher.state !== 'idle' ? 'opacity-80 cursor-wait' : ''}
        `}
        disabled={!isAvailable || fetcher.state !== 'idle'}
        aria-label={isAvailable ? 'Añadir al carrito' : 'Agotado'}
        onClick={(e) => {
          e.stopPropagation();
          if (fetcher.state === 'idle' && isAvailable) {
            fetcher.submit(e.currentTarget.closest('form'), {
              preventScrollReset: true,
            });
            // Reset quantity to 1 if this is a new addition (not an update)
            if (!cartQuantity) {
              setQuantity(1);
            }
            // Open cart immediately after submission
            openCart();
          }
        }}
        style={{
          transformStyle: 'preserve-3d',
          transform: 'translateZ(0)'
        }}
      >
        <span className="flex items-center justify-center text-xs sm:text-sm font-medium">
          <ShoppingCart className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-1.5" />
          {fetcher.state !== 'idle'
            ? 'Agregando...'
            : cartQuantity > 0
            ? 'Actualizar'
            : isAvailable
            ? 'Agregar'
            : 'Agotado'}
        </span>
      </button>
    </div>
  );

  // Conditionally render different CartForm components based on cart status
  const addToCartButton = firstVariantId ? (
    cartLineId ? (
      // Update form when product is in cart
      <CartForm
        route="/cart"
        action={CartForm.ACTIONS.LinesUpdate}
        inputs={{
          lines: [{
            id: cartLineId,
            quantity,
          }]
        }}
      >
        {renderFormContents}
      </CartForm>
    ) : (
      // Add form when product is not in cart
      <CartForm
        route="/cart"
        action={CartForm.ACTIONS.LinesAdd}
        inputs={{
          lines: [{
            merchandiseId: firstVariantId,
            quantity,
          }]
        }}
      >
        {renderFormContents}
      </CartForm>
    )
  ) : (
    <div className="flex flex-col gap-2 w-full items-center">
      <QuantityPicker quantity={1} onChange={() => {}} disabled={true} />
      <button
        className="w-full sm:w-auto px-3 sm:px-4 py-2 sm:py-2.5 rounded-full bg-gradient-to-b from-gray-400 to-gray-500 text-white opacity-70 shadow-sm border border-[rgba(0,0,0,0.05)] text-center"
        disabled
        aria-label="No disponible"
        onClick={(e) => e.stopPropagation()}
      >
        <span className="flex items-center justify-center text-xs sm:text-sm font-medium">
          <ShoppingCart className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-1.5" />
          No disponible
        </span>
      </button>
    </div>
  );

  // Details Button - with skeuomorphic styling
  const detailsButton = (
    <Link
      to={variantUrl}
      prefetch="intent"
      className="w-full sm:w-auto px-3 sm:px-4 py-2 sm:py-2.5 rounded-full bg-gradient-to-b from-[var(--color-fog)] to-[var(--color-steel-hover)] text-[var(--color-text-dark)] shadow-[0_2px_6px_rgba(0,0,0,0.06),inset_0_1px_0_rgba(255,255,255,0.8)] hover:shadow-[0_3px_10px_rgba(0,0,0,0.1),inset_0_1px_0_rgba(255,255,255,0.8)] active:shadow-[inset_0_2px_6px_rgba(0,0,0,0.1)] active:scale-[0.98] transition-all duration-200 border border-[rgba(0,0,0,0.05)] text-center"
      onClick={(e) => e.stopPropagation()}
      style={{
        transformStyle: 'preserve-3d',
        transform: 'translateZ(0)'
      }}
    >
      <span className="flex items-center justify-center text-xs sm:text-sm font-medium">
        <Info className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-1.5" />
        Ver detalles
      </span>
    </Link>
  );

  // Quick actions - only for mobile

  return (
    <div
      className="group relative flex flex-col overflow-hidden transition-transform duration-200 ease-out hover:translate-y-[-4px]"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        transformStyle: 'preserve-3d',
      }}
    >
      {/* Main card with skeuomorphic styling */}
      <div className="flex flex-col h-[360px] rounded-xl bg-gradient-to-b from-white to-[#f9fafb] border border-[#e2e8f0] shadow-[0_4px_20px_rgba(0,0,0,0.05),inset_0_1px_0_rgba(255,255,255,0.9)] overflow-hidden">
        {/* Image Section with subtle inner shadow for depth */}
        <div className="relative aspect-square w-full overflow-hidden bg-gradient-to-br from-[#f8fafc] to-[#f1f5f9] p-2 sm:p-4">
          <div className="absolute inset-0 shadow-[inset_0_0_8px_rgba(0,0,0,0.03)] rounded-t-xl pointer-events-none"></div>
          <Link prefetch="intent" to={variantUrl} className="block w-full h-full relative">
            {image ? (
              <Image
                alt={image.altText || product.title}
                data={image}
                loading={loading}
                sizes="(min-width: 1024px) 20vw, (min-width: 768px) 25vw, 50vw"
                className="h-full w-full object-contain object-center transition-transform duration-500 ease-in-out group-hover:scale-105"
              />
            ) : (
              <div className="h-full w-full bg-[#f8fafc] flex items-center justify-center text-gray-400">
                <svg className="w-1/3 h-1/3" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4V5h12v10zm-9-4a1 1 0 100 2 1 1 0 000-2zm5-4a1 1 0 11-2 0 1 1 0 012 0z" clipRule="evenodd" />
                </svg>
              </div>
            )}
            
            {/* Cart indicator badge */}
            {cartQuantity > 0 && (
              <div className="absolute bottom-2 sm:bottom-3 right-2 sm:right-3 z-[1]">
                <div className="bg-gradient-to-b from-[var(--color-navy)] to-[var(--color-navy-hover)] text-white text-[10px] sm:text-xs font-medium px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full shadow-[0_2px_6px_rgba(20,54,86,0.25),inset_0_1px_0_rgba(255,255,255,0.2)] flex items-center gap-1">
                  <ShoppingCart className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                  <span>{cartQuantity} en carrito</span>
                </div>
              </div>
            )}
          </Link>
          
         
          
          {/* Badges with modern depth */}
          <div className="absolute top-2 sm:top-3 left-2 sm:left-3 flex pointer-events-none z-[1]">
            {hasDiscount && (
              <span className="bg-gradient-to-b from-red-500 to-red-600 text-white text-[10px] sm:text-xs font-semibold px-2 sm:px-3 py-0.5 sm:py-1 rounded-full shadow-[0_2px_4px_rgba(220,38,38,0.3)]">
                Oferta
              </span>
            )}
          </div>
          
          {/* Out of stock badge */}
          {!isAvailable && (
            <div className="absolute inset-0 bg-black/10 flex items-center justify-center backdrop-blur-[1px] z-[1]">
              <span className="bg-gradient-to-b from-gray-600 to-gray-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg shadow-lg">
                Agotado
              </span>
            </div>
          )}
        </div>

        {/* Content Section with subtle embossing effect */}
        <div className="flex flex-1 flex-col p-3 sm:p-4 h-full">
          {/* Title section */}
          <div className="mb-auto">
            <h3 
              ref={titleRef}
              className={`text-xs sm:text-sm font-medium text-[var(--color-text-dark)] ${
                isTitleExpanded ? '' : 'line-clamp-2'
              }`}
            >
              <Link prefetch="intent" to={variantUrl} className="hover:underline">
                {product.title}
              </Link>
            </h3>
            {titleRef.current && titleRef.current.scrollHeight > titleRef.current.clientHeight && !isTitleExpanded && (
              <button
                onClick={(e) => {
                  e.preventDefault();
                  setIsTitleExpanded(true);
                }}
                className="text-[10px] sm:text-xs text-[var(--color-navy)] hover:text-[var(--color-navy-dark)] mt-1"
              >
                Ver más
              </button>
            )}
          </div>

          {/* Price and buttons section - always at bottom */}
          <div className="mt-auto space-y-3">
            {/* Price with subtle emboss effect */}
            <div className="flex items-baseline space-x-2">
              <Money
                data={price}
                className="text-sm sm:text-base font-semibold text-[var(--color-text-dark)]"
              />
              {hasDiscount && compareAtPrice && (
                <Money
                  data={compareAtPrice}
                  className="text-[10px] sm:text-xs text-[var(--color-text-medium)] line-through"
                />
              )}
            </div>
            
            {/* Mobile Button Container - Only AddToCart, full width */}
            <div className="flex sm:hidden">
              {addToCartButton}
            </div>
          </div>
        </div>

        {/* Hover Overlay Card with subtle translucent effect - Desktop only */}
        <div
          className={`absolute inset-0 bg-gradient-to-b from-white/90 to-white/95 backdrop-blur-[2px] flex-col items-center justify-end gap-3 p-4 sm:p-6 pb-6
                     opacity-0 group-hover:opacity-100 transition-opacity duration-300 ease-in-out z-10
                     pointer-events-none group-hover:pointer-events-auto
                     hidden sm:flex`}
        >
          {addToCartButton}
          {detailsButton}
        </div>
      </div>
    </div>
  );
}
