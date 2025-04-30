import type {CartLineUpdateInput} from '@shopify/hydrogen/storefront-api-types';
import type {CartLayout} from '~/components/CartMain';
import {CartForm, Image, Money, type OptimisticCartLine} from '@shopify/hydrogen';
import {useVariantUrl} from '~/lib/variants';
import {Link} from '@remix-run/react';
import {useAside} from './Aside';
import type {CartApiQueryFragment} from 'storefrontapi.generated';

type CartLine = OptimisticCartLine<CartApiQueryFragment>;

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
  const {close} = useAside();
  
  const meetMinQuantity = quantity >= MIN_QUANTITY;
  const totalLineAmount = line.cost?.totalAmount;
  const unitPrice = line.cost?.amountPerQuantity;

  return (
    <li key={id} className="cart-line">
      {image && (
        <Image
          alt={title}
          aspectRatio="1/1"
          data={image}
          height={120}
          loading="lazy"
          width={120}
        />
      )}

      <div className="cart-line-info">
        <Link
          prefetch="intent"
          to={lineItemUrl}
          onClick={() => {
            if (layout === 'aside') {
              close();
            }
          }}
          className="cart-line-title"
        >
          {product.title}
        </Link>

        <div className="cart-line-options">
          {selectedOptions.map((option) => (
            <span key={option.name} className="cart-line-option">
              {option.name}: {option.value}
            </span>
          ))}
        </div>

        <div className="cart-line-prices">
          <div className="cart-line-unit-price">
            Precio unitario: <Money data={unitPrice} />
          </div>
          <div className="cart-line-total">
            Total: <Money data={totalLineAmount} />
          </div>
        </div>

        {!meetMinQuantity && (
          <div className="cart-line-warning">
            Mínimo {MIN_QUANTITY} unidades por producto
          </div>
        )}

        <CartLineQuantity line={line} minQuantity={MIN_QUANTITY} />
      </div>

      <div className="cart-line-actions">
        <CartLineRemoveButton lineIds={[id]} disabled={!!line.isOptimistic} />
      </div>
    </li>
  );
}

function CartLineQuantity({line, minQuantity}: {line: CartLine; minQuantity: number}) {
  if (!line || typeof line?.quantity === 'undefined') return null;
  const {id: lineId, quantity, isOptimistic} = line;

  return (
    <div className="cart-line-quantity">
      <label>
        <div>Cantidad:</div>
        <div className="cart-line-quantity-controls">
          <CartLineUpdateButton lines={[{id: lineId, quantity: Math.max(minQuantity, quantity - 5)}]}>
            <button
              aria-label="Disminuir cantidad"
              disabled={quantity <= minQuantity || !!isOptimistic}
              name="decrease-quantity"
            >
              -5
            </button>
          </CartLineUpdateButton>

          <CartLineUpdateButton lines={[{id: lineId, quantity: Math.max(minQuantity, quantity - 1)}]}>
            <button
              aria-label="Disminuir cantidad"
              disabled={quantity <= minQuantity || !!isOptimistic}
              name="decrease-quantity"
            >
              -
            </button>
          </CartLineUpdateButton>

          <span>{quantity}</span>

          <CartLineUpdateButton lines={[{id: lineId, quantity: quantity + 1}]}>
            <button
              aria-label="Aumentar cantidad"
              name="increase-quantity"
              disabled={!!isOptimistic}
            >
              +
            </button>
          </CartLineUpdateButton>

          <CartLineUpdateButton lines={[{id: lineId, quantity: quantity + 5}]}>
            <button
              aria-label="Aumentar cantidad"
              name="increase-quantity"
              disabled={!!isOptimistic}
            >
              +5
            </button>
          </CartLineUpdateButton>
        </div>
      </label>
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
        className="cart-line-remove" 
        disabled={disabled} 
        type="submit"
      >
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
