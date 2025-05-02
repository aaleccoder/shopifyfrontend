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
  const cartHasItems = cart?.totalQuantity ? cart.totalQuantity > 0 : false;
  
  const totalAmount = Number(cart?.cost?.totalAmount?.amount ?? 0);
  const meetsMinOrder = totalAmount >= MIN_ORDER_AMOUNT;

  return (
    <div className={`z-50 ${layout === 'page' ? 'space-y-8' : 'space-y-4'}`}>
      <CartEmpty hidden={linesCount} layout={layout} />
      
      {cartHasItems && (
        <div className={`cart-min-amount rounded-md p-3 border text-sm ${meetsMinOrder 
          ? "bg-green-50 border-green-200 text-green-800" 
          : "bg-amber-50 border-amber-200 text-amber-800"}`}
        >
          {meetsMinOrder ? (
            <div className="flex items-start">
              <svg className="h-5 w-5 mr-2 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span>Tu pedido cumple con el mínimo de {MIN_ORDER_AMOUNT}€ para mayoristas</span>
            </div>
          ) : (
            <div className="flex items-start">
              <svg className="h-5 w-5 mr-2 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2h-1V9a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <span>
                El pedido mínimo para mayoristas es de {MIN_ORDER_AMOUNT}€. 
                Te faltan {(MIN_ORDER_AMOUNT - totalAmount).toFixed(2)}€
              </span>
            </div>
          )}
        </div>
      )}
      
      <div className="cart-details">
        <div aria-labelledby="cart-lines" className="space-y-4">
          <ul>
            {(cart?.lines?.nodes ?? []).map((line) => (
              <CartLineItem key={line.id} line={line} layout={layout} />
            ))}
          </ul>
        </div>
        
        {cartHasItems && (
          <div className={layout === 'page' ? 'mt-8' : 'mt-4'}>
            <CartSummary 
              cart={cart} 
              layout={layout} 
              meetsMinOrder={meetsMinOrder}
            />
          </div>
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
      <div className={`text-center bg-white rounded-lg shadow-md border border-gray-200 p-8 ${layout === 'aside' ? 'p-4' : 'p-8'}`}>
        <div className="mb-6">
          <svg 
            className="mx-auto h-16 w-16 text-gray-400" 
            xmlns="http://www.w3.org/2000/svg" 
            fill="none" 
            viewBox="0 0 24 24" 
            stroke="currentColor" 
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">Tu carrito está vacío</h3>
        <p className="text-gray-600 mb-6">
          Explora nuestro catálogo mayorista para comenzar tu pedido.
        </p>
        <Link 
          to="/collections/all" 
          onClick={close} 
          prefetch="intent"
          className="inline-flex items-center justify-center px-4 py-2.5 rounded-md shadow-md font-medium transition-all duration-200 bg-gradient-to-b from-[var(--color-navy)] to-[var(--color-navy-hover)] text-white hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 active:shadow-md"
        >
          Ver catálogo
          <svg className="ml-2 w-5 h-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L12.586 11H5a1 1 0 110-2h7.586l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
        </Link>
      </div>
    </div>
  );
}
