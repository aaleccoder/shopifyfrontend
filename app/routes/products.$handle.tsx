import { redirect, type LoaderFunctionArgs } from '@shopify/remix-oxygen';
import { useLoaderData, type MetaFunction, Link } from '@remix-run/react';
import {
  getSelectedProductOptions,
  Analytics,
  useOptimisticVariant,
  getProductOptions,
  getAdjacentAndFirstAvailableVariants,
  useSelectedOptionInUrlParam,
} from '@shopify/hydrogen';
import { ProductPrice } from '~/components/Products-Collections/ProductPrice';
import { ProductImage } from '~/components/Products-Collections/ProductImage';
import { ProductForm } from '~/components/Products-Collections/ProductForm';
import { redirectIfHandleIsLocalized } from '~/lib/redirect';
import { ChevronLeft, FacebookIcon, TwitterIcon, InstagramIcon, Share2Icon, Clock, Check, Shield, TruckIcon, Heart, Tag, Copy, MessageCircle, ShoppingCart, Plus, Minus } from 'lucide-react';
import { useState, useEffect, useRef, useCallback } from 'react';
import { AddToCartButton } from '~/components/Cart/AddToCartButton';
import { useCartModal } from '~/components/Cart/CartModal';
import { PRODUCT_QUERY } from '~/graphql/storefront/ProductQueries';
import { useToast } from '~/lib/toast';

// Constants for quantity picker
const MAX_QUANTITY = 50;

// Get minimum quantity from metafield or use default
const getMinQuantity = (product: any): number => {
  const minQuantityMetafield = product.metafields?.find(
    (field: any) => field?.key === "cantidad_m_nima_de_compra"
  );
  return minQuantityMetafield ? parseInt(minQuantityMetafield.value, 10) : 1;
};

// Meta function remains unchanged
export const meta: MetaFunction<typeof loader> = ({ data }) => {
  return [
    { title: `Grupo Loureiro | ${data?.product.title ?? ''}` },
    {
      rel: 'canonical',
      href: `/products/${data?.product.handle}`,
    },
  ];
};

// Loader functions remain unchanged
export async function loader(args: LoaderFunctionArgs) {
  const deferredData = loadDeferredData(args);
  const criticalData = await loadCriticalData(args);
  return { ...deferredData, ...criticalData };
}

async function loadCriticalData({
  context,
  params,
  request,
}: LoaderFunctionArgs) {
  const { handle } = params;
  const { storefront } = context;

  if (!handle) {
    throw new Error('Expected product handle to be defined');
  }

  const [{ product }] = await Promise.all([
    storefront.query(PRODUCT_QUERY, {
      variables: { handle, selectedOptions: getSelectedProductOptions(request) },
    }),
    // Add other queries here, so that they are loaded in parallel
  ]);

  if (!product?.id) {
    throw new Response(null, { status: 404 });
  }

  // The API handle might be localized, so redirect to the localized handle
  redirectIfHandleIsLocalized(request, { handle, data: product });

  return {
    product,
  };
}

function loadDeferredData({ context, params }: LoaderFunctionArgs) {
  return {};
}

