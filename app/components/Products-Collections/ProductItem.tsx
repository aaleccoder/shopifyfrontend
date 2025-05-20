import { Link, useNavigate, useLocation } from '@remix-run/react';
import { Image, Money, CartForm, useOptimisticCart } from '@shopify/hydrogen';
import type { ProductGridProduct } from './ProductGrid';
import type { CartApiQueryFragment } from 'storefrontapi.generated';
import { useVariantUrl } from '~/lib/variants';
import { useState, useEffect, useRef } from 'react';
import { ShoppingCart, Info, Plus, Minus } from 'lucide-react';
import { useCartModal } from '~/components/Cart/CartModal';
import { ProductPrice } from './ProductPrice';
import { useToast } from '~/lib/toast';

import { useTranslation } from 'react-i18next';

type CartLineItem = {
  id: string;
  quantity: number;
  merchandise: {
    id: string;
  };
};

// Constants
const MAX_QUANTITY = 50;
const ABSOLUTE_MAX = 200;

// Quantity Picker Component
function QuantityPicker({
  product,
  quantity,
  onChange,
  disabled = false, // This is the main disabled control for the whole picker
  cartQuantity = 0,
}: {
  product: ProductGridProduct;
  quantity: number;
  onChange: (newQuantity: number) => void;
  disabled?: boolean;
  cartQuantity?: number;
}) {

  const [inputValue, setInputValue] = useState(quantity.toString());
  const [error, setError] = useState<string | null>(null);
  const [minQuantityTooltip, setMinQuantityTooltip] = useState<string | null>(null);

  // Import useTranslation and get t
  const { t } = useTranslation();

  const MIN_QUANTITY = product.metafields?.[0]?.value ? parseInt(product.metafields[0].value) : 1;

  useEffect(() => {
    if (quantity < MIN_QUANTITY) {
      onChange(MIN_QUANTITY);
    }
    setInputValue(quantity.toString());
  }, [quantity, MIN_QUANTITY, onChange]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const numValue = parseInt(value, 10);
    
    // Validate input against min and max quantities
    if (!isNaN(numValue)) {        if (numValue > MAX_QUANTITY) {
          setError(t('collections.product.maxQuantity', { max: MAX_QUANTITY }));
          setTimeout(() => setError(null), 2000);
          return;
        } else if (numValue < MIN_QUANTITY) {
          setError(t(MIN_QUANTITY > 1 ? 'collections.product.minQuantityPlural' : 'collections.product.minQuantity', { min: MIN_QUANTITY }));
          setTimeout(() => setError(null), 2000);
          return;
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
      if (newValue === MAX_QUANTITY && quantity !== MAX_QUANTITY) { // Show error only when hitting max
        setError(`Máximo ${MAX_QUANTITY} unidades permitidas`);
        setTimeout(() => setError(null), 2000);
      } else if (newValue < MAX_QUANTITY) {
        setError(null); // Clear error if not at max
      }
      onChange(newValue);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      const newValue = Math.max(MIN_QUANTITY, quantity - 1);
      if (newValue === MIN_QUANTITY && quantity === MIN_QUANTITY) { // Check if already at min
        setMinQuantityTooltip(`Mínimo ${MIN_QUANTITY} unidade${MIN_QUANTITY > 1 ? 's' : ''} requerida${MIN_QUANTITY > 1 ? 's' : ''}`);
        setTimeout(() => setMinQuantityTooltip(null), 2000);
      }
      onChange(newValue);
    }
  };

  // Determine disabled states for buttons
  const isDecreaseDisabled = disabled || quantity <= MIN_QUANTITY;
  const isIncreaseDisabled = disabled || quantity >= MAX_QUANTITY;

  return (
    <div className="flex flex-col items-center gap-1">
      {cartQuantity > 0 && (
        <div className="text-xs text-[var(--color-navy)] font-medium bg-[var(--color-fog)] px-2 py-0.5 rounded-full shadow-[0_1px_2px_rgba(20,54,86,0.10),inset_0_1px_0_rgba(255,255,255,0.7)]">
          {cartQuantity} en carrito
        </div>
      )}
      <div className="relative flex flex-col items-center">
        {error && (
          <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 whitespace-nowrap bg-red-50 text-red-600 text-xs font-medium px-2 py-1 rounded-md border border-red-100 shadow-[0_2px_8px_rgba(220,38,38,0.10),inset_0_1px_0_rgba(255,255,255,0.7)]">
            {error}
          </div>
        )}
        <div className="flex items-center justify-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => {
              const currentQuantity = quantity;
              const newQuantity = Math.max(MIN_QUANTITY, currentQuantity - 1);
              onChange(newQuantity);
              setError(null);
              // Tooltip logic: Show if trying to go below min, even if button is disabled.
              // This onClick might not fire if button is disabled.
              // The tooltip for arrow keys is handled in handleKeyDown.
              if (currentQuantity === MIN_QUANTITY && newQuantity === MIN_QUANTITY) {
                setMinQuantityTooltip(`Mínimo ${MIN_QUANTITY} unidade${MIN_QUANTITY > 1 ? 's' : ''} requerida${MIN_QUANTITY > 1 ? 's' : ''}`);
                setTimeout(() => setMinQuantityTooltip(null), 2000);
              }
            }}
            disabled={isDecreaseDisabled}
            className={`w-6 h-6 sm:w-6 sm:h-6 flex items-center justify-center rounded-full touch-manipulation
              ${isDecreaseDisabled
                ? 'bg-gradient-to-b from-gray-400 to-gray-500 opacity-70 cursor-not-allowed' 
                : 'bg-gradient-to-b from-[var(--color-golden)] to-[var(--color-golden-hover)] shadow-[0_2px_4px_rgba(244,176,0,0.15),0_1.5px_0_0_rgba(255,255,255,0.7)] hover:shadow-[0_4px_8px_rgba(244,176,0,0.25),0_1.5px_0_0_rgba(255,255,255,0.7)] active:shadow-[inset_0_2px_6px_rgba(0,0,0,0.18)]'}
              transition-all duration-200`}
            aria-label="Decrease quantity"
          >
            <Minus className="w-3 h-3 text-[var(--color-text-dark)]" />
          </button>
          {minQuantityTooltip && (
            <div className="absolute -bottom-7 left-0 transform -translate-x-1/4 whitespace-nowrap bg-blue-50 text-blue-600 text-xs font-medium px-2 py-1 rounded-md border border-blue-100 shadow-[0_2px_8px_rgba(59,130,246,0.10),inset_0_1px_0_rgba(255,255,255,0.7)] z-10">
              {minQuantityTooltip}
            </div>
          )}
          
          <input
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={2}
            value={inputValue}
            onChange={handleInputChange}
            onBlur={handleInputBlur}
            onKeyDown={handleKeyDown}
            className="w-14 sm:w-12 h-8 sm:h-7 text-center text-base sm:text-sm font-medium bg-white border border-gray-200 rounded shadow-[inset_0_2px_8px_rgba(20,54,86,0.10),inset_0_1px_0_rgba(255,255,255,0.7)] focus:outline-none focus:ring-2 focus:ring-[var(--color-golden)] focus:ring-opacity-50 disabled:opacity-50 disabled:bg-gray-100"
            min={MIN_QUANTITY}
            max={MAX_QUANTITY}
            disabled={disabled}
            aria-label="Cantidad"
          />
          
          <button
            type="button"
            onClick={() => {
              const newValue = Math.min(MAX_QUANTITY, quantity + 1);
              if (newValue === MAX_QUANTITY && quantity !== MAX_QUANTITY) { // Show error only when hitting max
                setError(`Máximo ${MAX_QUANTITY} unidades permitidas`);
                setTimeout(() => setError(null), 2000);
              } else if (newValue < MAX_QUANTITY) {
                setError(null); // Clear error if not at max
              }
              onChange(newValue);
            }}
            disabled={isIncreaseDisabled}
            className={`w-6 h-6 flex items-center justify-center rounded-full
              ${isIncreaseDisabled
                ? 'bg-gradient-to-b from-gray-400 to-gray-500 opacity-70 cursor-not-allowed' 
                : 'bg-gradient-to-b from-[var(--color-golden)] to-[var(--color-golden-hover)] shadow-[0_2px_4px_rgba(244,176,0,0.15),0_1.5px_0_0_rgba(255,255,255,0.7)] hover:shadow-[0_4px_8px_rgba(244,176,0,0.25),0_1.5px_0_0_rgba(255,255,255,0.7)] active:shadow-[inset_0_2px_6px_rgba(0,0,0,0.18)]'}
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
  const navigate = useNavigate();
  const location = useLocation();
  const [isHovered, setIsHovered] = useState(false);
  const [isTitleExpanded, setIsTitleExpanded] = useState(false);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const { openCart } = useCartModal();
  const variantUrl = useVariantUrl(product.handle);
  const image = product.featuredImage;
  const { addToast } = useToast();
  const { t } = useTranslation();
  
  // --- Use the first variant for price and discount calculation --- 
  const firstVariant = product.variants?.nodes?.[0];
  const firstVariantId = firstVariant?.id;
  const isAvailable = firstVariant?.availableForSale ?? false;
  const price = firstVariant?.price; // Use first variant's price
  const compareAtPrice = firstVariant?.compareAtPrice; // Use first variant's compareAtPrice
  // --- End of change ---

  const hasDiscount =
    compareAtPrice &&
    price && // Ensure price is defined
    parseFloat(compareAtPrice.amount) > parseFloat(price.amount);

  let discountPercentage: number | null = null;
  if (hasDiscount && price && compareAtPrice) { // Ensure price is defined here too
    const priceAmount = parseFloat(price.amount);
    const compareAtAmount = parseFloat(compareAtPrice.amount);
    if (compareAtAmount > 0) {
      discountPercentage = Math.round(
        ((compareAtAmount - priceAmount) / compareAtAmount) * 100,
      );
    }
  }
    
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
  
  // Get minimum quantity from product metafield or default to 1
  const minQuantity = product.metafields?.[0]?.value ? parseInt(product.metafields[0].value) : 1;
  
  // Initialize quantity state with cart quantity or minimum quantity
  const [quantity, setQuantity] = useState(Math.max(minQuantity, cartQuantity));
  
  // Update quantity when cart changes
  useEffect(() => {
    if (cartQuantity > 0) {
      setQuantity(cartQuantity);
    } else {
      setQuantity(minQuantity); // Reset to minimum quantity if item is removed from cart
    }
  }, [cartQuantity, minQuantity]);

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
    <div className="flex flex-row items-center justify-center gap-2 sm:gap-3 w-full" role="group" aria-label={t('collections.product.quantitySelector')}>
      <QuantityPicker
        product={product}
        quantity={quantity}
        onChange={setQuantity}
        disabled={!isAvailable || fetcher.state !== 'idle'}
        cartQuantity={cartQuantity}
      />
      <button
        className={`flex-shrink-0 w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center rounded-full text-center
          ${isAvailable 
            ? 'bg-gradient-to-b from-[var(--color-golden)] to-[var(--color-golden-hover)] text-white shadow-[0_2px_8px_rgba(244,176,0,0.25),inset_0_1px_0_rgba(255,255,255,0.2)] hover:shadow-[0_8px_16px_rgba(244,176,0,0.4),inset_0_1px_0_rgba(255,255,255,0.2)] hover:-translate-y-1 active:translate-y-0 active:shadow-[inset_0_2px_6px_rgba(0,0,0,0.2)] cursor-pointer' 
            : 'bg-gradient-to-b from-gray-400 to-gray-500 text-white opacity-70 cursor-not-allowed'}
          transition-all duration-200 ease-in-out border border-[rgba(0,0,0,0.05)]
          ${fetcher.state !== 'idle' ? 'opacity-80 cursor-wait' : ''}
        `}
        disabled={!isAvailable || fetcher.state !== 'idle'}
        aria-label={isAvailable 
          ? (cartQuantity > 0 
              ? t('collections.product.updateCart') 
              : t('collections.product.addToCart')) 
          : t('collections.product.outOfStock')}
        title={isAvailable 
          ? (cartQuantity > 0 
              ? t('collections.product.updateCart') 
              : t('collections.product.addToCart')) 
          : t('collections.product.outOfStock')}
        onClick={(e) => {
          e.stopPropagation();
          if (fetcher.state === 'idle' && isAvailable) {
            fetcher.submit(e.currentTarget.closest('form'), {
              preventScrollReset: true,
            });
            // Show success or error toast with improved messaging
            try {
              if (cartQuantity > 0) {
                addToast('success', `${quantity} ${quantity === 1 ? t('collections.product.unit') : t('collections.product.units')} ${t('collections.product.of')} ${product.title} ${quantity === 1 ? t('collections.product.updatedSingular') : t('collections.product.updatedPlural')}`);
              } else {
                addToast('success', `${quantity} ${quantity === 1 ? t('collections.product.unit') : t('collections.product.units')} ${t('collections.product.of')} ${product.title} ${quantity === 1 ? t('collections.product.addedSingular') : t('collections.product.addedPlural')}`);
              }
              // Reset quantity to minimum if this is a new addition (not an update)
              if (!cartQuantity) {
                setQuantity(minQuantity);
              }
            } catch (error) {
              addToast('error', t('collections.product.addToCartError'));
            }
          }
        }}
        style={{
          transformStyle: 'preserve-3d',
          transform: 'translateZ(0)'
        }}
      >
        <ShoppingCart className="w-4 h-4 sm:w-5 sm:h-5" />
        <span className="sr-only">{isAvailable 
          ? (cartQuantity > 0 
              ? t('collections.product.updateCart') 
              : t('collections.product.addToCart')) 
          : t('collections.product.outOfStock')}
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
    // Fallback for unavailable variant
    <div className="flex flex-row items-center justify-center gap-2 sm:gap-3 w-full" role="group" aria-label={t('collections.product.quantitySelector')}>
      <QuantityPicker product={product} quantity={minQuantity} onChange={() => {}} disabled={true} cartQuantity={0} />
      <button
        className="flex-shrink-0 w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center rounded-full bg-gradient-to-b from-gray-400 to-gray-500 text-white opacity-70 shadow-sm border border-[rgba(0,0,0,0.05)] text-center"
        disabled
        aria-label={t('collections.product.outOfStock')}
        title={t('collections.product.outOfStock')}
        onClick={(e) => e.stopPropagation()}
      >
        <ShoppingCart className="w-4 h-4 sm:w-5 sm:h-5" />
        <span className="sr-only">{t('collections.product.outOfStock')}</span>
      </button>
    </div>
  );

  const handleCardInteraction = (e: React.MouseEvent | React.KeyboardEvent) => {
    // Don't navigate if clicking on interactive elements
    if (
      e.target instanceof Element && 
      (e.target.closest('button') || 
       e.target.closest('input') || 
       e.target.closest('form'))
    ) {
      return;
    }

    // For keyboard events, only navigate on Enter or Space
    if (
      e.type === 'keydown' && 
      (e as React.KeyboardEvent).key !== 'Enter' && 
      (e as React.KeyboardEvent).key !== ' '
    ) {
      return;
    }

    e.preventDefault();
    navigate(variantUrl);
  };

  // ISO 9241-303 recommends clear visual feedback for interactive elements
  const handleHover = () => setIsHovered(true);
  const handleHoverEnd = () => setIsHovered(false);

  return (
    <article 
      className="group relative flex flex-col border border-[#e2e8f0] rounded-xl bg-gradient-to-br from-white via-[#cfd9e3] to-[#d4e2f0] w-full transition-all duration-300 ease-out cursor-pointer 
        sm:hover:scale-[1.02] sm:hover:-translate-y-1 sm:hover:shadow-[0_16px_32px_-8px_rgba(20,54,86,0.15),0_4px_16px_-2px_rgba(20,54,86,0.1)] 
        sm:focus-within:scale-[1.02] sm:focus-within:-translate-y-1 sm:focus-within:shadow-[0_16px_32px_-8px_rgba(20,54,86,0.15),0_4px_16px_-2px_rgba(20,54,86,0.1)]
        active:bg-[#f8fafc] touch-pan-y
        sm:h-[26rem] overflow-hidden"
      style={{
        transformStyle: 'preserve-3d',
        minWidth: 'min(100%, 12rem)',
        width: '100%',
        marginLeft: 'auto',
        marginRight: 'auto',
        willChange: 'transform',
        backgroundImage: "url('/textures/noise-light.png')",
        backgroundBlendMode: 'soft-light',
        backgroundSize: '100px 100px',
        WebkitTapHighlightColor: 'transparent'
      }}
      onClick={handleCardInteraction}
      onKeyDown={handleCardInteraction}
      onMouseEnter={handleHover}
      onMouseLeave={handleHoverEnd}
      tabIndex={0}
      role="link"
      aria-label={`${t('collections.product.viewDetails')} ${product.title}`}
    >
      <div className="flex flex-col min-h-[18rem] sm:min-h-[22rem] rounded-xl bg-gradient-to-br from-[#fcfcfd] via-[#f8fafc] to-[#eef2f6] overflow-hidden relative z-20 flex-1">
        {/* Image Section with frame and texture - ISO 9241-125 recommends clear visual differentiation */}
        <div className="relative aspect-[4/3] sm:aspect-square w-full overflow-hidden bg-gradient-to-br from-white to-[#f8fafc] p-2">
          <div 
            className="absolute inset-0 rounded-t-xl shadow-[inset_0_8px_24px_rgba(20,54,86,0.08),inset_0_-2px_8px_rgba(255,255,255,0.25)] pointer-events-none" 
            style={{
              backgroundImage: "url('/textures/noise-light.png')",
              backgroundBlendMode: 'overlay',
              opacity: '0.5'
            }}
            aria-hidden="true"
          ></div>
          <Link 
            prefetch="intent" 
            to={variantUrl} 
            className="block w-full h-full relative z-20"
            aria-hidden="true" // Main card is already focusable
          >
            {image ? (
              <div className="relative h-full w-full">
                <Image
                  alt={image.altText || product.title}
                  data={image}
                  loading={loading}
                  sizes="(min-width: 1024px) 20vw, (min-width: 768px) 25vw, 50vw"
                  className="h-full w-full object-contain object-center transition-transform duration-300 group-hover:scale-105"
                />
              </div>
            ) : (
              <div className="h-full w-full bg-[#f8fafc] flex items-center justify-center text-gray-400">
                <svg 
                  className="w-1/3 h-1/3" 
                  fill="currentColor" 
                  viewBox="0 0 20 20"
                  aria-hidden="true"
                >
                  <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4V5h12v10zm-9-4a1 1 0 100 2 1 1 0 000-2zm5-4a1 1 0 11-2 0 1 1 0 012 0z" clipRule="evenodd" />
                </svg>
              </div>
            )}
          </Link>
          {/* Badges with modern depth - ISO 9241-112 recommends clear information presentation */}
          <div className="absolute top-2 sm:top-3 left-2 sm:left-3 flex flex-col gap-1 pointer-events-none z-[50]">
            {hasDiscount && discountPercentage && (
              <span className="bg-gradient-to-b from-red-500 to-red-600 text-white text-[10px] sm:text-xs font-semibold px-2 sm:px-3 py-0.5 sm:py-1 rounded-full shadow-[0_2px_8px_rgba(220,38,38,0.18),inset_0_1px_0_rgba(255,255,255,0.2)] border border-white/30">
                <span className="drop-shadow-[0_1px_0_rgba(0,0,0,0.10)]">
                  {0-discountPercentage}% {t('collections.product.off')}
                </span>
              </span>
            )}
            {/* New tag can be implemented when product.tags is available in the ProductGridProduct type */}
          </div>
          {/* Out of stock badge - ISO 9241-112 recommends clear status indication */}
          {!isAvailable && (
            <div className="absolute inset-0 bg-black/10 flex items-center justify-center z-[40]">
              <span 
                className="bg-gradient-to-b from-gray-600 to-gray-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg shadow-[0_4px_16px_rgba(30,41,59,0.25),inset_0_1px_0_rgba(255,255,255,0.7)] border border-white/30"
                style={{
                  boxShadow: '0 4px 16px rgba(30,41,59,0.25), 0 1.5px 0 0 rgba(255,255,255,0.7), inset 0 1px 0 rgba(255,255,255,0.7)'
                }}
              >
                {t('collections.product.outOfStock')}
              </span>
            </div>
          )}
          {/* Cart indicator badge - ISO 9241-112 recommends contextual information */}
          {cartQuantity > 0 && (
            <div className="absolute bottom-2 sm:bottom-3 right-2 sm:right-3 z-[1]">
              <div 
                className="bg-gradient-to-b from-[var(--color-navy)] to-[var(--color-navy-hover)] text-white text-[10px] sm:text-xs font-medium px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full shadow-[0_2px_6px_rgba(20,54,86,0.25),inset_0_1px_0_rgba(255,255,255,0.2),0_1.5px_0_0_rgba(255,255,255,0.7)] flex items-center gap-1 border border-white/30"
                aria-live="polite"
              >
                <ShoppingCart className="w-2.5 h-2.5 sm:w-3 sm:h-3" aria-hidden="true" />
                <span>{cartQuantity} {t('collections.product.inCart')}</span>
              </div>
            </div>
          )}
        </div>
        {/* Content Section - ISO 9241-112 recommends logical organization of information */}
        <div className="flex flex-auto flex-col justify-between min-h-[10rem] overflow-hidden">
          <div className="space-y-1 px-2 sm:px-3 pt-1.5 sm:pt-2 min-h-[7rem] overflow-hidden">
            {/* Collections - Categorization helps users understand context per ISO 9241-110 */}
            {product.collections?.nodes && product.collections.nodes.length > 0 && (
              <div className="flex flex-wrap gap-1 mb-1">
                {product.collections.nodes.map((collection) => {
                  // Get current URL parameters
                  const searchParams = new URLSearchParams(location.search);
                  // Update collection parameter while preserving others
                  searchParams.set('collection', collection.handle);
                  
                  return (
                    <p
                      key={collection.id}
                      className="!text-[10px] px-1.5 py-0.5 bg-[var(--color-fog)] text-[var(--color-navy)] rounded-full transition-colors duration-200"
                    >
                      {collection.title}
                    </p>
                  );
                })}
              </div>
            )}
            {/* Title section - ISO 9241-112 recommends clear visual hierarchy */}
            <div>
              <div className="relative group/title min-h-[2.8em]">
                <h3 
                  ref={titleRef}
                  className={`text-base sm:text-sm font-medium text-[var(--color-text-dark)] ${
                    isTitleExpanded ? '' : 'line-clamp-2'
                  } drop-shadow-[0_1px_0_rgba(255,255,255,0.7)] sm:group-hover:text-[var(--color-navy)] sm:group-hover:drop-shadow-[0_1px_0_rgba(255,255,255,1),0_2px_8px_rgba(20,54,86,0.12)] group-focus:text-[var(--color-navy)] group-focus:drop-shadow-[0_1px_0_rgba(255,255,255,1),0_2px_8px_rgba(20,54,86,0.12)] transition-all duration-200 cursor-pointer`}
                  style={{
                    textShadow: '0 1px 0 rgba(255,255,255,0.7), 0 2px 4px rgba(20,54,86,0.08)',
                    minHeight: '2.5em',
                    maxHeight: isTitleExpanded ? 'none' : '2.8em',
                    overflow: 'hidden'
                  }}
                  tabIndex={0}
                  aria-label={product.title}
                  onMouseEnter={e => {
                    if (titleRef.current && titleRef.current.scrollHeight > titleRef.current.clientHeight) {
                      setIsTitleExpanded(false);
                    }
                  }}
                  onFocus={e => {
                    if (titleRef.current && titleRef.current.scrollHeight > titleRef.current.clientHeight) {
                      setIsTitleExpanded(false);
                    }
                  }}
                  onMouseLeave={() => setIsTitleExpanded(false)}
                  onBlur={() => setIsTitleExpanded(false)}
                  onClick={e => {
                    if (titleRef.current && titleRef.current.scrollHeight > titleRef.current.clientHeight) {
                      setIsTitleExpanded(true);
                    }
                  }}
                  data-tooltip={titleRef.current && titleRef.current.scrollHeight > titleRef.current.clientHeight ? product.title : undefined}
                >
                  <span className="pointer-events-none">{product.title}</span>
                </h3>
                {/* Tooltip solo si hay overflow y no está expandido */}
                {titleRef.current && titleRef.current.scrollHeight > titleRef.current.clientHeight && !isTitleExpanded && (
                  <div className="absolute left-1/2 top-full z-50 w-max max-w-xs -translate-x-1/2 mt-1 px-3 py-2 rounded-lg bg-white/95 text-[var(--color-navy)] text-xs font-medium shadow-[0_4px_16px_rgba(20,54,86,0.12),inset_0_1px_0_rgba(255,255,255,0.7)] border border-gray-200 opacity-0 group-hover/title:opacity-100 group-focus-within/title:opacity-100 pointer-events-none transition-opacity duration-200 whitespace-pre-line">
                    {product.title}
                  </div>
                )}
              </div>
            </div>
            {/* Price - ISO 9241-112 recommends clear information presentation */}
            <div>
              {hasDiscount && discountPercentage && price && compareAtPrice ? (
                <div className="flex flex-col items-start gap-0.5">
                  <span className="text-sm sm:text-sm font-semibold text-[var(--color-navy)] drop-shadow-[0_1px_0_rgba(255,255,255,0.7)]">
                    <Money data={price} />
                  </span>
                  <div className="flex flex-row items-center gap-2">
                  <span className="text-xs sm:text-sm text-gray-400 line-through">
                      <Money data={compareAtPrice} />
                    </span>
                  </div>
                </div>
              ) : (
                <ProductPrice
                  price={price}
                  compareAtPrice={compareAtPrice}
                  className="text-sm sm:text-sm drop-shadow-[0_1px_0_rgba(255,255,255,0.7)]"
                />
              )}
            </div>
          </div>
          {/* Quantity and Add to Cart - ISO 9241-110 recommends clear interaction design */}
          <div className="w-full px-2 sm:px-3 pb-3 sm:pb-2.5 pt-2 sm:pt-1">
            <div className="flex flex-row items-center justify-between gap-3 sm:gap-2">
              <div className="flex-1 min-h-[3rem] sm:min-h-0">
                {addToCartButton}
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Focus indication following ISO 9241-171 accessibility requirements */}
      <style>{`
        .group form, .group button, .group input {
          position: relative;
          z-index: 30;
        }
        
        .group:focus {
          outline: 3px solid var(--color-navy);
          outline-offset: 3px;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.5);
        }
        
        .group:focus:not(:focus-visible) {
          outline: none;
          box-shadow: none;
        }
        
        @media (prefers-reduced-motion: reduce) {
          .group, .group * {
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>
    </article>
  );
}
