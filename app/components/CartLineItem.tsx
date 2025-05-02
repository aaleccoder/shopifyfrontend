import {CartForm, Image, Money} from '@shopify/hydrogen';
import {Link} from '@remix-run/react';
import type {CartLayout} from './CartMain';
import { ChevronUp, ChevronDown, Trash2 } from 'lucide-react';
import type {CartApiQueryFragment} from 'storefrontapi.generated';
import {useVariantUrl} from '~/lib/variants';
import {useCartModal} from './CartModal';
import type {SelectedOption} from '@shopify/hydrogen-react/storefront-api-types';

type CartLine = CartApiQueryFragment['lines']['nodes'][0] & {
  isOptimistic?: boolean;
};

interface CartLineUpdateInput {
  id: string;
  quantity: number;
}

const MIN_QUANTITY = 10; // Cantidad mínima por producto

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
  
  const meetMinQuantity = quantity >= MIN_QUANTITY;
  const totalLineAmount = line.cost?.totalAmount;
  const unitPrice = line.cost?.amountPerQuantity;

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

        <div className="cart-line-options mt-2 flex flex-wrap gap-2">
          {selectedOptions.map((option) => (
            <span key={option.name} className="inline-flex items-center text-xs bg-gradient-to-b from-gray-50 to-gray-100 rounded-full px-3 py-1 text-gray-700 border border-gray-200/80 shadow-sm">
              <span className="font-medium mr-1">{option.name}:</span> {option.value}
            </span>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between mt-auto pt-4">
          <div className="text-sm text-gray-600 mb-2 sm:mb-0">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
              <div className="cart-line-unit-price bg-white rounded-md px-3 py-1 shadow-sm border border-gray-200/80">
                Precio unitario: <span className="font-medium text-gray-900"><Money data={unitPrice} /></span>
              </div>
            </div>
          </div>

          <CartLineQuantity line={line} minQuantity={MIN_QUANTITY} />
        </div>

        {!meetMinQuantity && (
          <div className="mt-3 pt-3 border-t border-gray-100 text-sm text-amber-600 flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            Mínimo {MIN_QUANTITY} unidades por producto
          </div>
        )}
      </div>
    </li>
  );
}

function CartLineQuantity({line, minQuantity}: {line: CartLine; minQuantity: number}) {
  if (!line || typeof line?.quantity === 'undefined') return null;
  const {id: lineId, quantity, isOptimistic} = line;

  return (
    <div className="flex items-center">
      <span className="text-sm text-gray-600 mr-2">Cantidad:</span>
      <div className="flex items-center border border-gray-300 rounded-md bg-gradient-to-b from-white to-gray-50 shadow-sm">
        <CartLineUpdateButton lines={[{id: lineId, quantity: Math.max(minQuantity, quantity - 5)}]}>
          <button
            aria-label="Disminuir cantidad en 5"
            disabled={quantity <= minQuantity || !!isOptimistic}
            className={`w-8 h-8 flex items-center justify-center text-sm
              ${quantity <= minQuantity || !!isOptimistic 
                ? "text-gray-300" 
                : "text-gray-700 hover:bg-gray-100"}`}
          >
            -5
          </button>
        </CartLineUpdateButton>

        <CartLineUpdateButton lines={[{id: lineId, quantity: Math.max(minQuantity, quantity - 1)}]}>
          <button
            aria-label="Disminuir cantidad"
            disabled={quantity <= minQuantity || !!isOptimistic}
            className={`w-8 h-8 flex items-center justify-center text-sm
              ${quantity <= minQuantity || !!isOptimistic 
                ? "text-gray-300" 
                : "text-gray-700 hover:bg-gray-100"}`}
          >
            -
          </button>
        </CartLineUpdateButton>

        <span className="flex items-center justify-center w-10 h-8 text-gray-800 font-medium bg-white border-x border-gray-300 shadow-inner">
          {quantity}
        </span>

        <CartLineUpdateButton lines={[{id: lineId, quantity: quantity + 1}]}>
          <button
            aria-label="Aumentar cantidad"
            disabled={!!isOptimistic}
            className={`w-8 h-8 flex items-center justify-center text-sm
              ${!!isOptimistic 
                ? "text-gray-300" 
                : "text-gray-700 hover:bg-gray-100"}`}
          >
            +
          </button>
        </CartLineUpdateButton>

        <CartLineUpdateButton lines={[{id: lineId, quantity: quantity + 5}]}>
          <button
            aria-label="Aumentar cantidad en 5"
            disabled={!!isOptimistic}
            className={`w-8 h-8 flex items-center justify-center text-sm
              ${!!isOptimistic 
                ? "text-gray-300" 
                : "text-gray-700 hover:bg-gray-100"}`}
          >
            +5
          </button>
        </CartLineUpdateButton>
      </div>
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
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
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
