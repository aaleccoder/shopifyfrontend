import {CartForm, Money} from '@shopify/hydrogen';
import {Link} from '@remix-run/react';
import {CartLineItem} from './CartLineItem';
import type {CartApiQueryFragment} from 'storefrontapi.generated';
import type {MoneyV2} from '@shopify/hydrogen/storefront-api-types';
import {ShoppingBag, AlertTriangle} from 'lucide-react';

export type CartLayout = 'page' | 'aside';
const MIN_ORDER_AMOUNT = 500; // Minimum order amount for wholesale

export function CartMain({layout = 'page', cart}: {layout: CartLayout; cart: CartApiQueryFragment | null}) {
  const cartHasItems = Boolean(cart?.lines?.nodes?.length);
  const totalAmount = Number(cart?.cost?.totalAmount?.amount ?? 0);

  return (
    <div className={`flex flex-col gap-4 ${layout === 'aside' ? 'h-full' : ''}`}>
      <div className="flex-1">
        {!cartHasItems && (
          <div className="flex flex-col items-center justify-center space-y-7 h-screen-no-nav md:h-[450px] px-4">
            <ShoppingBag className="h-10 w-10 text-gray-400" />
            <p className="text-gray-500 text-lg">Tu carrito está vacío</p>
            <Link
              to="/collections"
              onClick={() => {
                if (layout === 'aside') {
                  window.location.href = '/collections';
                }
              }}
              className="inline-block rounded-full bg-[var(--color-navy)] px-6 py-3 text-center font-medium text-white hover:bg-[var(--color-navy-dark)] transition-colors duration-200"
            >
              Continuar comprando
            </Link>
          </div>
        )}

        {cartHasItems && cart && (
          <>
            <ul className="space-y-4">
              {cart.lines.nodes.map((line) => (
                <CartLineItem key={line.id} line={line} layout={layout} />
              ))}
            </ul>

            {cart.cost && (
              <CartSummary 
                cost={cart.cost as CartCost}
                layout={layout}
                totalAmount={totalAmount}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}

type CartCost = {
  subtotalAmount: Pick<MoneyV2, 'currencyCode' | 'amount'>;
  totalAmount: Pick<MoneyV2, 'currencyCode' | 'amount'>;
};

type CartSummaryProps = {
  cost: CartCost;
  layout: CartLayout;
  totalAmount: number;
};

function CartSummary({
  cost,
  layout,
  totalAmount,
}: CartSummaryProps) {
  const meetsMinOrderAmount = totalAmount >= MIN_ORDER_AMOUNT;
  
  return (
    <div className="mt-8 border-t border-gray-200 pt-8">
      <div className="space-y-4">
        <div className="flex items-center justify-between text-sm text-gray-600">
          <span>Subtotal</span>
          <span><Money data={cost.subtotalAmount} /></span>
        </div>

        <div className="flex items-center justify-between border-t border-gray-100 pt-4">
          <span className="text-base font-medium text-gray-900">Total</span>
          <span className="text-base font-medium text-gray-900">
            <Money data={cost.totalAmount} />
          </span>
        </div>

        {!meetsMinOrderAmount && (
          <div className="flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
            <AlertTriangle className="h-5 w-5 flex-shrink-0" />
            <p>
              El monto mínimo de compra es de ${MIN_ORDER_AMOUNT}. 
              Agrega ${(MIN_ORDER_AMOUNT - totalAmount).toFixed(2)} más a tu carrito.
            </p>
          </div>
        )}

        <div className="grid gap-4">
          {meetsMinOrderAmount ? (
            <CartForm 
              route="/cart"
              action={CartForm.ACTIONS.Create}
              inputs={{
                input: {
                  buyerIdentity: {
                    countryCode: "ES"
                  }
                }
              }}
            >
              <button
                className="inline-block w-full rounded-full bg-[var(--color-navy)] px-6 py-3 text-center font-medium text-white hover:bg-[var(--color-navy-dark)] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                type="submit"
              >
                Proceder al pago
              </button>
            </CartForm>
          ) : (
            <button
              className="inline-block w-full rounded-full bg-[var(--color-navy)] px-6 py-3 text-center font-medium text-white opacity-50 cursor-not-allowed"
              disabled
            >
              Monto mínimo no alcanzado
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