export default function Product() {
  const { product } = useLoaderData<typeof loader>();
  const { openCart } = useCartModal();
  const { addToast } = useToast();
  
  // Add quantity state
  const minQuantity = getMinQuantity(product);
  const [quantity, setQuantity] = useState(minQuantity);
  const [inputValue, setInputValue] = useState(minQuantity.toString());
  const [error, setError] = useState<string | null>(null);
  
  // State for wishlist and copy to clipboard functionality
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [activeTab, setActiveTab] = useState('description');

  // Optimistically selects a variant with given available variant information
  const selectedVariant = useOptimisticVariant(
    product.selectedOrFirstAvailableVariant,
    getAdjacentAndFirstAvailableVariants(product),
  );

  // Sets the search param to the selected variant without navigation
  useSelectedOptionInUrlParam(selectedVariant.selectedOptions);

  // Get the product options array
  const productOptions = getProductOptions({
    ...product,
    selectedOrFirstAvailableVariant: selectedVariant,
  });

  // Handle quantity change
  const handleQuantityChange = useCallback((newQuantity: number) => {
    if (newQuantity > MAX_QUANTITY) {
      setQuantity(MAX_QUANTITY);
      setInputValue(MAX_QUANTITY.toString());
      setError(`Máximo ${MAX_QUANTITY} unidades permitidas`);
      setTimeout(() => setError(null), 2000);
      return;
    }
    
    if (newQuantity < getMinQuantity(product) || newQuantity > MAX_QUANTITY) {
      setError(`La cantidad debe estar entre ${getMinQuantity(product)} y ${MAX_QUANTITY}`);
      return;
    }

    setError(null);
    setQuantity(newQuantity);
    setInputValue(newQuantity.toString());
  }, []);

  // Handle manual input change
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const numValue = parseInt(value, 10);
    
    if (!isNaN(numValue)) {
      if (numValue > MAX_QUANTITY) {
        setError(`Máximo ${MAX_QUANTITY} unidades permitidas`);
        setTimeout(() => setError(null), 2000);
        return;
      }
      setError(null);
      setQuantity(numValue);
    }
    setInputValue(value);
  };

  // Handle input blur
  const handleInputBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const numValue = parseInt(inputValue, 10);
    if (isNaN(numValue) || numValue < getMinQuantity(product)) {
      handleQuantityChange(getMinQuantity(product));
    } else if (numValue > MAX_QUANTITY) {
      handleQuantityChange(MAX_QUANTITY);
    } else {
      handleQuantityChange(numValue);
    }
  };

  interface Metafield{ 
    id: string;
    key: string;
    namespace: string;
    value: string;
    name: string;
  }

  interface MetricData {
    value: number;
    unit: string;
  }

  // Handle keyboard input
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      (e.target as HTMLInputElement).blur();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      handleQuantityChange(Math.min(MAX_QUANTITY, quantity + 1));
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      handleQuantityChange(Math.max(getMinQuantity(product), quantity - 1));
    }
  };

  const decreaseQuantity = Math.max(getMinQuantity(product), quantity - 1);
  const increaseQuantity = Math.min(MAX_QUANTITY, quantity + 1);

  const { title, descriptionHtml, vendor, metafields } = product;

  const keysForMetafields = [
    "cantidad_m_nima_de_compra",
    "llegada",
    "condiciones_de_pago",
    "pa_s_de_origen",
    "nacionalizado",
    "peso",
    "volumen",
    "cantidad_de_productos_por_empaque",
    "tipo_de_empaque",
  ];

  const namesForMetafields = [
    "Cantidad mínima de compra",
    "Llegada",
    "Condiciones de pago",
    "País de origen",
    "Nacionalizado",
    "Peso",
    "Volumen",
    "Cantidad de productos por empaque",
    "Tipo de empaque",
  ];

  const mappedMetafields = keysForMetafields.map((key, index) => {
    const metafield = metafields?.filter(Boolean).find((field: Metafield) => field?.key === key);
    if (metafield) {
      let displayValue = metafield.value;
      
      // Try to parse JSON values for volume and weight
      if (metafield.key === "volumen" || metafield.key === "peso") {
        try {
          const metricData = JSON.parse(metafield.value) as MetricData;
          displayValue = `${metricData.value} ${metricData.unit}`;
        } catch (e) {
          // If parsing fails, use the original value
          console.error(`Error parsing ${metafield.key} data:`, e);
        }
      }

      // Convert boolean value to Sí/No for nacionalizado field
      if (metafield.key === "nacionalizado") {
        displayValue = metafield.value.toLowerCase() === "true" ? "Sí" : "No";
      }

      return {
        ...metafield,
        value: displayValue,
        name: namesForMetafields[index],
      };
    }
    return null;
  }).filter(Boolean);

  const combinedMetafields = [
    ...mappedMetafields,
    ...metafields?.filter(Boolean).filter((field: Metafield) => !keysForMetafields.includes(field.key)) || []
  ];

  // Calculate discount after selectedVariant is defined
  const hasDiscount = selectedVariant?.compareAtPrice && 
    parseFloat(selectedVariant.compareAtPrice.amount) > parseFloat(selectedVariant.price.amount);
  
  const discountPercentage = hasDiscount
    ? Math.round(
        (1 - parseFloat(selectedVariant.price.amount) / parseFloat(selectedVariant.compareAtPrice!.amount)) * 100
      )
    : 0;

  // Function to copy product URL to clipboard
  const copyToClipboard = () => {
    navigator.clipboard.writeText(window.location.href);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  // Function to toggle wishlist
  const toggleWishlist = () => {
    setIsWishlisted(!isWishlisted);
  };




  // Generate social sharing URLs
  const facebookShareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`;
  const twitterShareUrl = `https://twitter.com/intent/tweet?url=${encodeURIComponent(window.location.href)}&text=${encodeURIComponent(title)}`;
  const instagramShareUrl = `https://www.instagram.com/?url=${encodeURIComponent(window.location.href)}`;

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 bg-gray-50/50">
      {/* Breadcrumbs with skeuomorphic styling */}
      <div className="mb-6">
        <nav className="flex items-center space-x-2 text-sm text-gray-600">
          <Link 
            to="/" 
            className="hover:text-gray-900"
          >
            Inicio
          </Link>
          <span className="mx-2">/</span>
          <Link 
            to="/collections/all" 
            className="hover:text-gray-900"
          >
            Productos
          </Link>
          <span className="mx-2">/</span>
          <span className="text-gray-900 font-medium">{title}</span>
        </nav>
      </div>

      <div className="bg-gradient-to-b from-white to-gray-50 rounded-xl shadow-md overflow-hidden border border-gray-100">
        {/* Product layout with skeuomorphic design */}
        <div className="product grid grid-cols-1 md:grid-cols-2 gap-8 p-6">
          {/* Left: Product Image with skeuomorphic frame */}
          <div className="space-y-6">
            {/* Image Gallery */}
            <div className="product-image-container relative rounded-lg overflow-hidden bg-white p-4 shadow-inner border border-gray-100">
              <div className="absolute inset-0 pointer-events-none shadow-inner rounded-lg"></div>
              <div className="relative rounded-lg overflow-hidden shadow-lg transform transition-transform duration-300 hover:scale-[1.01]">
                {/* Sale badge - Moved above image */}
                {hasDiscount && (
                  <div className="absolute top-4 left-4 z-10 bg-gradient-to-r from-red-500 to-red-600 text-white text-sm font-bold px-3 py-1 rounded-full shadow-[0_2px_8px_rgba(220,38,38,0.18),inset_0_1px_0_rgba(255,255,255,0.2)] border border-white/30">
                    {discountPercentage}% OFF
                  </div>
                )}
                
                <div className="relative">
                  <ProductImage image={selectedVariant?.image} />
                </div>
                
                {!selectedVariant?.availableForSale && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-[2px] z-20">
                    <span className="px-4 py-2 bg-white/90 text-gray-900 font-medium rounded-md shadow-md">
                      No disponible
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right: Product Info with tactile elements */}
          <div className="product-main flex flex-col gap-6">
            {/* Vendor badge */}
            {vendor && (
              <div className="inline-flex items-center self-start px-3 py-1 bg-gradient-to-r from-[var(--color-info)] to-[var(--color-info)]/70 text-[var(--color-navy)] text-sm font-medium rounded-full shadow-sm">
                {vendor}
              </div>
            )}

            {/* Title with subtle 3D effect */}
            <h1 className="text-3xl sm:text-4xl font-bold text-[var(--color-text-dark)] drop-shadow-sm">{title}</h1>
            
            {/* Reviews preview
            <div className="flex items-center gap-2">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <svg key={i} className={`w-4 h-4 ${i < 4 ? "text-yellow-400" : "text-gray-300"}`} aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 22 20">
                    <path d="M20.924 7.625a1.523 1.523 0 0 0-1.238-1.044l-5.051-.734-2.259-4.577a1.534 1.534 0 0 0-2.752 0L7.365 5.847l-5.051.734A1.535 1.535 0 0 0 1.463 9.2l3.656 3.563-.863 5.031a1.532 1.532 0 0 0 2.226 1.616L11 17.033l4.518 2.375a1.534 1.534 0 0 0 2.226-1.617l-.863-5.03L20.537 9.2a1.523 1.523 0 0 0 .387-1.575Z"/>
                  </svg>
                ))}
              </div>
              <span className="text-sm text-gray-600">4.2 (28 reseñas)</span>
              <button className="text-sm text-blue-600 hover:underline flex items-center gap-1">
                <MessageCircle size={14} />
                <span>Escribir reseña</span>
              </button>
            </div> */}
            
            {/* Price with enhanced styling */}
            <div className="bg-white/70 backdrop-blur-sm rounded-lg p-4 shadow-sm border border-gray-100">
              <div className="flex items-baseline gap-2">
                <ProductPrice
                  price={selectedVariant?.price}
                  compareAtPrice={selectedVariant?.compareAtPrice}
                />
                
              </div>
              
              {/* Stock status */}
              <div className="mt-2 flex items-center gap-1 text-sm">
                {selectedVariant?.availableForSale ? (
                  <>
                    <Check size={16} className="text-green-500" />
                    <span className="text-green-700 font-medium">En stock</span>
                    <span className="text-gray-500 ml-1">- Envío en 24 horas</span>
                  </>
                ) : (
                  <>
                    <Clock size={16} className="text-amber-500" />
                    <span className="text-amber-700 font-medium">Sin stock</span>
                    <span className="text-gray-500 ml-1">- Consulta disponibilidad</span>
                  </>
                )}
              </div>
            </div>

            {/* Limited time offer */}
            {hasDiscount && (
              <div className="bg-gradient-to-r from-amber-50 to-amber-100 rounded-lg p-4 border border-amber-200 shadow-sm">
                <div className="flex items-center gap-2">
                  <Clock size={18} className="text-amber-600" />
                  <p className="text-sm font-medium text-amber-800">¡Oferta por tiempo limitado!</p>
                </div>
              </div>
            )}
            
            {/* Promo code
            <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100">
              <div className="flex flex-col space-y-2">
                <label htmlFor="coupon" className="text-sm font-medium text-gray-700">
                  Cupón de descuento
                </label>
                <div className="flex">
                  <input 
                    type="text" 
                    id="coupon" 
                    placeholder="Ingresa tu código" 
                    className="flex-grow px-4 py-2 border border-gray-300 rounded-l-lg shadow-inner bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[var(--color-navy)] text-sm"
                  />
                  <button className="px-4 py-2 bg-gradient-to-b from-[var(--color-navy)] to-[var(--color-navy-hover)] text-white rounded-r-lg shadow-sm hover:shadow transition-shadow duration-200">
                    Aplicar
                  </button>
                </div>
                <div className="text-xs text-gray-500 flex items-center gap-1">
                  <Tag size={12} />
                  <span>Usa el código "WELCOME15" para un 15% de descuento en tu primera compra</span>
                </div>
              </div>
            </div> */}
            
            <div className="mt-6">
              <div className="flex border-b border-gray-200">
                <button
                  onClick={() => setActiveTab('description')}
                  className="px-4 py-2 text-sm font-medium border-b-2 border-[var(--color-navy)] text-[var(--color-navy)]"
                >
                  Descripción
                </button>
              </div>
              {/* Tab content - only description */}
              <div className="py-4">
                <div className="prose prose-sm max-w-none text-gray-500">
                  <div dangerouslySetInnerHTML={{ __html: descriptionHtml }} />
                </div>
              </div>
              <div className="py-4">
                <div className="prose prose-sm max-w-none text-gray-500">
                    {combinedMetafields
                    .filter((metafield: any) => metafield !== null)
                    .map((metafield: any) => (
                      <div key={metafield.id} className="flex items-center gap-2">
                      <span className="text-sm font-medium text-gray-700">{metafield.name}:</span>
                      <span className="text-sm text-gray-500">{metafield.value}</span>
                      </div>
                    ))}
                </div>
              </div>
            </div>
            
            {/* Add Quantity Picker before Add to Cart button */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-gray-700">
                Cantidad
              </label>
              <div className="flex items-center">
                <div className="relative flex items-center border border-gray-200 rounded-lg shadow-sm bg-gradient-to-b from-white to-gray-50">
                  {error && (
                    <div className="absolute -top-8 left-0 right-0 text-center">
                      <span className="bg-red-50 text-red-600 text-xs font-medium px-2 py-1 rounded-md border border-red-100 shadow-sm">
                        {error}
                      </span>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => handleQuantityChange(decreaseQuantity)}
                    disabled={quantity <= getMinQuantity(product)}
                    className={`p-2 text-sm transition-all duration-200 hover:shadow-inner active:shadow-inner active:bg-gray-100
                      ${quantity <= getMinQuantity(product)
                        ? "text-gray-300 cursor-not-allowed bg-gray-50" 
                        : "text-gray-700 hover:bg-gray-50 active:bg-gray-100"}`}
                    aria-label="Disminuir cantidad"
                  >
                    <Minus className="h-4 w-4" />
                  </button>

                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={2}
                    value={inputValue}
                    onChange={handleInputChange}
                    onBlur={handleInputBlur}
                    onKeyDown={handleKeyDown}
                    className="w-16 h-10 text-center text-gray-800 font-medium bg-white border-x border-gray-200 shadow-inner focus:outline-none focus:ring-2 focus:ring-[var(--color-navy)] focus:ring-opacity-50 transition-all duration-200"
                    min={getMinQuantity(product)}
                    max={MAX_QUANTITY}
                    aria-label="Cantidad"
                  />

                  <button
                    type="button"
                    onClick={() => handleQuantityChange(increaseQuantity)}
                    disabled={quantity >= MAX_QUANTITY}
                    className={`p-2 text-sm transition-all duration-200 hover:shadow-inner active:shadow-inner active:bg-gray-100
                      ${quantity >= MAX_QUANTITY
                        ? "text-gray-300 cursor-not-allowed bg-gray-50" 
                        : "text-gray-700 hover:bg-gray-50 active:bg-gray-100"}`}
                    aria-label="Aumentar cantidad"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Bottom actions */}
            <div className="sticky bottom-0 mt-6 bg-white rounded-lg shadow-md border border-gray-200 p-4">
              <div className="flex flex-col sm:flex-row gap-3">
                {/* Consolidated Add to Cart button with quantity */}
                <div className="flex-1">
                  <AddToCartButton
                    disabled={!selectedVariant || !selectedVariant.availableForSale}
                    onClick={() => {
                      openCart();
                      // Add toast notification
                      if (selectedVariant?.availableForSale) {
                        addToast('success', `${quantity} ${quantity === 1 ? 'unidad' : 'unidades'} de ${product.title} ${quantity === 1 ? 'añadida' : 'añadidas'} al carrito`);
                      }
                    }}
                    lines={
                      selectedVariant
                        ? [
                          {
                            merchandiseId: selectedVariant.id,
                            quantity,
                            selectedVariant,
                          },
                        ]
                        : []
                    }
                  >
                    {selectedVariant?.availableForSale ?
                      <div className='w-full px-4 py-3 bg-gradient-to-b from-[var(--color-golden)] to-[var(--color-golden-hover)] text-slate-900 rounded-md font-semibold shadow-md hover:shadow-lg transition-shadow duration-200 flex items-center justify-center gap-2'>
                        <ShoppingCart size={20} />
                        Añadir al carrito
                      </div>
                      :
                      <div className='w-full px-4 py-3 bg-gray-200 text-gray-500 rounded-md font-semibold flex items-center justify-center gap-2 cursor-not-allowed'>
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="feather feather-slash"><circle cx="12" cy="12" r="10"></circle><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"></line></svg>
                        No disponible
                      </div>
                    }
                  </AddToCartButton>
                </div>
              </div>
            </div>
            
            {/* Social sharing */}
            <div className="flex items-center gap-4 text-sm text-gray-500">
              <span>Compartir:</span>
              <div className="flex gap-2">
                <a href={facebookShareUrl} target="_blank" rel="noopener noreferrer" className="p-2 bg-blue-100 text-blue-600 rounded-full hover:bg-blue-600 hover:text-white transition-colors">
                  <FacebookIcon size={16} />
                </a>
                <a href={twitterShareUrl} target="_blank" rel="noopener noreferrer" className="p-2 bg-sky-100 text-sky-600 rounded-full hover:bg-sky-600 hover:text-white transition-colors">
                  <TwitterIcon size={16} />
                </a>
                <a href={instagramShareUrl} target="_blank" rel="noopener noreferrer" className="p-2 bg-pink-100 text-pink-600 rounded-full hover:bg-pink-600 hover:text-white transition-colors">
                  <InstagramIcon size={16} />
                </a>
                <button
                  onClick={copyToClipboard}
                  className="relative p-2 bg-gray-100 text-gray-600 rounded-full hover:bg-gray-600 hover:text-white transition-colors"
                  aria-label="Share product link"
                >
                  {isCopied ? (
                    <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-green-500 text-white text-xs py-1 px-2 rounded-md shadow-md">
                      ¡Enlace copiado!
                    </div>
                  ) : null}
                  {isCopied ? <Check size={16} className="text-green-600" /> : <Copy size={16} />}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Analytics (unchanged) */}
      <Analytics.ProductView
        data={{
          products: [
            {
              id: product.id,
              title: product.title,
              price: selectedVariant?.price.amount || '0',
              vendor: product.vendor,
              variantId: selectedVariant?.id || '',
              variantTitle: selectedVariant?.title || '',
              quantity: 1,
            },
          ],
        }}
      />
    </div>
  );
}
