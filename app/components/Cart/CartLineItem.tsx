import {CartForm, Image, Money} from '@shopify/hydrogen';
import {Link} from '@remix-run/react';
import type {CartLayout} from './CartMain';
import { ChevronUp, ChevronDown, Trash2, Minus, Plus } from 'lucide-react';
import type {CartApiQueryFragment} from 'storefrontapi.generated';
import {useVariantUrl} from '~/lib/variants';
import {useCartModal} from './CartModal';
import type {SelectedOption} from '@shopify/hydrogen-react/storefront-api-types';
import {useCallback, useState, useRef, useEffect} from 'react';

// Constants
const DEBOUNCE_TIMEOUT = 1000; // Updated timeout to 1 second
const MAX_QUANTITY = 50; // Changed from 99 to 50
const ANIMATION_DURATION = 200;

// Get minimum quantity from metafield or use default
const getMinQuantity = (product: any): number => {
  const minQuantityMetafield = product.metafields?.find(
    (field: any) => field?.key === "cantidad_m_nima_de_compra"
  );
  return minQuantityMetafield ? parseInt(minQuantityMetafield.value, 10) : 1;
};

type CartLine = CartApiQueryFragment['lines']['nodes'][0] & {
  isOptimistic?: boolean;
};

interface CartLineUpdateInput {
  id: string;
  quantity: number;
}

export function CartLineItem({
  layout,
  line,
}: {
  layout: CartLayout;
  line: CartLine;
}) {
  const {id, merchandise, quantity} = line;
  const {product, title, image, selectedOptions} = merchandise;
  const lineItemUrl = useVariantUrl(product.handle, selectedOptions);
  const {closeCart} = useCartModal();
  
  const totalLineAmount = line.cost?.totalAmount;
  const unitPrice = line.cost?.amountPerQuantity;

  // Filter out the default title option
  const filteredOptions = selectedOptions?.filter(
    option => !(option.name === "Title" && option.value === "Default Title")
  );

  return (
    <li key={id} className="flex flex-col sm:flex-row gap-4 p-4 bg-gradient-to-b from-white to-gray-50 rounded-xl shadow-md border border-gray-200/80 mb-4 transition-all duration-200 hover:shadow-lg">
      {/* Product Image */}
      {image && (
        <div className="flex-shrink-0 bg-gradient-to-b from-gray-50 to-white border border-gray-200/80 rounded-lg shadow-sm overflow-hidden w-24 h-24 sm:w-32 sm:h-32 p-2 transform transition-transform duration-200 hover:scale-105">
          <Image
            alt={title}
            aspectRatio="1/1"
            data={image}
            height={layout === 'aside' ? 96 : 128}
            width={layout === 'aside' ? 96 : 128}
            loading="lazy"
            className="object-contain object-center w-full h-full"
          />
        </div>
      )}

      <div className="flex-1 flex flex-col sm:flex-row min-w-0 gap-4">
        {/* Left Side: Title, Options, Unit Price */}
        <div className="flex-1 flex flex-col">
          {/* Product Title */}
          <Link
            prefetch="intent"
            to={lineItemUrl}
            onClick={() => {
              if (layout === 'aside') {
                closeCart();
              }
            }}
            className="font-semibold text-gray-900 hover:text-[var(--color-navy)] transition-colors truncate pr-4" // Added pr-4 for spacing
          >
            {product.title}
          </Link>

          {/* Selected Options */}
          {filteredOptions?.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-1">
              {filteredOptions.map((option) => (
                <span key={option.name} className="inline-flex items-center px-2 py-0.5 rounded text-xs bg-gray-100 text-gray-800">
                  {option.name}: {option.value}
                </span>
              ))}
            </div>
          )}

          {/* Unit Price */}
          <div className="text-sm text-gray-600 mt-2">
            Precio por unidad:
            <span className="ml-1 font-medium text-gray-900">
              <Money data={unitPrice} />
            </span>
          </div>
        </div>

        {/* Right Side: Quantity, Remove, Total Price */}
        <div className="flex flex-col sm:items-end justify-between gap-4">
          {/* Quantity Controls & Remove Button */}
          <div className="flex items-center gap-4">
            <CartLineQuantity line={line} />
            <CartLineRemoveButton lineIds={[id]} disabled={!!line.isOptimistic} />
          </div>

          {/* Total Price */}
          <div className="flex items-center justify-end gap-2">
            <span className="text-sm text-gray-600">SubTotal:</span>
            <div className="font-semibold text-lg">
              <Money data={totalLineAmount} />
            </div>
          </div>
        </div>
      </div>
    </li>
  );
}

