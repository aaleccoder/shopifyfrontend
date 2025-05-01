import {useOptimisticCart} from '@shopify/hydrogen';
import {Link} from '@remix-run/react';
import type {CartApiQueryFragment} from 'storefrontapi.generated';
import {useAside} from '~/components/Aside';
import {CartLineItem} from '~/components/CartLineItem';
import {CartSummary} from './CartSummary';

export type CartLayout = 'page' | 'aside';

export type CartMainProps = {
  cart: CartApiQueryFragment | null;
  layout: CartLayout;
};

const MIN_ORDER_AMOUNT = 500; // Monto mínimo para pedidos mayoristas

export function CartMain({layout, cart: originalCart}: CartMainProps) {
  const cart = useOptimisticCart(originalCart);
  const linesCount = Boolean(cart?.lines?.nodes?.length || 0);
  const withDiscount = cart && Boolean(cart?.discountCodes?.filter((code) => code.applicable)?.length);
  const className = `cart-main ${withDiscount ? 'with-discount' : ''}`;
  const cartHasItems = cart?.totalQuantity ? cart.totalQuantity > 0 : false;
  
  const totalAmount = Number(cart?.cost?.totalAmount?.amount ?? 0);
  const meetsMinOrder = totalAmount >= MIN_ORDER_AMOUNT;

  return (
    <div className={`${className} z-50`}>
      <CartEmpty hidden={linesCount} layout={layout} />
      <div className="cart-details">
        {cartHasItems && (
          <div className="cart-min-amount">
            {meetsMinOrder ? (
              <div className="cart-min-amount success">
                ✓ Tu pedido cumple con el mínimo de {MIN_ORDER_AMOUNT}€ para mayoristas
              </div>
            ) : (
              <div>
                ⓘ El pedido mínimo para mayoristas es de {MIN_ORDER_AMOUNT}€. 
                Te faltan {(MIN_ORDER_AMOUNT - totalAmount).toFixed(2)}€
              </div>
            )}
          </div>
        )}
        <div aria-labelledby="cart-lines">
          <ul>
            {(cart?.lines?.nodes ?? []).map((line) => (
              <CartLineItem key={line.id} line={line} layout={layout} />
            ))}
          </ul>
        </div>
        {cartHasItems && (
          <CartSummary 
            cart={cart} 
            layout={layout} 
            meetsMinOrder={meetsMinOrder}
          />
        )}
      </div>
    </div>
  );
}

function CartEmpty({
  hidden = false,
  layout = 'page',
}: {
  hidden: boolean;
  layout?: CartMainProps['layout'];
}) {
  const {close} = useAside();
  return (
    <div className="cart-empty" hidden={hidden}>
      <p>
        Tu carrito está vacío. Explora nuestro catálogo mayorista para comenzar tu pedido.
      </p>
      <Link 
        to="/collections/all" 
        onClick={close} 
        prefetch="intent"
        className="cart-empty-link"
      >
        Ver catálogo →
      </Link>
    </div>
  );
}
