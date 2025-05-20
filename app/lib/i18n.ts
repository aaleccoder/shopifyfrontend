import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

const resources = {
  en: {
    translation: {
      "collections": {
        "meta": {
          "title": "Product Catalog | Grupo Loureiro"
        },
        "catalog": "Catalog",
        "sort": {
          "label": "Sort by",
          "options": {
            "relevance": "Relevance",
            "priceLowToHigh": "Price: Low to High",
            "priceHighToLow": "Price: High to Low"
          }
        },
        "filters": {
          "title": "Filters",
          "apply": "Apply",
          "clear": "Clear",
          "clearAll": "Clear All",
          "appliedFilters": "Applied Filters",
          "activeFilters": "Active Filters",
          "loading": "Applying filters...",
          "mobileTitle": "Filter Products",
          "close": "Close Filters",
          "filterBy": "Filter by",
          "filtersButton": "Filters",
          "noFilters": {
            "description": "No filters available for this collection"
          },
          "priceRange": {
            "title": "Price Range",
            "min": "Min Price",
            "max": "Max Price",
            "from": "From",
            "to": "To",
            "apply": "Apply"
          }
        },
        "products": {
          "total": "products",
          "endOfList" : "End of list",
        },
        "product": {
          "maxQuantity": "Maximum {{max}} units allowed",
          "minQuantity": "Minimum {{min}} unit required",
          "minQuantityPlural": "Minimum {{min}} units required",
          "sale": "Sale",
          "unit": "unit",
          "units": "units",
          "of": "of",
          "addedSingular": "added to cart",
          "addedPlural": "added to cart",
          "updatedSingular": "updated in cart",
          "updatedPlural": "updated in cart",
          "addToCart": "Add to cart",
          "updateCart": "Update cart",
          "addToCartError": "Could not add to cart. Please try again.",
          "inCart": "in cart",
          "viewDetails": "View details"
        }
      },
      "recommendedProducts": "Recommended Products",
      "mightInterestYou": "You might be interested in these products",
      "heroSlider": {
        "title1": "Who Are We?",
        "description1": "We are a leading food production and distribution company with solid expertise in technology transfer for the industrial and energy sectors. We specialize in supplying essential raw materials for industry and production, and have authorized distribution of innovative products across various sectors, always committed to excellence and our clients' growth.",
        "buttonText1": "Shop Now",
        "title2": "About Us",
        "description2": "We are a Cuban family business established since 2008, founded with 100% private capital. Over the years, we have grown with an innovative vision and a strong commitment to quality, offering reliable and personalized solutions that bring real value to our customers across different sectors.",
        "buttonText2": "Shop Now",
        "ariaLabels": {
          "previousSlide": "Previous slide",
          "nextSlide": "Next slide",
          "goToSlide": "Go to slide"
        }
      },
      "cart": {
        "title": "Cart",
        "emptyState": "Your cart is empty",
        "emptyStateMessage": "Add products to your cart to start your order",
        "shopNow": "Shop Now",
        "continueShopping": "Continue Shopping",
        "subtotal": "Subtotal",
        "taxes": "Taxes",
        "shipping": "Shipping",
        "total": "Total",
        "checkout": "Proceed to Checkout",
        "viewCart": "View Cart",
        "remove": "Remove from cart",
        "update": "Update quantity",
        "increase": "Increase quantity",
        "decrease": "Decrease quantity",
        "quantity": {
          "label": "Quantity",
          "perUnit": "Price per unit",
          "min": "Minimum {{min}} unit required",
          "minPlural": "Minimum {{min}} units required",
          "max": "Maximum {{max}} units allowed",
          "range": "Quantity must be between {{min}} and {{max}}"
        },
        "close": "Close",
        "info": {
          "shipping": "Shipping costs not included",
          "deliveryTime": "Estimated delivery time: 24-48h business days",
          "freeShipping": "Free shipping on orders over €1000"
        }
      },
      "common": {
        "home": "Home"
      },
      "footer": {
        "title": "Footer",
        "newsletter": {
          "success": "Thank you for subscribing!",
          "error": "An error occurred. Please try again."
        },
        "brand": {
          "name": "Grupo Loureiro",
          "logo_alt": "Grupo Loureiro Isotype",
          "description": "Your trusted wholesale products store, offering quality and variety in our complete catalog."
        },
        "strengths": {
          "title": "Our Strengths",
          "production": "Specialists in production and distribution of premium quality food for Poultry, Livestock and Dairy industries",
          "international": "Family business with international presence: from Cuba to Europe, with operations in the USA and Panama",
          "technology": "Cutting-edge technological equipment and industrial technology transfer services"
        },
        "contact": {
          "title": "Contact",
          "address": "12th Street No. 505 between 5th and 7th. Miramar, Playa. Havana",
          "whatsapp_tooltip": "Call or open in WhatsApp",
          "phone_tooltip": "Call the number"
        },
        "copyright": "© {{year}} Grupo Loureiro S.R.L. All rights reserved.",
        "privacy_policy": "Privacy"
      },
      "products": {
        "grid": {
          "noResults": {
            "title": "No products found",
            "description": "Try adjusting your filters or search for a different term."
          },
          "results": {
            "oneProduct": "{{count}} product found",
            "manyProducts": "{{count}} products found",
            "inCollection": {
              "one": " in the collection:",
              "many": " in the collections:"
            }
          }
        }
      },
      "account": {
        "welcome": {
          "withName": "Welcome, {{name}}!",
          "default": "Welcome to your account"
        },
        "details": "Account Details",
        "manageAccount": "Manage your account information, orders, and addresses.",
        "menu": {
          "orders": "Orders",
          "addresses": "Addresses"
        },
        "logout": "Log out",
        "addresses": {
          "meta": {
            "title": "Manage Addresses"
          },
          "title": "Your Addresses",
          "subtitle": "Manage your saved shipping addresses.",
          "emptyState": {
            "title": "No addresses saved",
            "message": "You haven't added any addresses yet. Add a new address to get started."
          },
          "actions": {
            "addNew": "Add New Address",
            "add": "Add Address",
            "close": "Close"
          },
          "form": {
            "newAddress": "New Address",
            "create": "Create Address",
            "creating": "Creating...",
            "save": "Save Address",
            "saving": "Saving...",
            "delete": "Delete Address",
            "deleting": "Deleting...",
            "fields": {
              "firstName": {
                "label": "First Name",
                "placeholder": "Enter first name"
              },
              "lastName": {
                "label": "Last Name",
                "placeholder": "Enter last name"
              },
              "company": {
                "label": "Company",
                "placeholder": "Enter company (optional)"
              },
              "address1": {
                "label": "Address Line 1",
                "placeholder": "Street address, P.O. box, company name, c/o"
              },
              "address2": {
                "label": "Address Line 2",
                "placeholder": "Apartment, suite, unit, building, floor, etc. (optional)"
              },
              "city": {
                "label": "City",
                "placeholder": "Enter city"
              },
              "state": {
                "label": "State/Province/Region",
                "placeholder": "Enter state or province"
              },
              "postalCode": {
                "label": "Postal Code",
                "placeholder": "Enter postal code"
              },
              "country": {
                "label": "Country Code",
                "placeholder": "e.g. ES, US"
              }
            }
          },
          "savedAddresses": {
            "title": "Saved Addresses",
            "subtitle": "Edit or remove your saved addresses."
          },
          "hints": {
            "clickToAdd": "Click 'Add Address' to save a new address."
          },
          "errors": {
            "createFailed": "Failed to create address. Please try again.",
            "updateFailed": "Failed to update address. Please try again.",
            "deleteFailed": "Failed to delete address. Please try again.",
            "methodNotAllowed": "This action is not allowed.",
            "addressIdRequired": "Address ID is required.",
            "unauthorized": "You must be logged in to manage addresses."
          }
        },
        "orders": {
          "meta": {
            "title": "Your Orders"
          },
          "title": "Order History",
          "subtitle": "View your recent orders and their status.",
          "emptyState": {
            "title": "No orders found",
            "message": "You haven't placed any orders yet.",
            "cta": "Shop Now"
          },
          "item": {
            "orderNumber": "Order #{{number}}",
            "viewDetails": "View details for order #{{orderNumber}}"
          },
          "details": {
            "meta": {
              "title": "Order #{{orderNumber}} | Order Details"
            },
            "orderTitle": "Order #{{orderNumber}}",
            "orderDate": "Order placed on {{date}}",
            "backToOrders": "Back to Orders",
            "shippingAddress": "Shipping Address",
            "noShippingAddress": "No shipping address available.",
            "orderStatus": "Order Status",
            "viewOrderStatus": "View Order Status Page",
            "errors": {
              "orderNotFound": "Order not found. Please check your order list."
            },
            "table": {
              "product": "Product",
              "price": "Price",
              "quantity": "Quantity",
              "total": "Total",
              "discounts": "Discounts",
              "discountPercentage": "-{{percentage}}% Discount",
              "subtotal": "Subtotal",
              "tax": "Tax"
            }
          }
        }
      }
    }
  },
  es: {
    translation: {
      "collections": {
        "meta": {
          "title": "Catálogo de Productos | Grupo Loureiro"
        },
        "title": "Categorías",
        "catalog": "Catálogo",
        "sort": {
          "label": "Ordenar por",
          "options": {
            "relevance": "Relevancia",
            "priceLowToHigh": "Precio: Menor a mayor",
            "priceHighToLow": "Precio: Mayor a menor"
          }
        },
        "filters": {
          "title": "Filtros",
          "apply": "Aplicar",
          "clear": "Limpiar",
          "clearAll": "Limpiar Todo",
          "appliedFilters": "Filtros aplicados",
          "activeFilters": "Filtros Activos",
          "loading": "Aplicando filtros...",
          "mobileTitle": "Filtrar Productos",
          "close": "Cerrar Filtros",
          "filterBy": "Filtrar por",
          "filtersButton": "Filtros",
          "noFilters": {
            "description": "No hay filtros disponibles para esta colección"
          },
          "priceRange": {
            "title": "Rango de Precio",
            "min": "Precio Mínimo",
            "max": "Precio Máximo",
            "from": "Desde",
            "to": "Hasta",
            "apply": "Aplicar"
          }
        },
        "products": {
          "total": "productos",
          "endOfList" : "Fin de la lista",
        },
        "product": {
          "maxQuantity": "Máximo {{max}} unidades permitidas",
          "minQuantity": "Mínimo {{min}} unidad requerida",
          "minQuantityPlural": "Mínimo {{min}} unidades requeridas",
          "sale": "Oferta",
          "available": "Disponible",
          "outOfStock": "Agotado",
          "off": "Oferta",
          "unit": "unidad",
          "units": "unidades",
          "of": "de",
          "addedSingular": "añadida al carrito",
          "addedPlural": "añadidas al carrito",
          "updatedSingular": "actualizada en el carrito",
          "updatedPlural": "actualizadas en el carrito",
          "addToCart": "Agregar al carrito",
          "updateCart": "Actualizar carrito",
          "addToCartError": "No se pudo agregar al carrito. Inténtalo de nuevo.",
          "inCart": "en carrito",
          "viewDetails": "Ver detalles"
        }
      },
      "recommendedProducts": "Productos Recomendados",
      "mightInterestYou": "Quizás te interesen estos productos",
      "heroSlider": {
        "title1": "¿Quiénes Somos?",
        "description1": "Somos una empresa líder en la producción y distribución de alimentos de alta calidad, con una sólida experiencia en la transferencia de tecnología para los sectores industrial y energético. Nos especializamos en el suministro de materias primas esenciales para la industria y la producción, y contamos con una distribución autorizada de productos innovadores en diversos sectores, siempre comprometidos con la excelencia y el crecimiento de nuestros clientes.",
        "buttonText1": "Comprar Ahora",
        "title2": "Sobre Nosotros",
        "description2": "Somos una empresa familiar cubana con trayectoria desde 2008, fundada con capital 100 % privado. A lo largo de los años, hemos crecido con una visión innovadora y un fuerte compromiso con la calidad, ofreciendo soluciones confiables y personalizadas que aportan valor real a nuestros clientes en distintos sectores.",
        "buttonText2": "Comprar Ahora",
        "ariaLabels": {
          "previousSlide": "Diapositiva anterior",
          "nextSlide": "Siguiente diapositiva",
          "goToSlide": "Ir a la diapositiva"
        }
      },
      "cart": {
        "title": "Carrito",
        "emptyState": "Tu carrito está vacío",
        "emptyStateMessage": "Añade productos a tu carrito para comenzar tu pedido",
        "shopNow": "Comprar Ahora",
        "continueShopping": "Continuar comprando",
        "subtotal": "Subtotal",
        "taxes": "Impuestos",
        "shipping": "Envío",
        "total": "Total Pedido",
        "checkout": "Proceder al pago",
        "viewCart": "Ver carrito",
        "remove": "Eliminar del carrito",
        "update": "Actualizar cantidad",
        "increase": "Aumentar cantidad",
        "decrease": "Disminuir cantidad",
        "quantity": {
          "label": "Cantidad",
          "perUnit": "Precio por unidad",
          "min": "Mínimo {{min}} unidad requerida",
          "minPlural": "Mínimo {{min}} unidades requeridas",
          "max": "Máximo {{max}} unidades permitidas",
          "range": "La cantidad debe estar entre {{min}} y {{max}}"
        },
        "close": "Cerrar",
        "info": {
          "shipping": "Los precios no incluyen gastos de envío",
          "deliveryTime": "Tiempo de entrega estimado: 24-48h laborables", 
          "freeShipping": "Envío gratuito en pedidos superiores a 1000€"
        }
      },
      "common": {
        "home": "Inicio"
      },
      "footer": {
        "title": "Pie de página",
        "newsletter": {
          "success": "¡Gracias por suscribirte!",
          "error": "Ocurrió un error. Inténtalo de nuevo."
        },
        "brand": {
          "name": "Grupo Loureiro",
          "logo_alt": "Grupo Loureiro Isotipo",
          "description": "Tu tienda de confianza de productos mayoristas, ofreciendo calidad y variedad en nuestro catálogo completo."
        },
        "strengths": {
          "title": "Nuestras Fortalezas",
          "production": "Especialistas en producción y distribución de alimentos de primera calidad para industrias Avícola, Ganadera y Láctea",
          "international": "Empresa familiar con presencia internacional: desde Cuba hasta Europa, con operaciones en EE. UU. y Panamá",
          "technology": "Equipamiento tecnológico de vanguardia y servicios de transferencia tecnológica industrial"
        },
        "contact": {
          "title": "Contacto",
          "address": "Calle 12 No. 505 entre 5ta y 7ma. Miramar, Playa. La Habana",
          "whatsapp_tooltip": "Llamar o abrir en WhatsApp",
          "phone_tooltip": "Llamar al número"
        },
        "copyright": "© {{year}} Grupo Loureiro S.R.L. Todos los derechos reservados.",
        "privacy_policy": "Privacidad"
      },
      "products": {
        "grid": {
          "noResults": {
            "title": "No se encontraron productos",
            "description": "Intenta ajustar tus filtros o busca un término diferente."
          },
          "results": {
            "oneProduct": "{{count}} producto encontrado",
            "manyProducts": "{{count}} productos encontrados",
            "inCollection": {
              "one": " en la colección:",
              "many": " en las colecciones:"
            }
          }
        }
      },
      "account": {
        "welcome": {
          "withName": "¡Bienvenido, {{name}}!",
          "default": "Bienvenido a tu cuenta"
        },
        "details": "Detalles de la cuenta",
        "manageAccount": "Gestiona la información de tu cuenta, pedidos y direcciones.",
        "menu": {
          "orders": "Pedidos",
          "addresses": "Direcciones"
        },
        "logout": "Cerrar sesión",
        "addresses": {
          "meta": {
            "title": "Gestionar direcciones"
          },
          "title": "Tus direcciones",
          "subtitle": "Gestiona tus direcciones de envío guardadas.",
          "emptyState": {
            "title": "No hay direcciones guardadas",
            "message": "Aún no has añadido ninguna dirección. Agrega una nueva dirección para comenzar."
          },
          "actions": {
            "addNew": "Agregar nueva dirección",
            "add": "Agregar dirección",
            "close": "Cerrar"
          },
          "form": {
            "newAddress": "Nueva dirección",
            "create": "Crear dirección",
            "creating": "Creando...",
            "save": "Guardar dirección",
            "saving": "Guardando...",
            "delete": "Eliminar dirección",
            "deleting": "Eliminando...",
            "fields": {
              "firstName": {
                "label": "Nombre",
                "placeholder": "Introduce el nombre"
              },
              "lastName": {
                "label": "Apellido",
                "placeholder": "Introduce el apellido"
              },
              "company": {
                "label": "Empresa",
                "placeholder": "Introduce la empresa (opcional)"
              },
              "address1": {
                "label": "Dirección (línea 1)",
                "placeholder": "Calle, número, empresa, etc."
              },
              "address2": {
                "label": "Dirección (línea 2)",
                "placeholder": "Apartamento, piso, unidad, edificio, etc. (opcional)"
              },
              "city": {
                "label": "Ciudad",
                "placeholder": "Introduce la ciudad"
              },
              "state": {
                "label": "Provincia/Región",
                "placeholder": "Introduce la provincia o región"
              },
              "postalCode": {
                "label": "Código postal",
                "placeholder": "Introduce el código postal"
              },
              "country": {
                "label": "Código de país",
                "placeholder": "Ej: ES, US"
              }
            }
          },
          "savedAddresses": {
            "title": "Direcciones guardadas",
            "subtitle": "Edita o elimina tus direcciones guardadas."
          },
          "hints": {
            "clickToAdd": "Haz clic en 'Agregar dirección' para guardar una nueva dirección."
          },
          "errors": {
            "createFailed": "No se pudo crear la dirección. Inténtalo de nuevo.",
            "updateFailed": "No se pudo actualizar la dirección. Inténtalo de nuevo.",
            "deleteFailed": "No se pudo eliminar la dirección. Inténtalo de nuevo.",
            "methodNotAllowed": "Esta acción no está permitida.",
            "addressIdRequired": "Se requiere el ID de la dirección.",
            "unauthorized": "Debes iniciar sesión para gestionar direcciones."
          }
        },
        "orders": {
          "meta": {
            "title": "Tus pedidos"
          },
          "title": "Historial de pedidos",
          "subtitle": "Consulta tus pedidos recientes y su estado.",
          "emptyState": {
            "title": "No se encontraron pedidos",
            "message": "Aún no has realizado ningún pedido.",
            "cta": "Comprar ahora"
          },
          "item": {
            "orderNumber": "Pedido #{{number}}",
            "viewDetails": "Ver detalles del pedido #{{orderNumber}}"
          },
          "details": {
            "meta": {
              "title": "Pedido #{{orderNumber}} | Detalles del pedido"
            },
            "orderTitle": "Pedido #{{orderNumber}}",
            "orderDate": "Pedido realizado el {{date}}",
            "backToOrders": "Volver a pedidos",
            "shippingAddress": "Dirección de envío",
            "noShippingAddress": "No hay dirección de envío disponible.",
            "orderStatus": "Estado del pedido",
            "viewOrderStatus": "Ver página de estado del pedido",
            "errors": {
              "orderNotFound": "Pedido no encontrado. Por favor, revisa tu lista de pedidos."
            },
            "table": {
              "product": "Producto",
              "price": "Precio",
              "quantity": "Cantidad",
              "total": "Total",
              "discounts": "Descuentos",
              "discountPercentage": "-{{percentage}}% Descuento",
              "subtotal": "Subtotal",
              "tax": "Impuesto"
            }
          }
        }
      }
    }
  }
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'es',
    lng: 'es',
    interpolation: {
      escapeValue: false
    },
    detection: {
      order: ['querystring', 'localStorage', 'navigator'],
      lookupQuerystring: 'lang',
      caches: ['localStorage']
    },
    returnNull: false
  });

export default i18n;