function CartLineQuantity({line}: {line: CartLine}) {
  if (!line || typeof line?.quantity === 'undefined') return null;
  const {id: lineId, quantity, isOptimistic, merchandise} = line;
  const {product} = merchandise;

  const minQuantity = getMinQuantity(product);
  
  const [localQuantity, setLocalQuantity] = useState(quantity);
  const [inputValue, setInputValue] = useState(quantity.toString());
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const updateTimeoutRef = useRef<NodeJS.Timeout>();
  const submitButtonRef = useRef<HTMLButtonElement>(null);

  // Keep local state in sync with cart when optimistic update completes
  useEffect(() => {
    if (!isOptimistic) {
      setLocalQuantity(quantity);
      setInputValue(quantity.toString());
      setIsSubmitting(false);
    }
  }, [quantity, isOptimistic]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (updateTimeoutRef.current) {
        clearTimeout(updateTimeoutRef.current);
      }
    };
  }, []);

  // Handle quantity change with debouncing
  const handleQuantityChange = useCallback((newQuantity: number) => {
    if (newQuantity > MAX_QUANTITY) {
      setLocalQuantity(MAX_QUANTITY);
      setInputValue(MAX_QUANTITY.toString());
      setError(`Máximo ${MAX_QUANTITY} unidades permitidas`);
      setTimeout(() => setError(null), 2000);
      return;
    }
    
    if (newQuantity < minQuantity || newQuantity > MAX_QUANTITY) {
      setError(`La cantidad debe estar entre ${minQuantity} y ${MAX_QUANTITY}`);
      return;
    }

    setError(null);
    setLocalQuantity(newQuantity);
    setInputValue(newQuantity.toString());

    // Clear existing timeout
    if (updateTimeoutRef.current) {
      clearTimeout(updateTimeoutRef.current);
    }

    // Set new timeout for debounced update
    updateTimeoutRef.current = setTimeout(() => {
      setIsSubmitting(true);
      if (submitButtonRef.current) {
        submitButtonRef.current.click();
      }
    }, DEBOUNCE_TIMEOUT);
  }, []);

  // Handle manual input change
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const numValue = parseInt(value, 10);
    
    if (!isNaN(numValue)) {
      if (numValue > MAX_QUANTITY) {
        setError(`Máximo ${MAX_QUANTITY} unidades permitidas`);
        setTimeout(() => setError(null), 2000);
        return;
      }
      setError(null);
      setLocalQuantity(numValue);
    }
    setInputValue(value);
  };

  // Handle input blur
  const handleInputBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const numValue = parseInt(inputValue, 10);
    if (isNaN(numValue) || numValue < minQuantity) {
      handleQuantityChange(minQuantity);
    } else if (numValue > MAX_QUANTITY) {
      handleQuantityChange(MAX_QUANTITY);
    } else {
      handleQuantityChange(numValue);
    }
  };

  // Handle keyboard input
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      (e.target as HTMLInputElement).blur();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      handleQuantityChange(Math.min(MAX_QUANTITY, localQuantity + 1));
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      handleQuantityChange(Math.max(minQuantity, localQuantity - 1));
    }
  };

  const decreaseQuantity = Math.max(minQuantity, localQuantity - 1);
  const increaseQuantity = Math.min(MAX_QUANTITY, localQuantity + 1);

  return (
    <div className="flex items-center gap-2">
      {/* Removed "Cantidad:" label */}
      <div className="flex items-center border border-gray-300 rounded-md bg-gradient-to-b from-white to-gray-50 shadow-sm">
        <button
          type="button"
          onClick={() => handleQuantityChange(decreaseQuantity)}
          disabled={localQuantity <= minQuantity || isSubmitting}
          className={`p-1.5 text-sm transition-all duration-200 hover:shadow-inner active:shadow-inner active:bg-gray-100
            ${(localQuantity <= minQuantity || isSubmitting)
              ? "text-gray-300 cursor-not-allowed bg-gray-50"
              : "text-gray-700 hover:bg-gray-50 active:bg-gray-100"}`}
          aria-label="Disminuir cantidad"
        >
          <Minus className="h-4 w-4" />
        </button>

        <CartForm
          route="/cart"
          action={CartForm.ACTIONS.LinesUpdate}
          inputs={{
            lines: [{ id: lineId, quantity: localQuantity }]
          }}
        >
          <input
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={2}
            value={inputValue}
            onChange={handleInputChange}
            onBlur={handleInputBlur}
            onKeyDown={handleKeyDown}
            // Adjusted width and height slightly
            className={`w-12 h-8 text-center text-gray-800 font-medium bg-white border-x border-gray-300 shadow-inner focus:outline-none focus:ring-2 focus:ring-[var(--color-navy)] focus:ring-opacity-50 transition-all duration-200`}
            min={minQuantity}
            max={MAX_QUANTITY}
            disabled={isSubmitting}
            aria-label="Cantidad"
          />
          <button
            ref={submitButtonRef}
            type="submit"
            className="hidden"
            aria-hidden="true"
          />
        </CartForm>

        <button
          type="button"
          onClick={() => handleQuantityChange(increaseQuantity)}
          disabled={localQuantity >= MAX_QUANTITY || isSubmitting}
          className={`p-1.5 text-sm transition-all duration-200 hover:shadow-inner active:shadow-inner active:bg-gray-100
            ${(localQuantity >= MAX_QUANTITY || isSubmitting)
              ? "text-gray-300 cursor-not-allowed bg-gray-50"
              : "text-gray-700 hover:bg-gray-50 active:bg-gray-100"}`}
          aria-label="Aumentar cantidad"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      {error && (
        // Position error message absolutely or handle differently if needed
        <div className="absolute bottom-0 left-0 text-[var(--color-error)] text-xs mt-1" role="alert">
          {error}
        </div>
      )}
    </div>
  );
}

