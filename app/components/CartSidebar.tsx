import { Link } from "@remix-run/react";
import { useOptimisticCart, type OptimisticCartLine } from "@shopify/hydrogen";
import type { CartApiQueryFragment } from "storefrontapi.generated";
import { Money } from "@shopify/hydrogen";
import { useSidebar } from "~/components/Sidebar";
import { CartForm } from "@shopify/hydrogen";
import { TrashIcon, ShoppingBag, ArrowRight, AlertCircle } from "lucide-react";

const MIN_QUANTITY = 10; // Minimum quantity per product for wholesale
const MIN_ORDER_AMOUNT = 500; // Minimum order amount for wholesale

type CartSidebarProps = {
  cart: CartApiQueryFragment | null;
};

export function CartSidebar({ cart }: CartSidebarProps) {
  const optimisticCart = useOptimisticCart(cart);
  const { close } = useSidebar();
  
  const cartHasItems = optimisticCart?.totalQuantity ? optimisticCart.totalQuantity > 0 : false;
  const totalAmount = Number(optimisticCart?.cost?.totalAmount?.amount ?? 0);
  const meetsMinOrder = totalAmount >= MIN_ORDER_AMOUNT;
  
  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between py-4 px-4 border-b border-gray-200">
        <div className="flex items-center gap-2">
          <ShoppingBag className="h-5 w-5 text-gray-700" />
          <h2 className="text-lg font-semibold text-gray-900">
            Carrito {cartHasItems ? `(${optimisticCart?.totalQuantity})` : ""}
          </h2>
        </div>
      </div>
      
      {/* Empty Cart State */}
      {!cartHasItems && (
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <div className="bg-gray-100 p-4 rounded-full mb-4">
            <ShoppingBag className="h-10 w-10 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-1">Tu carrito está vacío</h3>
          <p className="text-sm text-gray-500 mb-6">
            Añade productos a tu carrito para comenzar tu pedido
          </p>
          <Link
            to="/collections/all"
            onClick={close}
            prefetch="intent"
            className="inline-flex items-center justify-center px-4 py-2.5 rounded-md shadow-md font-medium transition-all duration-200 bg-gradient-to-b from-[var(--color-navy)] to-[var(--color-navy-hover)] text-white hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 active:shadow-md"
          >
            Ver catálogo
            <ArrowRight className="ml-2 w-5 h-5" />
          </Link>
        </div>
      )}
      
      {/* Cart Items */}
      {cartHasItems && (
        <div className="flex-1 overflow-auto py-4 px-3">
          {/* Minimum order warning */}
          <div className={`mb-3 rounded-md p-3 border text-sm ${meetsMinOrder 
            ? "bg-green-50 border-green-200 text-green-800" 
            : "bg-amber-50 border-amber-200 text-amber-800"}`}
          >
            {meetsMinOrder ? (
              <div className="flex items-start">
                <div className="flex-shrink-0 mt-0.5">
                  <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-2">
                  <span>Tu pedido cumple con el mínimo de {MIN_ORDER_AMOUNT}€</span>
                </div>
              </div>
            ) : (
              <div className="flex items-start">
                <div className="flex-shrink-0 mt-0.5">
                  <AlertCircle className="h-4 w-4" />
                </div>
                <div className="ml-2">
                  <span>Pedido mínimo: {MIN_ORDER_AMOUNT}€ para mayoristas</span>
                </div>
              </div>
            )}
          </div>
          
          {/* Cart Items List */}
          <ul className="space-y-3">
            {(optimisticCart?.lines?.nodes || []).map((line) => (
              <CartSidebarItem key={line.id} line={line} />
            ))}
          </ul>
        </div>
      )}
      
      {/* Cart Summary & Checkout */}
      {cartHasItems && (
        <div className="border-t border-gray-200 p-4 space-y-4 bg-white shadow-inner">
          {/* Subtotal */}
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Subtotal:</span>
            <span className="font-medium">
              {optimisticCart?.cost?.subtotalAmount && (
                <Money
                  data={optimisticCart.cost.subtotalAmount}
                  withoutTrailingZeros
                />
              )}
            </span>
          </div>
          
          {/* Shipping Estimate */}
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Envío estimado:</span>
            <span className="font-medium">
              Calculado en el checkout
            </span>
          </div>
          
          {/* Taxes */}
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Impuestos:</span>
            <span className="font-medium">
              {optimisticCart?.cost?.totalTaxAmount && (
                <Money
                  data={optimisticCart.cost.totalTaxAmount}
                  withoutTrailingZeros
                />
              )}
            </span>
          </div>
          
          {/* Total */}
          <div className="flex justify-between pt-2 border-t border-gray-200">
            <span className="text-base font-semibold">Total:</span>
            <span className="text-base font-semibold">
              {optimisticCart?.cost?.totalAmount && (
                <Money
                  data={optimisticCart.cost.totalAmount}
                  withoutTrailingZeros
                />
              )}
            </span>
          </div>
          
          {/* Checkout Button */}
          <div className="pt-3">
            <Link
              to="/cart"
              onClick={close}
              prefetch="intent"
              className="block w-full bg-gradient-to-b from-[var(--color-golden)] to-[var(--color-golden-hover)] text-center py-3 px-4 rounded-md shadow-md hover:shadow-lg transition-shadow duration-200 font-medium text-gray-900"
            >
              Ver carrito
            </Link>
            
            {/* Note about minimum quantity */}
            <div className="mt-3 text-xs text-center text-gray-500">
              Recuerda: Mínimo {MIN_QUANTITY} unidades por producto para pedidos mayoristas
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

type CartSidebarItemProps = {
  line: OptimisticCartLine<CartApiQueryFragment['lines']['nodes'][0]>;
};

function CartSidebarItem({ line }: CartSidebarItemProps) {
  const { id, merchandise, quantity } = line;
  const { product, title, image, selectedOptions } = merchandise;
  const totalLineAmount = line.cost?.totalAmount;
  const meetMinQuantity = quantity >= MIN_QUANTITY;
  
  return (
    <li className="flex gap-3 bg-white rounded-lg shadow-sm border border-gray-100 p-3">
      {/* Product Image */}
      {image && (
        <div className="flex-shrink-0 bg-gradient-to-b from-gray-50 to-white border border-gray-200 rounded-md shadow-sm overflow-hidden w-16 h-16">
          <img 
            src={image.url}
            alt={title}
            className="object-contain object-center w-full h-full"
            width={64}
            height={64}
          />
        </div>
      )}
      
      {/* Product Info */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Product Title & Remove Button */}
        <div className="flex justify-between items-start gap-1">
          <h4 className="font-medium text-sm text-gray-900 truncate" title={product.title}>
            {product.title}
          </h4>
          <CartItemRemoveButton lineIds={[id]} disabled={!!line.isOptimistic} />
        </div>
        
        {/* Selected Options */}
        {selectedOptions?.length > 0 && (
          <div className="mt-1 flex flex-wrap gap-1">
            {selectedOptions.map((option) => (
              <span key={option.name} className="inline-block text-xs bg-gray-100 rounded px-1.5 py-0.5 text-gray-700">
                {option.name}: {option.value}
              </span>
            ))}
          </div>
        )}
        
        {/* Quantity & Price */}
        <div className="mt-2 flex items-center justify-between text-sm">
          <div className="text-gray-600">
            {quantity} {quantity === 1 ? "unidad" : "unidades"}
          </div>
          <div className="font-medium text-gray-900">
            {totalLineAmount && (
              <Money
                data={totalLineAmount}
                withoutTrailingZeros
              />
            )}
          </div>
        </div>
        
        {/* Min Quantity Warning */}
        {!meetMinQuantity && (
          <div className="mt-1 text-xs text-amber-600 flex items-center">
            <AlertCircle className="h-3 w-3 mr-1" />
            <span>Mín. {MIN_QUANTITY} unidades</span>
          </div>
        )}
      </div>
    </li>
  );
}

type CartItemRemoveButtonProps = {
  lineIds: string[];
  disabled: boolean;
};

function CartItemRemoveButton({
  lineIds,
  disabled,
}: CartItemRemoveButtonProps) {
  return (
    <CartForm
      route="/cart"
      action={CartForm.ACTIONS.LinesRemove}
      inputs={{ lineIds }}
    >
      <button 
        className={`text-gray-400 hover:text-red-600 transition-colors p-1 -m-1
          ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
        disabled={disabled} 
        type="submit"
        aria-label="Eliminar producto"
      >
        <TrashIcon className="h-4 w-4" />
      </button>
    </CartForm>
  );
}