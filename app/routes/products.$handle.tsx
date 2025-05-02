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
import { ProductPrice } from '~/components/ProductPrice';
import { ProductImage } from '~/components/ProductImage';
import { ProductForm } from '~/components/ProductForm';
import { redirectIfHandleIsLocalized } from '~/lib/redirect';
import { ChevronLeft, FacebookIcon, TwitterIcon, InstagramIcon, Share2Icon, Clock, Check, Shield, TruckIcon, Heart, Tag, Copy, MessageCircle } from 'lucide-react';
import { useState } from 'react';
import { AddToCartButton } from '~/components/AddToCartButton';
import { useAside } from '~/components/Aside';

// Meta function remains unchanged
export const meta: MetaFunction<typeof loader> = ({ data }) => {
  return [
    { title: `Hydrogen | ${data?.product.title ?? ''}` },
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
  const { open } = useAside();
  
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

  const { title, descriptionHtml, vendor } = product;
  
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
                <ProductImage image={selectedVariant?.image} />
                
                {/* Sale badge */}
                {hasDiscount && (
                  <div className="absolute top-4 left-4 bg-gradient-to-r from-red-500 to-red-600 text-white text-sm font-bold px-3 py-1 rounded-full shadow-md">
                    {discountPercentage}% OFF
                  </div>
                )}
                
                {!selectedVariant?.availableForSale && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm">
                    <span className="px-4 py-2 bg-white/90 text-gray-900 font-medium rounded-md shadow-md">
                      No disponible
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Thumbnails Row - Could be implemented with additional product images */}
            <div className="hidden md:flex gap-2 justify-center">
              {[...Array(4)].map((_, i) => (
                <div 
                  key={i} 
                  className="w-16 h-16 rounded-md bg-white p-1 shadow-sm border border-gray-200 overflow-hidden cursor-pointer hover:border-gray-400 transition-colors"
                >
                  <ProductImage image={selectedVariant?.image} />
                </div>
              ))}
            </div>
            
            {/* Shipping Info Cards */}
            <div className="grid grid-cols-2 gap-4 mt-8">
              <div className="bg-white rounded-lg p-3 shadow-sm border border-gray-100 flex items-center gap-3">
                <div className="p-2 bg-green-50 rounded-full">
                  <TruckIcon size={18} className="text-green-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">Envío Gratis</p>
                  <p className="text-xs text-gray-500">En pedidos +$100</p>
                </div>
              </div>
              <div className="bg-white rounded-lg p-3 shadow-sm border border-gray-100 flex items-center gap-3">
                <div className="p-2 bg-blue-50 rounded-full">
                  <Shield size={18} className="text-blue-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">Garantía</p>
                  <p className="text-xs text-gray-500">30 días de garantía</p>
                </div>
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
            
            {/* Reviews preview */}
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
            </div>
            
            {/* Price with enhanced styling */}
            <div className="bg-white/70 backdrop-blur-sm rounded-lg p-4 shadow-sm border border-gray-100">
              <div className="flex items-baseline gap-2">
                <ProductPrice
                  price={selectedVariant?.price}
                  compareAtPrice={selectedVariant?.compareAtPrice}
                />
                
                {hasDiscount && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800">
                    Ahorra {discountPercentage}%
                  </span>
                )}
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
                <div className="mt-2 flex items-center justify-between">
                  <div className="text-xs text-amber-700">Termina en:</div>
                  <div className="grid grid-flow-col gap-1 text-center auto-cols-max">
                    <div className="flex flex-col p-1 bg-white rounded-md text-amber-800 shadow-inner">
                      <span className="font-mono text-xs">01</span>
                      <span className="text-[10px]">Días</span>
                    </div>
                    <div className="flex flex-col p-1 bg-white rounded-md text-amber-800 shadow-inner">
                      <span className="font-mono text-xs">12</span>
                      <span className="text-[10px]">Hrs</span>
                    </div>
                    <div className="flex flex-col p-1 bg-white rounded-md text-amber-800 shadow-inner">
                      <span className="font-mono text-xs">44</span>
                      <span className="text-[10px]">Min</span>
                    </div>
                    <div className="flex flex-col p-1 bg-white rounded-md text-amber-800 shadow-inner">
                      <span className="font-mono text-xs">19</span>
                      <span className="text-[10px]">Seg</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Product options with skeuomorphic elements */}
            <div className="bg-white rounded-lg p-5 shadow-sm border border-gray-100">
              <h3 className="font-semibold text-gray-900 mb-3">Opciones del producto</h3>
              <ProductForm
                productOptions={productOptions}
                selectedVariant={selectedVariant}
              />
            </div>
            
            {/* Promo code */}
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
            </div>
            
            {/* Tabs for Description, Specs, Shipping */}
            <div className="mt-6">
              <div className="flex border-b border-gray-200">
                <button
                  onClick={() => setActiveTab('description')}
                  className={`px-4 py-2 text-sm font-medium ${activeTab === 'description' 
                    ? 'border-b-2 border-[var(--color-navy)] text-[var(--color-navy)]' 
                    : 'text-gray-500 hover:text-gray-700'}`}
                >
                  Descripción
                </button>
                <button
                  onClick={() => setActiveTab('specs')}
                  className={`px-4 py-2 text-sm font-medium ${activeTab === 'specs' 
                    ? 'border-b-2 border-[var(--color-navy)] text-[var(--color-navy)]' 
                    : 'text-gray-500 hover:text-gray-700'}`}
                >
                  Especificaciones
                </button>
                <button
                  onClick={() => setActiveTab('shipping')}
                  className={`px-4 py-2 text-sm font-medium ${activeTab === 'shipping' 
                    ? 'border-b-2 border-[var(--color-navy)] text-[var(--color-navy)]' 
                    : 'text-gray-500 hover:text-gray-700'}`}
                >
                  Envío
                </button>
              </div>
              
              {/* Tab content */}
              <div className="py-4">
                {activeTab === 'description' && (
                  <div className="prose prose-sm max-w-none text-gray-500">
                    <div dangerouslySetInnerHTML={{ __html: descriptionHtml }} />
                  </div>
                )}
                
                {activeTab === 'specs' && (
                  <div className="text-gray-500 text-sm">
                    <table className="min-w-full divide-y divide-gray-200">
                      <tbody className="divide-y divide-gray-200">
                        {selectedVariant?.sku && (
                          <tr>
                            <td className="px-2 py-3 font-medium">SKU</td>
                            <td className="px-2 py-3">{selectedVariant.sku}</td>
                          </tr>
                        )}
                        <tr>
                          <td className="px-2 py-3 font-medium">Categoría</td>
                          <td className="px-2 py-3">Productos</td>
                        </tr>
                        <tr>
                          <td className="px-2 py-3 font-medium">Marca</td>
                          <td className="px-2 py-3">{vendor || 'N/A'}</td>
                        </tr>
                        <tr>
                          <td className="px-2 py-3 font-medium">Peso</td>
                          <td className="px-2 py-3">0.5 kg</td>
                        </tr>
                        <tr>
                          <td className="px-2 py-3 font-medium">Dimensiones</td>
                          <td className="px-2 py-3">10 × 10 × 10 cm</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                )}
                
                {activeTab === 'shipping' && (
                  <div className="text-gray-500 text-sm space-y-4">
                    <p>Enviamos a toda Cuba. Los tiempos de entrega varían según la ubicación:</p>
                    <ul className="list-disc pl-5 space-y-2">
                      <li>La Habana: 1-2 días hábiles</li>
                      <li>Otras provincias: 3-5 días hábiles</li>
                    </ul>
                    <p>El costo de envío se calcula en base al peso y destino. Envío gratuito en compras superiores a $100.</p>
                  </div>
                )}
              </div>
            </div>
            
            {/* Bottom actions */}
            <div className="sticky bottom-0 mt-6 bg-white rounded-lg shadow-md border border-gray-200 p-4">
              <div className="flex flex-col sm:flex-row gap-3">
                {/* Add to cart button moved here */}
                <div className="flex-1">
                  <AddToCartButton
                    disabled={!selectedVariant || !selectedVariant.availableForSale}
                    onClick={() => {
                      open('cart');
                    }}
                    lines={
                      selectedVariant
                        ? [
                          {
                            merchandiseId: selectedVariant.id,
                            quantity: 1,
                            selectedVariant,
                          },
                        ]
                        : []
                    }
                  >
                    {selectedVariant?.availableForSale ?
                      <div className='w-full px-4 py-3 bg-gradient-to-b from-[var(--color-golden)] to-[var(--color-golden-hover)] text-slate-900 rounded-md font-semibold shadow-md hover:shadow-lg transition-shadow duration-200 flex items-center justify-center gap-2'>
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="feather feather-shopping-bag"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 0 1-8 0"></path></svg>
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
                
                {/* Wishlist button */}
                <button
                  onClick={toggleWishlist}
                  className={`p-3 rounded-md border ${isWishlisted 
                    ? 'bg-pink-50 border-pink-200 text-pink-600' 
                    : 'bg-white border-gray-200 text-gray-400 hover:text-pink-600 hover:border-pink-200'} 
                    shadow-sm transition-colors duration-200`}
                  aria-label="Add to wishlist"
                >
                  <Heart size={20} fill={isWishlisted ? "currentColor" : "none"} />
                </button>
                
                {/* Share button */}
                <button
                  onClick={copyToClipboard}
                  className="p-3 rounded-md bg-white border border-gray-200 text-gray-400 hover:text-blue-600 hover:border-blue-200 shadow-sm transition-colors duration-200"
                  aria-label="Share product"
                >
                  {isCopied ? <Check size={20} className="text-green-600" /> : <Copy size={20} />}
                </button>
              </div>
            </div>
            
            {/* Social sharing */}
            <div className="flex items-center gap-4 text-sm text-gray-500">
              <span>Compartir:</span>
              <div className="flex gap-2">
                <a href="#" className="p-2 bg-blue-100 text-blue-600 rounded-full hover:bg-blue-600 hover:text-white transition-colors">
                  <FacebookIcon size={16} />
                </a>
                <a href="#" className="p-2 bg-sky-100 text-sky-600 rounded-full hover:bg-sky-600 hover:text-white transition-colors">
                  <TwitterIcon size={16} />
                </a>
                <a href="#" className="p-2 bg-pink-100 text-pink-600 rounded-full hover:bg-pink-600 hover:text-white transition-colors">
                  <InstagramIcon size={16} />
                </a>
                <a href="#" className="p-2 bg-gray-100 text-gray-600 rounded-full hover:bg-gray-600 hover:text-white transition-colors">
                  <Share2Icon size={16} />
                </a>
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

// GraphQL fragments remain unchanged
const PRODUCT_VARIANT_FRAGMENT = `#graphql
  fragment ProductVariant on ProductVariant {
    availableForSale
    compareAtPrice {
      amount
      currencyCode
    }
    id
    image {
      __typename
      id
      url
      altText
      width
      height
    }
    price {
      amount
      currencyCode
    }
    product {
      title
      handle
    }
    selectedOptions {
      name
      value
    }
    sku
    title
    unitPrice {
      amount
      currencyCode
    }
  }
` as const;

const PRODUCT_FRAGMENT = `#graphql
  fragment Product on Product {
    id
    title
    vendor
    handle
    descriptionHtml
    description
    encodedVariantExistence
    encodedVariantAvailability
    options {
      name
      optionValues {
        name
        firstSelectableVariant {
          ...ProductVariant
        }
        swatch {
          color
          image {
            previewImage {
              url
            }
          }
        }
      }
    }
    selectedOrFirstAvailableVariant(selectedOptions: $selectedOptions, ignoreUnknownOptions: true, caseInsensitiveMatch: true) {
      ...ProductVariant
    }
    adjacentVariants (selectedOptions: $selectedOptions) {
      ...ProductVariant
    }
    seo {
      description
      title
    }
  }
  ${PRODUCT_VARIANT_FRAGMENT}
` as const;

const PRODUCT_QUERY = `#graphql
  query Product(
    $country: CountryCode
    $handle: String!
    $language: LanguageCode
    $selectedOptions: [SelectedOptionInput!]!
  ) @inContext(country: $country, language: $language) {
    product(handle: $handle) {
      ...Product
    }
  }
  ${PRODUCT_FRAGMENT}
` as const;
