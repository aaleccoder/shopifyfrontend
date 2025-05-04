import {CartForm, Image, Money} from '@shopify/hydrogen';
import {Link} from '@remix-run/react';
import type {CartLayout} from './CartMain';
import { ChevronUp, ChevronDown, Trash2 } from 'lucide-react';
import type {CartApiQueryFragment} from 'storefrontapi.generated';
import {useVariantUrl} from '~/lib/variants';
import {useCartModal} from './CartModal';
import type {SelectedOption} from '@shopify/hydrogen-react/storefront-api-types';
import {useCallback, useState, useRef, useEffect} from 'react';

// Constants
const DEBOUNCE_TIMEOUT = 500;
const MIN_QUANTITY = 1;
const MAX_QUANTITY = 99;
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
        <div className="flex flex-col sm:flex-row sm:justify-between gap-2">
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

          <div className="flex items-center space-x-4">
            <div className="font-medium text-gray-900 text-base bg-white px-3 py-1 rounded-md shadow-sm border border-gray-200/80">
              <Money data={totalLineAmount} />
            </div>
            
            <div className="cart-line-actions">
              <CartLineRemoveButton lineIds={[id]} disabled={!!line.isOptimistic} />
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between mt-auto pt-4">
          <div className="text-sm text-gray-600 mb-2 sm:mb-0">
            {/* Selected Options */}
            {filteredOptions?.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {filteredOptions.map((option) => (
                  <span key={option.name} className="inline-flex items-center px-2 py-0.5 rounded text-xs bg-gray-100 text-gray-800">
                    {option.name}: {option.value}
                  </span>
                ))}
              </div>
            )}
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
              <div className="cart-line-unit-price bg-white rounded-md px-3 py-1 shadow-sm border border-gray-200/80">
                Precio unitario: <span className="font-medium text-gray-900"><Money data={unitPrice} /></span>
              </div>
              <CartLineQuantity line={line} />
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
  
  // Add state for optimistic updates and animation
  const [localQuantity, setLocalQuantity] = useState(quantity);
  const [isAnimating, setIsAnimating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const updateTimeoutRef = useRef<NodeJS.Timeout>();
  const formRef = useRef<HTMLFormElement>(null);
  
  // Update local state for optimistic UI
  useEffect(() => {
    setLocalQuantity(quantity);
  }, [quantity]);

  // Handle quantity change with debouncing
  const handleQuantityChange = useCallback((newQuantity: number) => {
    if (newQuantity < MIN_QUANTITY || newQuantity > MAX_QUANTITY) {
      setError(`La cantidad debe estar entre ${MIN_QUANTITY} y ${MAX_QUANTITY}`);
      return;
    }

    setError(null);
    setLocalQuantity(newQuantity);
    setIsAnimating(true);

    // Clear existing timeout
    if (updateTimeoutRef.current) {
      clearTimeout(updateTimeoutRef.current);
    }

    // Set new timeout for debounced update
    updateTimeoutRef.current = setTimeout(() => {
      setIsAnimating(false);
      formRef.current?.requestSubmit();
    }, DEBOUNCE_TIMEOUT);
  }, []);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (updateTimeoutRef.current) {
        clearTimeout(updateTimeoutRef.current);
      }
    };
  }, []);

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent, delta: number) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleQuantityChange(Math.max(MIN_QUANTITY, Math.min(MAX_QUANTITY, localQuantity + delta)));
    }
  };

  const decreaseQuantity = Math.max(MIN_QUANTITY, localQuantity - 1);
  const increaseQuantity = Math.min(MAX_QUANTITY, localQuantity + 1);

  return (
    <div className="flex items-center">
      <span className="text-sm text-gray-600 mr-2">Cantidad:</span>
      <div className="flex items-center border border-gray-300 rounded-md bg-gradient-to-b from-white to-gray-50 shadow-sm">
        <CartForm
          route="/cart"
          action={CartForm.ACTIONS.LinesUpdate}
          inputs={{
            lines: [{ id: lineId, quantity: decreaseQuantity }]
          }}
        >
          <button
            type="button"
            onClick={() => handleQuantityChange(decreaseQuantity)}
            onKeyDown={(e) => handleKeyDown(e, -1)}
            aria-label="Disminuir cantidad"
            disabled={localQuantity <= MIN_QUANTITY || !!isOptimistic || isAnimating}
            className={`w-8 h-8 flex items-center justify-center text-sm transition-all duration-200
              ${(localQuantity <= MIN_QUANTITY || !!isOptimistic || isAnimating)
                ? "text-gray-300 cursor-not-allowed" 
                : "text-gray-700 hover:bg-gray-100 active:bg-gray-200"}`}
          >
            <ChevronDown className="h-4 w-4" />
          </button>
        </CartForm>

        <span 
          className={`flex items-center justify-center w-10 h-8 text-gray-800 font-medium bg-white border-x border-gray-300 shadow-inner transition-all duration-${ANIMATION_DURATION} ${isAnimating ? 'scale-110' : ''}`}
          role="status"
          aria-label={`Cantidad actual: ${localQuantity}`}
        >
          {localQuantity}
        </span>

        <CartForm
          route="/cart"
          action={CartForm.ACTIONS.LinesUpdate}
          inputs={{
            lines: [{ id: lineId, quantity: increaseQuantity }]
          }}
          ref={formRef}
        >
          <button
            type="button"
            onClick={() => handleQuantityChange(increaseQuantity)}
            onKeyDown={(e) => handleKeyDown(e, 1)}
            aria-label="Aumentar cantidad"
            disabled={localQuantity >= MAX_QUANTITY || !!isOptimistic || isAnimating}
            className={`w-8 h-8 flex items-center justify-center text-sm transition-all duration-200
              ${(localQuantity >= MAX_QUANTITY || !!isOptimistic || isAnimating)
                ? "text-gray-300 cursor-not-allowed" 
                : "text-gray-700 hover:bg-gray-100 active:bg-gray-200"}`}
          >
            <ChevronUp className="h-4 w-4" />
          </button>
        </CartForm>
      </div>

      {/* Error Message */}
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