function CartLineRemoveButton({
  lineIds,
  disabled,
}: {
  lineIds: string[];
  disabled: boolean;
}) {
  return (
    <CartForm
      route="/cart"
      action={CartForm.ACTIONS.LinesRemove}
      inputs={{lineIds}}
    >
      <button
        className={`text-sm font-medium text-red-600 hover:text-red-800 transition-colors flex items-center p-1.5 rounded-md hover:bg-red-50 active:bg-red-100
          ${disabled ? "opacity-50 cursor-not-allowed" : ""}`} // Added padding, rounded, hover/active states
        disabled={disabled}
        type="submit"
        aria-label="Eliminar del carrito"
      >
        <Trash2 className="h-4 w-4" />
        {/* Removed "Eliminar" text for a cleaner look, icon only */}
      </button>
    </CartForm>
  );
}

function CartLineUpdateButton({
  children,
  lines,
}: {
  children: React.ReactNode;
  lines: CartLineUpdateInput[];
}) {
  const lineIds = lines.map((line) => line.id);

  return (
    <CartForm
      route="/cart"
      action={CartForm.ACTIONS.LinesUpdate}
      inputs={{lines}}
    >
      {children}
    </CartForm>
  );
}

/**
 * Returns a unique key for the update action. This is used to make sure actions modifying the same line
 * items are not run concurrently, but cancel each other. For example, if the user clicks "Increase quantity"
 * and "Decrease quantity" in rapid succession, the actions will cancel each other and only the last one will run.
 * @param lineIds - line ids affected by the update
 * @returns
 */
function getUpdateKey(lineIds: string[]) {
  return [CartForm.ACTIONS.LinesUpdate, ...lineIds].join('-');
}
