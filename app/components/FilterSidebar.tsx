import { Form, useSearchParams, useLocation } from '@remix-run/react';
import type { Filter, FilterValue } from '@shopify/hydrogen/storefront-api-types';
import { useState } from 'react';

type FilterSidebarProps = {
  filters: Filter[];
};

export function FilterSidebar({ filters }: FilterSidebarProps) {
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({});
  const appliedFilters = getAppliedFiltersFromParams(params);

  function toggleSection(sectionId: string) {
    setOpenSections(prev => ({
      ...prev,
      [sectionId]: !prev[sectionId]
    }));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const newParams = new URLSearchParams(params);
    
    // Limpiar parámetros existentes excepto la búsqueda
    for (const key of Array.from(newParams.keys())) {
      if (key !== 'q') {
        newParams.delete(key);
      }
    }

    // Procesar los checkboxes seleccionados
    for (const [key, value] of formData.entries()) {
      if (value) {
        if (key === 'available') {
          newParams.append(key, value.toString());
        } else if (key === 'minPrice' || key === 'maxPrice') {
          if (value) {
            newParams.append(key, value.toString());
          }
        } else {
          try {
            // Intentar parsear el valor como JSON para obtener el valor real
            const parsedValue = JSON.parse(value.toString()) as Record<string, any>;
            const filterKey = Object.keys(parsedValue)[0];
            const filterValue = parsedValue[filterKey];
            newParams.append(filterKey, typeof filterValue === 'object' ? 
              JSON.stringify(filterValue) : filterValue.toString());
          } catch (e) {
            // Si falla el parsing, usar el valor tal cual
            newParams.append(key, value.toString());
          }
        }
      }
    }

    setParams(newParams);
  }

  // Function to parse JSON input string safely
  function parseInput(input: string): Record<string, any> | null {
    try {
      const parsed: any = JSON.parse(input);
      if (typeof parsed === 'object' && parsed !== null) {
        return parsed as Record<string, any>;
      }
      return null;
    } catch (e) {
      console.error("Failed to parse filter input:", e);
      return null;
    }
  }

  // Function to get the primary key from the parsed input (e.g., 'productType', 'price')
  function getFilterKey(parsedInput: Record<string, any> | null): string | null {
    if (!parsedInput) return null;
    // Manejar el caso especial para disponibilidad
    if ('available' in parsedInput) {
      return 'available';
    }
    return Object.keys(parsedInput)[0] || null;
  }

  // Function to check if a specific filter value is currently applied
  function isFilterApplied(filterKey: string | null, valueInput: string): boolean {
    if (!filterKey) return false;
    try {
      const parsedInput = JSON.parse(valueInput) as Record<string, any>;
      const actualKey = Object.keys(parsedInput)[0];
      const actualValue = parsedInput[actualKey];
      const currentValues = params.getAll(actualKey);
      
      if (actualKey === 'available') {
        const availableValue = params.get('available');
        return availableValue === String(actualValue);
      }
      
      return currentValues.some(current => {
        try {
          const currentParsed = JSON.parse(current) as Record<string, any>;
          return JSON.stringify(currentParsed) === JSON.stringify(actualValue);
        } catch {
          return current === String(actualValue);
        }
      });
    } catch {
      return params.getAll(filterKey).includes(valueInput);
    }
  }

  // Get min/max price from params for range input default values
  const currentMinPrice = params.get('minPrice') || '';
  const currentMaxPrice = params.get('maxPrice') || '';

  const clearFiltersPath = location.pathname + (params.has('q') ? `?q=${params.get('q')}` : '');

  return (
    <div className="filter-sidebar-content">
      {/* Filter Form */}
      <Form method="get" action={location.pathname} className="filter-form" onSubmit={handleSubmit}>
        {/* Keep existing search query if present */}
        {params.has('q') && <input type="hidden" name="q" value={params.get('q')!} />}

        {filters.length === 0 && (
          <div className="no-filters-message">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M13 13H11V7H13M13 17H11V15H13M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2Z" 
                fill="currentColor"/>
            </svg>
            <p>No hay filtros disponibles para esta selección.</p>
          </div>
        )}

        {filters.map((filter) => {
          const filterId = `filter-${filter.id}`;
          const isOpen = openSections[filterId] !== false; // Default to open
          
          switch (filter.type) {
            case 'LIST':
              const firstValueInput = filter.values[0]?.input as string | undefined;
              const parsedInput = firstValueInput ? parseInput(firstValueInput) : null;
              const filterKey = getFilterKey(parsedInput);

              if (!filterKey || filter.values.length === 0) return null;

              return (
                <div key={filter.id} className="filter-section">
                  <button 
                    className="filter-heading"
                    onClick={() => toggleSection(filterId)}
                    type="button"
                    aria-expanded={isOpen}
                  >
                    <h3>{filter.label}</h3>
                    <span className={`accordion-icon ${isOpen ? 'open' : ''}`}>
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M4 6L8 10L12 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                      </svg>
                    </span>
                  </button>
                  
                  {isOpen && (
                    <ul className="filter-options">
                      {filter.values.map((value: FilterValue) => {
                        const valueInputString = String(value.input);
                        const isChecked = isFilterApplied(filterKey, valueInputString);
                        return (
                          <li key={value.id}>
                            <label className="filter-option">
                              <div className="checkbox-wrapper">
                                <input
                                  type="checkbox"
                                  name={filterKey}
                                  value={valueInputString}
                                  checked={isChecked}
                                  onChange={(e) => e.target.form?.submit()}
                                />
                                <span className="checkmark"></span>
                              </div>
                              <div className="option-label">
                                <span>{value.label}</span>
                                <span className="option-count">({value.count})</span>
                              </div>
                            </label>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              );

            case 'PRICE_RANGE':
              const priceValue = filter.values[0];
              const priceInputString = priceValue?.input as string | undefined;
              const priceInput = priceInputString ? parseInput(priceInputString) : null;
              // Provide sensible defaults if min/max are not in the filter data
              const min = priceInput?.price?.min ?? 0;
              const max = priceInput?.price?.max ?? 1000; // Example default max

              return (
                <div key={filter.id} className="filter-section price-section">
                  <button 
                    className="filter-heading" 
                    onClick={() => toggleSection(filterId)}
                    type="button"
                    aria-expanded={isOpen}
                  >
                    <h3>{filter.label}</h3>
                    <span className={`accordion-icon ${isOpen ? 'open' : ''}`}>
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M4 6L8 10L12 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                      </svg>
                    </span>
                  </button>
                  
                  {isOpen && (
                    <div className="price-range-controls">
                      <div className="price-inputs">
                        <div className="price-input-group">
                          <label htmlFor="minPrice">Desde</label>
                          <div className="input-with-currency">
                            <span className="currency-symbol">€</span>
                            <input
                              type="number"
                              name="minPrice"
                              id="minPrice"
                              defaultValue={currentMinPrice}
                              placeholder={min.toString()}
                              min={min}
                              max={currentMaxPrice || max}
                              onChange={(e) => e.target.form?.submit()}
                            />
                          </div>
                        </div>
                        
                        <div className="price-input-group">
                          <label htmlFor="maxPrice">Hasta</label>
                          <div className="input-with-currency">
                            <span className="currency-symbol">€</span>
                            <input
                              type="number"
                              name="maxPrice"
                              id="maxPrice"
                              defaultValue={currentMaxPrice}
                              placeholder={max?.toString() ?? ''}
                              min={currentMinPrice || min}
                              max={max}
                              onChange={(e) => e.target.form?.submit()}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );

            default:
              return null; // Don't render unsupported filter types
          }
        })}

        {/* Applied Filters & Clear Button */}
        {Object.keys(appliedFilters).length > 0 && (
          <div className="applied-filters">
            <h3>Filtros aplicados</h3>
            <a href={clearFiltersPath} className="clear-filters-button">
              <span>Borrar todos</span>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 4L4 12M4 4L12 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            </a>
          </div>
        )}
      </Form>
    </div>
  );
}

// Helper to get a structured representation of applied filters
function getAppliedFiltersFromParams(params: URLSearchParams) {
  const applied: Record<string, string[]> = {};
  params.forEach((value, key) => {
    if (key !== 'q' && key !== 'cursor') {
      if (!applied[key]) {
        applied[key] = [];
      }
      applied[key].push(value);
    }
  });
  return applied;
}
