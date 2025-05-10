import { useState, useEffect, createContext, useContext, useRef, useCallback } from "react";
import { createPortal } from "react-dom"; // Import createPortal
import { Link } from "@remix-run/react";
import { Await } from "@remix-run/react";
import { Suspense } from "react";
import { useOptimisticCart, type OptimisticCartLine } from "@shopify/hydrogen";
import type { CartApiQueryFragment } from "storefrontapi.generated";
import { Money } from "@shopify/hydrogen";
import { CartForm } from "@shopify/hydrogen";
import { TrashIcon, ShoppingCart, ArrowRight, X, ChevronUp, ChevronDown, Minus, Plus, CreditCard } from "lucide-react";
import type { CartViewPayload } from "@shopify/hydrogen";
import { useAnalytics } from "@shopify/hydrogen";

const MIN_ORDER_AMOUNT = 500; // Minimum order amount for wholesale
const MAX_QUANTITY = 50;
const ABSOLUTE_MAX = 200;
const ANIMATION_DURATION = 200;
const DEBOUNCE_TIMEOUT = 1000; // Added debounce timeout to match CartLineItem

// Get minimum quantity from metafield or use default
const getMinQuantity = (product: any): number => {
  const minQuantityMetafield = product.metafields?.find(
    (field: any) => field?.key === "cantidad_m_nima_de_compra"
  );
  return minQuantityMetafield ? parseInt(minQuantityMetafield.value, 10) : 1;
};

// Create a cart modal context
type CartModalContextValue = {
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
};

const CartModalContext = createContext<CartModalContextValue | null>(null);

export function CartModalProvider({
  children,
  cart,
}: {
  children: React.ReactNode;
  cart: Promise<CartApiQueryFragment | null>;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const openCart = useCallback(() => {
    setIsOpen(true);
    document.body.style.overflow = "hidden";
  }, []);

  const closeCart = useCallback(() => {
    setIsOpen(false);
    setTimeout(() => {
      document.body.style.overflow = "";
    }, 300);
  }, []);

  // Handle escape key
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeCart();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      if (document.body.style.overflow === "hidden") {
        document.body.style.overflow = "";
      }
    };
  }, [isOpen, closeCart]);

  return (
    <CartModalContext.Provider value={{ isOpen, openCart, closeCart }}>
      {children}
      {isClient && createPortal(
        <div
          className={`fixed inset-0 z-50 transition-opacity duration-300 ease-in-out ${
            isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
          }`}
          aria-modal="true"
          role="dialog"
          aria-hidden={!isOpen}
        >
          <div
            className="flex justify-center md:justify-end md:ml-auto overflow-hidden p-2 absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={closeCart}
            aria-hidden="true"
          >
            <div
              ref={modalRef}
              className={`h-[95vh] w-full max-w-md bg-gradient-to-b from-white to-gray-50 shadow-2xl overflow-y-auto transition-transform duration-300 ease-in-out flex flex-col rounded-lg ${
                isOpen ? "translate-x-0" : "translate-x-[calc(100%+2rem)]"
              }`}
              onClick={(e) => e.stopPropagation()}
            >
              <Suspense fallback={<CartModalSkeleton />}>
                <Await resolve={cart}>
                  {(cartData) => <CartModalContent cart={cartData} onClose={closeCart} />}
                </Await>
              </Suspense>
            </div>
          </div>
        </div>,
        document.body
      )}
    </CartModalContext.Provider>
  );
}

// Function to use the cart modal context
export function useCartModal() {
  const context = useContext(CartModalContext);
  if (!context) {
    throw new Error("useCartModal must be used within a CartModalProvider");
  }
  return context;
}

