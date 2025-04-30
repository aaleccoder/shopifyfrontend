import {type LoaderFunctionArgs} from '@shopify/remix-oxygen';
import {useLoaderData, type MetaFunction, useSearchParams} from '@remix-run/react';
import {getPaginationVariables} from '@shopify/hydrogen';
import {PaginatedResourceSection} from '~/components/PaginatedResourceSection';
import {ProductItem} from '~/components/ProductItem';
import {useState} from 'react';
import type {CollectionItemFragment} from 'storefrontapi.generated';

type CurrencyCode = 'USD' | 'EUR' | 'GBP';

interface Collection {
  id: string;
  title: string;
  handle: string;
}

interface FilterState {
  available: boolean;
  minPrice: number | null;
  maxPrice: number | null;
  sortKey: string;
  reverse: boolean;
  query: string;
  collection: string | null;
  vendor: string | null;
  productType: string | null;
  status: string | null;
  variantTitle: string | null;
}

type ProductNode = CollectionItemFragment & {
  availableForSale: boolean;
  variants: {
    nodes: Array<{
      id: string;
      availableForSale: boolean;
      price: {
        amount: string;
        currencyCode: CurrencyCode;
      };
      compareAtPrice?: {
        amount: string;
        currencyCode: CurrencyCode;
      } | null;
    }>;
  };
  collections?: {
    nodes: Array<{
      id: string;
      title: string;
      handle: string;
    }>;
  };
  vendor?: string;
  description?: string;
};

export const meta: MetaFunction<typeof loader> = () => {
  return [{title: 'Catálogo Mayorista | Todos los productos'}];
};

export async function loader({context, request}: LoaderFunctionArgs) {
  const {storefront} = context;
  const paginationVariables = getPaginationVariables(request, {
    pageBy: 12,
  });

  const url = new URL(request.url);
  const searchParams = new URLSearchParams(url.search);
  
  // Construir los filtros
  const filters: FilterState = {
    available: searchParams.get('available') === 'true',
    minPrice: searchParams.get('minPrice') ? parseFloat(searchParams.get('minPrice')!) : null,
    maxPrice: searchParams.get('maxPrice') ? parseFloat(searchParams.get('maxPrice')!) : null,
    sortKey: searchParams.get('sortKey') || 'TITLE',
    reverse: searchParams.get('reverse') === 'true',
    query: searchParams.get('q') || '',
    collection: searchParams.get('collection'),
    vendor: searchParams.get('vendor'),
    productType: searchParams.get('productType'),
    status: searchParams.get('status'),
    variantTitle: searchParams.get('variantTitle')
  };

  // Construir el array de filtros
  const productFilters: Array<any> = [];

  if (filters.available) {
    productFilters.push({ available: true });
  }

  if (filters.minPrice !== null || filters.maxPrice !== null) {
    productFilters.push({
      price: {
        min: filters.minPrice || 0,
        max: filters.maxPrice || Number.MAX_SAFE_INTEGER,
      },
    });
  }

  if (filters.vendor) {
    productFilters.push({ vendor: filters.vendor });
  }

  if (filters.productType) {
    productFilters.push({ productType: filters.productType });
  }

  if (filters.status) {
    productFilters.push({ status: filters.status });
  }

  if (filters.variantTitle) {
    productFilters.push({ variantTitle: filters.variantTitle });
  }

  // Construir la query de búsqueda
  let searchQuery = filters.query;
  if (filters.vendor) searchQuery += ` vendor:${filters.vendor}`;
  if (filters.productType) searchQuery += ` product_type:${filters.productType}`;
  if (filters.status) searchQuery += ` status:${filters.status}`;
  if (filters.variantTitle) searchQuery += ` variant_title:${filters.variantTitle}`;

  const result = await storefront.query(CATALOG_QUERY, {
    variables: {
      ...paginationVariables,
      filters: productFilters.length > 0 ? productFilters : undefined,
      sortKey: filters.sortKey,
      reverse: filters.reverse,
      query: searchQuery || undefined,
    },
  });

  if (!result?.collections?.nodes) {
    throw new Error('No se pudieron cargar las colecciones');
  }

  const collections = result.collections.nodes;
  let products;

  if (filters.collection) {
    const selectedCollection = collections.find(
      (collection: any) => collection.handle === filters.collection
    );

    if (!selectedCollection) {
      throw new Error(`No se encontró la colección: ${filters.collection}`);
    }

    products = {
      nodes: selectedCollection.products?.nodes || [],
      pageInfo: selectedCollection.products?.pageInfo || {
        hasNextPage: false,
        hasPreviousPage: false,
        startCursor: null,
        endCursor: null
      }
    };
  } else {
    products = {
      nodes: collections.flatMap((collection: any) => collection.products?.nodes || []),
      pageInfo: {
        hasNextPage: collections.some((collection: any) => collection.products?.pageInfo?.hasNextPage),
        hasPreviousPage: collections.some((collection: any) => collection.products?.pageInfo?.hasPreviousPage),
        startCursor: collections[0]?.products?.pageInfo?.startCursor || null,
        endCursor: collections[collections.length - 1]?.products?.pageInfo?.endCursor || null,
      },
    };
  }

  // Obtener lista única de vendors y product types para los filtros
  const vendors = new Set<string>();
  const productTypes = new Set<string>();
  
  products.nodes.forEach((product: any) => {
    if (product.vendor) vendors.add(product.vendor);
    if (product.productType) productTypes.add(product.productType);
  });

  return {
    products,
    collections,
    filters,
    vendors: Array.from(vendors),
    productTypes: Array.from(productTypes)
  };
}

