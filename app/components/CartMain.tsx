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
  const subtotalAmount = Number(cart?.cost?.subtotalAmount?.amount ?? 0);

  return (
    <div className={`flex flex-col ${layout === 'aside' ? 'h-full' : ''}`}>
      <div className="flex-1">
        {!cartHasItems && (
          <div className="flex flex-col items-center justify-center space-y-5 h-screen-no-nav md:h-[400px] px-4">
            <ShoppingBag className="h-10 w-10 text-gray-400" />
            <p className="text-gray-500 text-lg">Tu carrito está vacío</p>
            <Link
              to="/collections"
              onClick={() => {
                if (layout === 'aside') {
                  window.location.href = '/collections';
                }
              }}
              className="inline-flex items-center justify-center px-6 py-3 rounded-lg bg-gradient-to-b from-[var(--color-navy)] to-[var(--color-navy-hover)] text-white shadow-lg shadow-blue-500/20 hover:shadow-xl hover:shadow-blue-500/30 hover:-translate-y-0.5 active:translate-y-0 active:shadow-md transition-all duration-200 font-medium"
            >
              Continuar comprando
            </Link>
          </div>
        )}

        {cartHasItems && cart && (
          <div className="bg-white shadow-sm rounded-lg p-2 md:p-4">
            <h2 className="font-semibold text-xl text-gray-900 mb-4">Carrito</h2>
            <ul className="space-y-2 px-0">
              {cart.lines.nodes.map((line) => (
                <CartLineItem key={line.id} line={line} layout={layout} />
              ))}
            </ul>

            {/* Summary Section - More compact with reduced spacing */}
            <div className="mt-4 border-t border-gray-200 pt-3 md:pt-4 max-w-xl mx-auto px-2 md:px-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-base font-medium text-gray-900">Total</span>
                  <span className="text-base font-medium text-gray-900">
                    <Money data={cart.cost.totalAmount} />
                  </span>
                </div>

                {totalAmount < MIN_ORDER_AMOUNT && (
                  <div className="flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-800 mt-3">
                    <AlertTriangle className="h-5 w-5 flex-shrink-0" />
                    <p>
                      El monto mínimo de compra es de ${MIN_ORDER_AMOUNT}. 
                      Agrega ${(MIN_ORDER_AMOUNT - totalAmount).toFixed(2)} más a tu carrito.
                    </p>
                  </div>
                )}

                <div className="flex justify-center mt-4">
                  {totalAmount >= MIN_ORDER_AMOUNT ? (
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
                        className="inline-block w-full md:w-auto min-w-[200px] rounded-lg bg-gradient-to-b from-[var(--color-navy)] to-[var(--color-navy-hover)] px-8 py-3.5 text-center font-medium text-white shadow-lg shadow-blue-500/20 hover:shadow-xl hover:shadow-blue-500/30 hover:-translate-y-0.5 active:translate-y-0 active:shadow-md disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-lg disabled:hover:translate-y-0 transition-all duration-200"
                        type="submit"
                      >
                        Proceder al pago
                      </button>
                    </CartForm>
                  ) : (
                    <button
                      className="inline-block w-full md:w-auto min-w-[200px] rounded-lg bg-gradient-to-b from-gray-400 to-gray-500 px-8 py-3.5 text-center font-medium text-white opacity-50 cursor-not-allowed shadow-inner transition-all duration-200"
                      disabled
                    >
                      Monto mínimo no alcanzado
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