function CartModalSkeleton() {
  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between py-4 px-5 border-b border-gray-200 bg-white shadow-sm">
        <div className="flex items-center gap-2">
          <ShoppingCart className="h-5 w-5 text-gray-700" />
          <h2 className="text-lg font-semibold text-gray-900">Carrito</h2>
        </div>
        <button
          className="p-2 rounded-full hover:bg-gray-100 text-gray-500"
          aria-label="Cerrar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}

function CartModalContent({ cart, onClose }: { cart: CartApiQueryFragment | null; onClose: () => void }) {
  const optimisticCart = useOptimisticCart(cart);
  const { publish, shop } = useAnalytics();
  
  const cartHasItems = optimisticCart?.totalQuantity ? optimisticCart.totalQuantity > 0 : false;

  return (
    <div className="flex flex-col flex-grow">
      {/* Header */}
      <div className="sticky top-0 z-10 flex items-center justify-between py-4 px-5 border-b border-gray-200 bg-white shadow-sm">
        <div className="flex items-center gap-2.5">
          <div className="relative flex items-center justify-center w-6 h-6">
            <ShoppingCart className="h-[20px] w-[20px] text-gray-700 translate-y-[1px]" />
            {cartHasItems && (
              <span className="absolute -top-2 -right-2 inline-flex items-center justify-center w-4 h-4 text-[10px] font-medium leading-none text-red-100 bg-gradient-to-r from-red-600 to-red-500 rounded-full shadow-sm">
                {optimisticCart?.totalQuantity}
              </span>
            )}
          </div>
          <h2 className="text-lg font-semibold text-gray-900 translate-y-[1px]">Carrito</h2>
        </div>
        <button
          className="p-2.5 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-gray-700 transition-all duration-200 hover:shadow-inner active:bg-gray-200"
          onClick={onClose}
          aria-label="Cerrar"
        >
          <X className="h-[22px] w-[22px]" />
        </button>
      </div>

      {/* Scrollable Content Area */}
      <div className="flex-1 overflow-y-auto"> {/* Keep flex-1 to take available space, overflow for scrolling */}
        {/* Empty Cart State */}
        {!cartHasItems && (
          // Removed min-height, added padding
          <div className="flex flex-col items-center justify-center p-8 text-center"> 
            {/* ... existing empty cart content ... */}
            <div className="bg-gradient-to-b from-gray-100 to-white p-7 rounded-full mb-6 shadow-inner border border-gray-200 flex items-center justify-center">
              <ShoppingCart className="h-14 w-14 text-gray-400" />
            </div>
            <h3 className="text-xl font-medium text-gray-900 mb-2">Tu carrito está vacío</h3>
            <p className="text-sm text-gray-500 mb-8 max-w-xs">
              Añade productos a tu carrito para comenzar tu pedido
            </p>
            <Link
              to="/collections/all"
              onClick={onClose}
              prefetch="intent"
              className="inline-flex items-center justify-center px-6 py-3.5 rounded-md shadow-md font-medium transition-all duration-200 bg-gradient-to-b from-[var(--color-navy)] to-[var(--color-navy-hover)] text-white hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 active:shadow-md"
            >
              Ver productos
              <ArrowRight className="ml-2.5 -mr-1 w-5 h-5" />
            </Link>
          </div>
        )}
        
        {/* Cart Items List */}
        {cartHasItems && (
          <div className="p-4 space-y-3"> {/* Added padding here */}
            <ul className="space-y-3">
              {(optimisticCart?.lines?.nodes || []).map((line) => (
                <CartModalItem key={line.id} line={line} />
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Cart Summary & Checkout - Sticky at bottom when items exist */}
      {cartHasItems && (
        <div className="sticky bottom-0 left-0 right-0 border-t border-gray-200 p-5 bg-white shadow-[0_-2px_10px_rgba(0,0,0,0.05)]">
          <div className="space-y-3">
            {/* Summary Section */}
            <div className="space-y-2">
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
            </div>
            
            {/* Checkout Buttons */}
            <div className="flex gap-3 pt-3">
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
                  className="flex-1 rounded-lg bg-gradient-to-b from-[var(--color-navy)] to-[var(--color-navy-hover)] py-3.5 px-4 text-center font-medium text-white shadow-lg shadow-blue-500/20 hover:shadow-xl hover:shadow-blue-500/30 hover:-translate-y-0.5 active:translate-y-0 active:shadow-md disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-lg disabled:hover:translate-y-0 transition-all duration-200"
                  type="submit"
                >
                  <div className="flex items-center justify-center gap-2">
                    <CreditCard className="h-5 w-5" />
                    <span>Proceder al pago</span>
                  </div>
                </button>
              </CartForm>

              <Link
                to="/cart"
                onClick={onClose}
                prefetch="intent"
                className="flex-1 rounded-lg bg-gradient-to-b from-[var(--color-golden)] to-[var(--color-golden-hover)] py-3.5 px-4 text-center font-medium text-gray-900 shadow-lg shadow-orange-500/10 hover:shadow-xl hover:shadow-orange-500/20 hover:-translate-y-0.5 active:translate-y-0 active:shadow-md border border-[rgba(0,0,0,0.05)] transition-all duration-200"
              >
                <div className="flex items-center justify-center gap-2">
                  <ShoppingCart className="h-5 w-5" />
                  <span>Ver carrito</span>
                </div>
              </Link>
            </div>
          </div>
        </div>
      )}
    </div> // Close the outer flex container
  );
}

type CartModalItemProps = {
  line: OptimisticCartLine<CartApiQueryFragment["lines"]["nodes"][0]>;
};

function CartModalItem({ line }: CartModalItemProps) {
  const { id, merchandise, quantity } = line;
  const { product, title, image, selectedOptions } = merchandise;
  const totalLineAmount = line.cost?.totalAmount;
  const unitAmount = line.cost?.amountPerQuantity;
  const [localQuantity, setLocalQuantity] = useState(quantity);
  const [inputValue, setInputValue] = useState(quantity.toString());
  const [isAnimating, setIsAnimating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const updateTimeoutRef = useRef<NodeJS.Timeout>();
  const submitButtonRef = useRef<HTMLButtonElement>(null);

  // Keep local state in sync with cart
  useEffect(() => {
    if (!line.isOptimistic) {
      setLocalQuantity(quantity);
      setInputValue(quantity.toString());
      setIsSubmitting(false);
    }
  }, [quantity, line.isOptimistic]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (updateTimeoutRef.current) {
        clearTimeout(updateTimeoutRef.current);
      }
    };
  }, []);

  const minQuantity = getMinQuantity(product);

  // Handle quantity change with debouncing
  const handleQuantityChange = useCallback((newQuantity: number) => {
    // No permitir cantidades por debajo del mínimo
    if (newQuantity < minQuantity) {
      return;
    }

    if (newQuantity > ABSOLUTE_MAX) {
      setLocalQuantity(MAX_QUANTITY);
      setInputValue(MAX_QUANTITY.toString());
      setError(`Máximo ${MAX_QUANTITY} unidades permitidas`);
      setTimeout(() => setError(null), 2000);
      return;
    }
    
    if (newQuantity > MAX_QUANTITY) {
      setError(`La cantidad debe estar entre ${minQuantity} y ${MAX_QUANTITY}`);
      return;
    }

    setError(null);
    setLocalQuantity(newQuantity);
    setInputValue(newQuantity.toString());
    setIsAnimating(true);
    setTimeout(() => setIsAnimating(false), ANIMATION_DURATION);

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

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const numValue = parseInt(value, 10);
    
    // Only allow typing numbers up to MAX_QUANTITY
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

  // Calculate new quantities ensuring they respect limits
  const decreaseQuantity = Math.max(minQuantity, localQuantity - 1);
  const increaseQuantity = Math.min(MAX_QUANTITY, localQuantity + 1);
  
  // Filter out the default title option
  const filteredOptions = selectedOptions?.filter(
    option => !(option.name === "Title" && option.value === "Default Title")
  );
  
  return (
    <li className="flex gap-3 bg-gradient-to-b from-white to-gray-50 rounded-lg shadow-sm border border-gray-100 p-3 transition-all duration-200 hover:shadow">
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
        <div className="flex justify-between items-start gap-1">
          <div className="flex flex-col">
            <h4 className="font-medium text-sm text-gray-900 truncate" title={product.title}>
              {product.title}
            </h4>
            {unitAmount && (
              <span className="text-xs text-gray-500 mt-0.5">
                <Money data={unitAmount} withoutTrailingZeros /> / unidad
              </span>
            )}
          </div>
          <div className="flex flex-col items-end">
            <CartItemRemoveButton lineIds={[id]} disabled={!!line.isOptimistic} />
            <div className="text-sm text-gray-700 mt-1">
              {totalLineAmount && (
                <Money data={totalLineAmount} withoutTrailingZeros />
              )}
            </div>
          </div>
        </div>
        
        {/* Selected Options */}
        {filteredOptions?.length > 0 && (
          <div className="mt-1 flex flex-wrap gap-1">
            {filteredOptions.map((option) => (
              <span key={option.name} className="inline-block text-xs bg-gray-100 rounded px-1.5 py-0.5 text-gray-700">
                {option.name}: {option.value}
              </span>
            ))}
          </div>
        )}
        
        {/* Quantity Controls */}
        <div className="mt-2 flex items-center">
          <div className="relative flex items-center border border-gray-200 rounded-md shadow-sm bg-gradient-to-b from-white to-gray-50">
            {error && (
              <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 whitespace-nowrap bg-red-50 text-red-600 text-xs font-medium px-2 py-1 rounded-md border border-red-100 shadow-sm">
                {error}
              </div>
            )}
            <button
              type="button"
              onClick={() => handleQuantityChange(decreaseQuantity)}
              disabled={localQuantity <= minQuantity || !!line.isOptimistic || isAnimating || isSubmitting}
              className={`p-1.5 text-sm transition-all duration-200 hover:shadow-inner active:shadow-inner active:bg-gray-100
                ${(localQuantity <= minQuantity || !!line.isOptimistic || isAnimating || isSubmitting)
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
                lines: [{ id, quantity: localQuantity }]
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
                className={`w-16 h-8 text-center text-sm font-medium text-gray-800 border-x border-gray-200 bg-white transition-all duration-200 ${isAnimating ? 'scale-110 bg-blue-50 shadow-inner' : ''}`}
                min={minQuantity}
                max={MAX_QUANTITY}
                disabled={!!line.isOptimistic || isAnimating || isSubmitting}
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
              disabled={localQuantity >= MAX_QUANTITY || !!line.isOptimistic || isAnimating || isSubmitting}
              className={`p-1.5 text-sm transition-all duration-200 hover:shadow-inner active:shadow-inner active:bg-gray-100
                ${(localQuantity >= MAX_QUANTITY || !!line.isOptimistic || isAnimating || isSubmitting)
                  ? "text-gray-300 cursor-not-allowed bg-gray-50" 
                  : "text-gray-700 hover:bg-gray-50 active:bg-gray-100"}`}
              aria-label="Aumentar cantidad"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>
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
        className={`text-gray-400 hover:text-red-600 transition-colors p-1 -m-1 ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
        disabled={disabled} 
        type="submit"
        aria-label="Eliminar producto"
      >
        <TrashIcon className="h-4 w-4" />
      </button> { /* Corrected: Icon inside button, removed extra closing tag */ }
    </CartForm>
  );
}

// Export a button component to open the cart modal
export function CartToggleButton({ count, total }: { 
  count: number | null; 
  total?: CartApiQueryFragment["cost"]["totalAmount"] 
}) {
  const { openCart } = useCartModal();
  const { publish, shop, cart, prevCart } = useAnalytics();

  return (
    <button
      className="relative flex items-center justify-center w-9 h-9 rounded-md text-gray-600 hover:text-gray-900 bg-white/50 hover:bg-white/80 backdrop-blur-sm shadow-sm active:shadow-inner transition-all duration-200"
      onClick={() => {
        openCart();
        publish("cart_viewed", {
          cart,
          prevCart,
          shop,
          url: window.location.href || "",
        } as CartViewPayload);
      }}
      aria-label="Carrito"
    >
      <ShoppingCart className="h-[22px] w-[22px]" aria-hidden="true" />
      {count !== null && count > 0 && (
        <span className="absolute -top-1 -right-1 inline-flex items-center justify-center w-5 h-5 text-xs font-medium leading-none text-red-100 bg-gradient-to-r from-red-600 to-red-500 rounded-full shadow-sm">
          {count}
        </span>
      )}
    </button>
  );
}