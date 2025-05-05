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
const DEBOUNCE_TIMEOUT = 500;
const MIN_QUANTITY = 1;
const MAX_QUANTITY = 50; // Changed from 99 to 50
const ANIMATION_DURATION = 200;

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

      <div className="flex-1 flex flex-col min-w-0">
        {/* Product Title & Remove Button */}
        <div className="flex justify-between items-start gap-2">
          <Link
            prefetch="intent"
            to={lineItemUrl}
            onClick={() => {
              if (layout === 'aside') {
                closeCart();
              }
            }}
            className="font-semibold text-gray-900 hover:text-[var(--color-navy)] transition-colors truncate"
          >
            {product.title}
          </Link>

          <CartLineRemoveButton lineIds={[id]} disabled={!!line.isOptimistic} />
        </div>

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

        {/* Price Info & Quantity Controls */}
        <div className="mt-4 flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
            {/* Unit Price */}
            <div className="text-sm text-gray-600">
              Precio por unidad: 
              <span className="ml-1 font-medium text-gray-900">
                <Money data={unitPrice} />
              </span>
            </div>

            {/* Quantity Controls */}
            <CartLineQuantity line={line} />
          </div>

          {/* Total Price */}
          <div className="flex items-center justify-between sm:justify-end mt-2 sm:mt-0 ml-auto">
            <span className="text-sm text-gray-600 sm:mr-2">Total:</span>
            <div className="font-semibold text-lg text-gray-900 bg-white px-3 py-1 rounded-md shadow-sm border border-gray-200/80">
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
  const {id: lineId, quantity, isOptimistic} = line;
  
  const [localQuantity, setLocalQuantity] = useState(quantity);
  const [inputValue, setInputValue] = useState(quantity.toString());
  const [isAnimating, setIsAnimating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const updateTimeoutRef = useRef<NodeJS.Timeout>();

  // Keep local state in sync with cart
  useEffect(() => {
    setLocalQuantity(quantity);
    setInputValue(quantity.toString());
  }, [quantity]);

  // Handle quantity change with debouncing
  const handleQuantityChange = useCallback((newQuantity: number, form: HTMLFormElement) => {
    if (newQuantity > MAX_QUANTITY) {
      setLocalQuantity(MAX_QUANTITY);
      setInputValue(MAX_QUANTITY.toString());
      setError(`Máximo ${MAX_QUANTITY} unidades permitidas`);
      setTimeout(() => setError(null), 2000);
      form.requestSubmit();
      return;
    }
    
    if (newQuantity < MIN_QUANTITY || newQuantity > MAX_QUANTITY) {
      setError(`La cantidad debe estar entre ${MIN_QUANTITY} y ${MAX_QUANTITY}`);
      return;
    }

    setError(null);
    setLocalQuantity(newQuantity);
    setInputValue(newQuantity.toString());
    setIsAnimating(true);

    // Clear existing timeout
    if (updateTimeoutRef.current) {
      clearTimeout(updateTimeoutRef.current);
    }

    // Set new timeout for debounced update
    updateTimeoutRef.current = setTimeout(() => {
      setIsAnimating(false);
      form.requestSubmit();
    }, DEBOUNCE_TIMEOUT);
  }, []);

  // Handle manual input change
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const numValue = parseInt(value, 10);
    
    // Only allow typing numbers up to 50
    if (!isNaN(numValue)) {
      if (numValue > MAX_QUANTITY) {
        setError(`Máximo ${MAX_QUANTITY} unidades permitidas`);
        setTimeout(() => setError(null), 2000);
        return; // Don't update the input value if it exceeds MAX_QUANTITY
      }
      setError(null);
    }
    
    setInputValue(value);
  };

  // Handle input blur
  const handleInputBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const numValue = parseInt(inputValue, 10);
    const form = e.target.closest('form');
    if (!form) return;

    if (isNaN(numValue) || numValue < MIN_QUANTITY) {
      handleQuantityChange(MIN_QUANTITY, form);
    } else if (numValue > MAX_QUANTITY) {
      handleQuantityChange(MAX_QUANTITY, form);
    } else {
      handleQuantityChange(numValue, form);
    }
  };

  // Handle keyboard input
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      (e.target as HTMLInputElement).blur();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const form = (e.target as HTMLElement).closest('form');
      if (form) handleQuantityChange(Math.min(MAX_QUANTITY, localQuantity + 1), form);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      const form = (e.target as HTMLElement).closest('form');
      if (form) handleQuantityChange(Math.max(MIN_QUANTITY, localQuantity - 1), form);
    }
  };

  const decreaseQuantity = Math.max(MIN_QUANTITY, localQuantity - 1);
  const increaseQuantity = Math.min(MAX_QUANTITY, localQuantity + 1);

  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-gray-600">Cantidad:</span>
      <div className="flex items-center border border-gray-300 rounded-md bg-gradient-to-b from-white to-gray-50 shadow-sm">
        <CartForm
          route="/cart"
          action={CartForm.ACTIONS.LinesUpdate}
          inputs={{
            lines: [{ id: lineId, quantity: decreaseQuantity }]
          }}
        >
          {(fetcher: any) => (
            <button
              type="button"
              onClick={(e) => {
                const form = (e.target as HTMLButtonElement).closest('form');
                if (form) handleQuantityChange(decreaseQuantity, form);
              }}
              disabled={localQuantity <= MIN_QUANTITY || !!isOptimistic || isAnimating || fetcher.state !== 'idle'}
              className={`p-1.5 text-sm transition-all duration-200 hover:shadow-inner active:shadow-inner active:bg-gray-100
                ${(localQuantity <= MIN_QUANTITY || !!isOptimistic || isAnimating || fetcher.state !== 'idle')
                  ? "text-gray-300 cursor-not-allowed bg-gray-50" 
                  : "text-gray-700 hover:bg-gray-50 active:bg-gray-100"}`}
              aria-label="Disminuir cantidad"
            >
              <Minus className="h-4 w-4" />
            </button>
          )}
        </CartForm>

        <CartForm
          route="/cart"
          action={CartForm.ACTIONS.LinesUpdate}
          inputs={{
            lines: [{ id: lineId, quantity: parseInt(inputValue, 10) || localQuantity }]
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
            className={`w-16 h-8 text-center text-gray-800 font-medium bg-white border-x border-gray-300 shadow-inner focus:outline-none focus:ring-2 focus:ring-[var(--color-navy)] focus:ring-opacity-50 transition-all duration-200 ${isAnimating ? 'scale-110 bg-blue-50' : ''}`}
            min={MIN_QUANTITY}
            max={MAX_QUANTITY}
            disabled={!!isOptimistic || isAnimating}
            aria-label="Cantidad"
          />
        </CartForm>

        <CartForm
          route="/cart"
          action={CartForm.ACTIONS.LinesUpdate}
          inputs={{
            lines: [{ id: lineId, quantity: increaseQuantity }]
          }}
        >
          {(fetcher: any) => (
            <button
              type="button"
              onClick={(e) => {
                const form = (e.target as HTMLButtonElement).closest('form');
                if (form) handleQuantityChange(increaseQuantity, form);
              }}
              disabled={localQuantity >= MAX_QUANTITY || !!isOptimistic || isAnimating || fetcher.state !== 'idle'}
              className={`p-1.5 text-sm transition-all duration-200 hover:shadow-inner active:shadow-inner active:bg-gray-100
                ${(localQuantity >= MAX_QUANTITY || !!isOptimistic || isAnimating || fetcher.state !== 'idle')
                  ? "text-gray-300 cursor-not-allowed bg-gray-50" 
                  : "text-gray-700 hover:bg-gray-50 active:bg-gray-100"}`}
              aria-label="Aumentar cantidad"
            >
              <Plus className="h-4 w-4" />
            </button>
          )}
        </CartForm>
      </div>

      {error && (
        <div className="text-[var(--color-error)] text-sm ml-2" role="alert">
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
        className={`text-sm font-medium text-red-600 hover:text-red-800 transition-colors flex items-center
          ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
        disabled={disabled} 
        type="submit"
        aria-label="Eliminar del carrito"
      >
        <Trash2 className="h-4 w-4 mr-1" />
        Eliminar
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
