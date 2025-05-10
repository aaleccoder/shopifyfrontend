import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import productTranslations from '../locales/products';

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    fallbackLng: 'es',
    debug: process.env.NODE_ENV === 'development',
    
    interpolation: {
      escapeValue: false,
    },
    
    resources: {
      es: {
        translation: {
          footer: {
            title: "Pie de página",
            newsletter: {
              success: "¡Gracias por suscribirte!",
              error: "Ocurrió un error. Inténtalo de nuevo."
            },
            brand: {
              name: "Grupo Loureiro",
              logo_alt: "Grupo Loureiro Isotipo",
              description: "Tu tienda de confianza de productos mayoristas, ofreciendo calidad y variedad en nuestro catálogo completo."
            },
            strengths: {
              title: "Nuestras Fortalezas",
              production: "Especialistas en producción y distribución de alimentos de primera calidad para industrias Avícola, Ganadera y Láctea",
              international: "Empresa familiar con presencia internacional: desde Cuba hasta Europa, con operaciones en EE. UU. y Panamá",
              technology: "Equipamiento tecnológico de vanguardia y servicios de transferencia tecnológica industrial"
            },
            contact: {
              title: "Contacto",
              address: "Calle 12 No. 505 entre 5ta y 7ma. Miramar, Playa. La Habana",
              whatsapp_tooltip: "Llamar o abrir en WhatsApp",
              phone_tooltip: "Llamar al número"
            },
            copyright: "© {{year}} Grupo Loureiro S.R.L. Todos los derechos reservados.",
            privacy_policy: "Privacidad"
          },
          collections: {
            filters: {
              title: 'Filtros',
              mobileTitle: 'Filtros',
              loading: 'Cargando filtros...',
              apply: 'Aplicar filtros',
              clear: 'Limpiar filtros',
              clearAll: 'Limpiar todos',
              activeFilters: 'Filtros activos'
            },
            sort: {
              label: 'Ordenar por',
              options: {
                relevance: 'Relevancia',
                priceLowToHigh: 'Precio: Menor a mayor',
                priceHighToLow: 'Precio: Mayor a menor'
              }
            },
            priceRange: {
              title: 'Rango de precio',
              min: 'Precio mínimo',
              max: 'Precio máximo'
            },
            products: {
              total: '{{count}} productos',
              loading: 'Cargando más productos...',
              endOfList: 'Has llegado al final de la lista'
            },
            product: {
              sale: 'Oferta',
              soldOut: 'Agotado',
              inCart: 'en carrito',
              addToCart: 'Añadir al carrito',
              updateCart: 'Actualizar carrito',
              maxQuantity: 'Máximo {{max}} unidades permitidas',
              minQuantity: 'Mínimo {{min}} unidad requerida',
              minQuantityPlural: 'Mínimo {{min}} unidades requeridas'
            }
          }
        }
      },
      en: {
        translation: {
          footer: {
            title: "Footer",
            newsletter: {
              success: "Thank you for subscribing!",
              error: "An error occurred. Please try again."
            },
            brand: {
              name: "Grupo Loureiro",
              logo_alt: "Grupo Loureiro Isotype",
              description: "Your trusted wholesale products store, offering quality and variety in our complete catalog."
            },
            strengths: {
              title: "Our Strengths",
              production: "Specialists in production and distribution of premium quality food for Poultry, Livestock and Dairy industries",
              international: "Family business with international presence: from Cuba to Europe, with operations in the USA and Panama",
              technology: "Cutting-edge technological equipment and industrial technology transfer services"
            },
            contact: {
              title: "Contact",
              address: "12th Street No. 505 between 5th and 7th. Miramar, Playa. Havana",
              whatsapp_tooltip: "Call or open in WhatsApp",
              phone_tooltip: "Call the number"
            },
            copyright: "© {{year}} Grupo Loureiro S.R.L. All rights reserved.",
            privacy_policy: "Privacy"
          },
          collections: {
            filters: {
              title: 'Filters',
              mobileTitle: 'Filters',
              loading: 'Loading filters...',
              apply: 'Apply filters',
              clear: 'Clear filters',
              clearAll: 'Clear all',
              activeFilters: 'Active filters'
            },
            sort: {
              label: 'Sort by',
              options: {
                relevance: 'Relevance',
                priceLowToHigh: 'Price: Low to high',
                priceHighToLow: 'Price: High to low'
              }
            },
            priceRange: {
              title: 'Price range',
              min: 'Min price',
              max: 'Max price'
            },
            products: {
              total: '{{count}} products',
              loading: 'Loading more products...',
              endOfList: 'You\'ve reached the end of the list'
            },
            product: {
              sale: 'Sale',
              soldOut: 'Sold out',
              inCart: 'in cart',
              addToCart: 'Add to cart',
              updateCart: 'Update cart',
              maxQuantity: 'Maximum {{max}} units allowed',
              minQuantity: 'Minimum {{min}} unit required',
              minQuantityPlural: 'Minimum {{min}} units required'
            }
          }
        }
      }
    }
  });

export default i18n;