export default function Catalog() {
  const {products, collections, filters, vendors, productTypes} = useLoaderData<typeof loader>();
  const [searchParams, setSearchParams] = useSearchParams();
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [isSidebarOpen, setSidebarOpen] = useState(false);

  const updateFilters = (newFilters: Partial<FilterState>) => {
    const updatedParams = new URLSearchParams(searchParams);
    Object.entries(newFilters).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        updatedParams.set(key, value.toString());
      } else {
        updatedParams.delete(key);
      }
    });
    setSearchParams(updatedParams);
  };

  const clearFilters = () => {
    setSearchParams(new URLSearchParams());
  };

  return (
    <div className="catalog-container">
      <button 
        className="mobile-filters-button"
        onClick={() => setSidebarOpen(!isSidebarOpen)}
      >
        📊 Filtros
      </button>

      <aside className={`catalog-sidebar ${isSidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <h2>Filtros</h2>
          <button 
            className="close-sidebar"
            onClick={() => setSidebarOpen(false)}
          >
            ✕
          </button>
        </div>

        <div className="sidebar-content">
          {/* Filtro de búsqueda */}
          <div className="sidebar-section">
            <h3>Buscar</h3>
            <input
              type="text"
              placeholder="Buscar productos..."
              value={filters.query}
              onChange={(e) => updateFilters({query: e.target.value})}
            />
          </div>

          {/* Filtro de categorías */}
          <div className="sidebar-section">
            <h3>Categorías</h3>
            <ul>
              {(collections as Collection[]).map((collection) => (
                <li key={collection.id}>
                  <label>
                    <input
                      type="checkbox"
                      checked={searchParams.get('collection') === collection.handle}
                      onChange={(e) => {
                        updateFilters({collection: e.target.checked ? collection.handle : null});
                        setSidebarOpen(false);
                      }}
                    />
                    {collection.title}
                  </label>
                </li>
              ))}
            </ul>
          </div>

          {/* Filtro de proveedores */}
          <div className="sidebar-section">
            <h3>Proveedores</h3>
            <select
              value={filters.vendor || ''}
              onChange={(e) => updateFilters({vendor: e.target.value || null})}
            >
              <option value="">Todos los proveedores</option>
              {vendors.map((vendor) => (
                <option key={vendor} value={vendor}>
                  {vendor}
                </option>
              ))}
            </select>
          </div>

          {/* Filtro de tipos de producto */}
          <div className="sidebar-section">
            <h3>Tipos de producto</h3>
            <select
              value={filters.productType || ''}
              onChange={(e) => updateFilters({productType: e.target.value || null})}
            >
              <option value="">Todos los tipos</option>
              {productTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div className="sidebar-section">
            <h3>Disponibilidad</h3>
            <label>
              <input
                type="checkbox"
                checked={filters.available}
                onChange={(e) => updateFilters({available: e.target.checked})}
              />
              Solo productos en stock
            </label>
          </div>

          <div className="sidebar-section">
            <h3>Precio</h3>
            <div className="price-range">
              <input
                type="number"
                placeholder="Min"
                value={filters.minPrice || ''}
                onChange={(e) => updateFilters({
                  minPrice: e.target.value ? parseFloat(e.target.value) : null
                })}
              />
              <span>-</span>
              <input
                type="number"
                placeholder="Max"
                value={filters.maxPrice || ''}
                onChange={(e) => updateFilters({
                  maxPrice: e.target.value ? parseFloat(e.target.value) : null
                })}
              />
            </div>
          </div>

          <div className="sidebar-section">
            <h3>Ordenar por</h3>
            <select
              value={filters.sortKey}
              onChange={(e) => updateFilters({sortKey: e.target.value})}
            >
              <option value="TITLE">Nombre</option>
              <option value="PRICE">Precio</option>
              <option value="CREATED_AT">Más recientes</option>
              <option value="BEST_SELLING">Más vendidos</option>
            </select>
            <label>
              <input
                type="checkbox"
                checked={filters.reverse}
                onChange={(e) => updateFilters({reverse: e.target.checked})}
              />
              Orden inverso
            </label>
          </div>

          <div className="sidebar-section">
            <button 
              className="clear-filters-button"
              onClick={() => {
                clearFilters();
                setSidebarOpen(false);
              }}
            >
              Limpiar filtros
            </button>
          </div>
        </div>
      </aside>

      {isSidebarOpen && (
        <div 
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className="catalog-content">
        <div className="catalog-header">
          <h1>Catálogo de Productos</h1>
          <div className="view-controls">
            <button
              className={viewMode === 'grid' ? 'active' : ''}
              onClick={() => setViewMode('grid')}
              aria-label="Ver en cuadrícula"
            >
              📱
            </button>
            <button
              className={viewMode === 'list' ? 'active' : ''}
              onClick={() => setViewMode('list')}
              aria-label="Ver en lista"
            >
              📝
            </button>
          </div>
        </div>

        <PaginatedResourceSection
          connection={products}
          resourcesClassName={`products-${viewMode}`}
        >
          {({node}: {node: ProductNode}) => (
            <ProductItem
              key={node.id}
              product={node}
              viewMode={viewMode}
            />
          )}
        </PaginatedResourceSection>
      </div>
    </div>
  );
}

const COLLECTION_ITEM_FRAGMENT = `#graphql
  fragment MoneyCollectionItem on MoneyV2 {
    amount
    currencyCode
  }
  fragment CollectionItem on Product {
    id
    handle
    title
    description
    availableForSale
    publishedAt
    featuredImage {
      id
      altText
      url
      width
      height
    }
    priceRange {
      minVariantPrice {
        ...MoneyCollectionItem
      }
      maxVariantPrice {
        ...MoneyCollectionItem
      }
    }
    variants(first: 1) {
      nodes {
        id
        availableForSale
        price {
          amount
          currencyCode
        }
        compareAtPrice {
          amount
          currencyCode
        }
      }
    }
    collections(first: 2) {
      nodes {
        id
        title
        handle
      }
    }
    vendor
  }
` as const;

const CATALOG_QUERY = `#graphql
  query Catalog(
    $country: CountryCode
    $language: LanguageCode
    $first: Int
    $last: Int
    $startCursor: String
    $endCursor: String
    $filters: [ProductFilter!]
    $sortKey: ProductCollectionSortKeys
    $reverse: Boolean
    $query: String
  ) @inContext(country: $country, language: $language) {
    collections(first: 10) {
      nodes {
        id
        title
        handle
        products(
          first: $first
          last: $last
          before: $startCursor
          after: $endCursor
          sortKey: $sortKey
          reverse: $reverse
          filters: $filters
          query: $query
        ) {
          nodes {
            ...CollectionItem
          }
          pageInfo {
            hasPreviousPage
            hasNextPage
            startCursor
            endCursor
          }
        }
      }
    }
  }
  ${COLLECTION_ITEM_FRAGMENT}
` as const;
