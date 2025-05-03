import { useState, useEffect, createContext, useContext, useRef } from "react";
import { createPortal } from "react-dom"; // Import createPortal
import { Link } from "@remix-run/react";
import { Await } from "@remix-run/react";
import { Suspense } from "react";
import { useOptimisticCart, type OptimisticCartLine } from "@shopify/hydrogen";
import type { CartApiQueryFragment } from "storefrontapi.generated";
import { Money } from "@shopify/hydrogen";
import { CartForm } from "@shopify/hydrogen";
import { TrashIcon, ShoppingBag, ArrowRight, AlertCircle, X } from "lucide-react";
import type { CartViewPayload } from "@shopify/hydrogen";
import { useAnalytics } from "@shopify/hydrogen";

const MIN_QUANTITY = 10; // Minimum quantity per product for wholesale
const MIN_ORDER_AMOUNT = 500; // Minimum order amount for wholesale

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
  // Removed isAnimating state, will rely solely on isOpen
  const modalRef = useRef<HTMLDivElement>(null);
  const [isClient, setIsClient] = useState(false); // State to track client-side mount

  // Ensure portal target is only accessed on the client
  useEffect(() => {
    setIsClient(true);
  }, []);

  const openCart = () => {
    setIsOpen(true);
    document.body.style.overflow = "hidden";
  };

  const closeCart = () => {
    // Start the closing animation immediately
    setIsOpen(false);
    // Restore scroll after animation duration
    setTimeout(() => {
      document.body.style.overflow = "";
    }, 300); // Match animation duration
  };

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
      // Ensure scroll is restored if component unmounts while open
      // Check if body scroll is still hidden before resetting
      if (document.body.style.overflow === "hidden") {
        document.body.style.overflow = "";
      }
    };
  }, [isOpen]); // Dependency array includes isOpen

  // No separate animation effect needed, handled by conditional classes

  return (
    <CartModalContext.Provider value={{ isOpen, openCart, closeCart }}>
      {children}
      {/* Use Portal only on the client-side and when isOpen is true */}
      {isClient && createPortal(
        <div
          // Use fixed positioning and control visibility/opacity with isOpen
          className={`fixed inset-0 z-50 transition-opacity duration-300 ease-in-out ${isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}
          aria-modal="true"
          role="dialog"
          aria-hidden={!isOpen}
        >
          {/* Backdrop with blur effect */}
          <div
            className="flex justify-center md:justify-end md:ml-auto overflow-hidden p-2 absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={closeCart}
            aria-hidden="true"
          >

          {/* Modal container (Positioned relative, height based on content, max-height applied) */}
          <div
            ref={modalRef}
            // Adjusted margin/positioning: Use flex on parent, remove margin here
            className={`h-[95vh] w-full max-w-md bg-gradient-to-b from-white to-gray-50 shadow-2xl overflow-y-auto transition-transform duration-300 ease-in-out flex flex-col rounded-lg ${isOpen ? "translate-x-0" : "translate-x-[calc(100%+2rem)]"}`}
            onClick={(e) => e.stopPropagation()} // Prevent clicks inside modal from closing it via backdrop click
          >
            {/* Content is now fully handled by CartModalContent */}
            <Suspense fallback={<CartModalSkeleton />}>
              <Await resolve={cart}>
                {(cartData) => <CartModalContent cart={cartData} onClose={closeCart} />}
              </Await>
            </Suspense>
          </div>
          </div>
        </div>,
        document.body // Target element for the portal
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
          <ShoppingBag className="h-5 w-5 text-gray-700" />
          <h2 className="text-lg font-semibold text-gray-900">Carrito</h2>
        </div>
        <button
          className="p-2 rounded-full hover:bg-gray-100 text-gray-500"
          aria-label="Cerrar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
      <div className="flex-1 p-6 flex items-center justify-center">
        <div className="animate-pulse flex flex-col items-center">
          <div className="h-12 w-12 bg-gray-200 rounded-full mb-4"></div>
          <div className="h-5 w-36 bg-gray-200 rounded mb-3"></div>
          <div className="h-4 w-48 bg-gray-200 rounded"></div>
        </div>
      </div>
    </div>
  );
}

function CartModalContent({ cart, onClose }: { cart: CartApiQueryFragment | null; onClose: () => void }) {
  const optimisticCart = useOptimisticCart(cart);
  const { publish, shop } = useAnalytics();
  
  const cartHasItems = optimisticCart?.totalQuantity ? optimisticCart.totalQuantity > 0 : false;

  return (
    // Outer container for flex layout (header, scrollable content, footer) - Removed h-full
    <div className="flex flex-col flex-grow"> {/* Use flex-grow to fill container height up to max-h */}
      {/* Header - Sticky within this container */}
      <div className="sticky top-0 z-10 flex items-center justify-between py-4 px-5 border-b border-gray-200 bg-white shadow-sm">
        <div className="flex items-center gap-2">
          <ShoppingBag className="h-5 w-5 text-gray-700" /> 
          <h2 className="text-lg font-semibold text-gray-900">
            Carrito {cartHasItems ? `(${optimisticCart?.totalQuantity})` : ""}
          </h2>
        </div>
        <button
          className="p-2 rounded-full hover:bg-gray-100 text-gray-500 hover:text-gray-700 transition-colors duration-200"
          onClick={onClose}
          aria-label="Cerrar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Scrollable Content Area */}
      <div className="flex-1 overflow-y-auto"> {/* Keep flex-1 to take available space, overflow for scrolling */}
        {/* Empty Cart State */}
        {!cartHasItems && (
          // Removed min-height, added padding
          <div className="flex flex-col items-center justify-center p-8 text-center"> 
            {/* ... existing empty cart content ... */}
            <div className="bg-gradient-to-b from-gray-100 to-white p-6 rounded-full mb-6 shadow-inner border border-gray-200">
              <ShoppingBag className="h-12 w-12 text-gray-400" />
            </div>
            <h3 className="text-xl font-medium text-gray-900 mb-2">Tu carrito está vacío</h3>
            <p className="text-sm text-gray-500 mb-8 max-w-xs">
              Añade productos a tu carrito para comenzar tu pedido
            </p>
            <Link
              to="/collections/all"
              onClick={onClose}
              prefetch="intent"
              className="inline-flex items-center justify-center px-6 py-3 rounded-md shadow-md font-medium transition-all duration-200 bg-gradient-to-b from-[var(--color-navy)] to-[var(--color-navy-hover)] text-white hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 active:shadow-md"
            >
              Ver catálogo
              <ArrowRight className="ml-2 w-5 h-5" />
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
          {/* ... existing summary content ... */}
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
            </div>
            
            {/* Checkout Button */}
            <div className="pt-3">
              <Link
                to="/cart"
                onClick={onClose}
                prefetch="intent"
                className="block w-full bg-gradient-to-b from-[var(--color-golden)] to-[var(--color-golden-hover)] text-center py-3 px-4 rounded-md shadow-md hover:shadow-lg transition-all duration-200 font-medium text-gray-900 border border-[rgba(0,0,0,0.05)]"
              >
                Ver carrito
              </Link>
              
              {/* Note about minimum quantity */}
              <div className="mt-3 text-xs text-center text-gray-500">
                Recuerda: Mínimo {MIN_QUANTITY} unidades por producto para pedidos mayoristas
              </div>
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
  const meetMinQuantity = quantity >= MIN_QUANTITY;
  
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
      className="relative flex items-center justify-center p-2 rounded-md text-gray-600 hover:text-gray-900 bg-white/50 hover:bg-white/80 backdrop-blur-sm shadow-sm active:shadow-inner transition-all duration-200"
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
      <ShoppingBag className="h-5 w-5" aria-hidden="true" />
      {count !== null && count > 0 && (
        <span className="absolute -top-1 -right-1 inline-flex items-center justify-center w-5 h-5 text-xs font-medium leading-none text-red-100 bg-gradient-to-r from-red-600 to-red-500 rounded-full shadow-sm">
          {count}
        </span>
      )}
    </button>
  );
}