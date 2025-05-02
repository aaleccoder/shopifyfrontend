import { Form, useSearchParams, useLocation, Link } from '@remix-run/react';
import type { Filter, FilterValue } from '@shopify/hydrogen/storefront-api-types';
import { useState } from 'react';

interface FilterSidebarProps {
  filters: Filter[];
  className?: string;
}

export function FilterSidebar({ filters, className = '' }: FilterSidebarProps) {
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
      // valueInput is the JSON string from the API for *this specific checkbox*
      // e.g., '{"available":true}' or '{"category":{"id":"fb-2-11-9"}}'
      const parsedValueInput = parseInput(valueInput);
      if (!parsedValueInput) return false; // Cannot parse this checkbox's value

      const actualKey = Object.keys(parsedValueInput)[0]; // 'available' or 'category'
      const actualValue = parsedValueInput[actualKey]; // true/false or {id: "fb-2-11-9"}

      // Get *all* string values for this key from the current URL params
      const currentParamsForKey = params.getAll(actualKey); // e.g., ['true'] or ['{"id":"fb-2-11-9"}']

      if (actualKey === 'available') {
        // For availability, check if the URL param string matches the boolean value stringified
        const currentAvailableParam = params.get('available'); // 'true', 'false', or null
        return currentAvailableParam === String(actualValue);
      }

      if (actualKey === 'category') {
        // actualValue is {id: "..."} for this checkbox
        const categoryId = actualValue?.id; 
        if (!categoryId) return false; 

        // Iterate through URL params for 'category' (each is a string like '{"id":"..."}')
        return currentParamsForKey.some(paramValueString => {
          // Parse the JSON string from the URL param
          const parsedParam = parseInput(paramValueString); 
          // Compare the id from the parsed URL param with this checkbox's categoryId
          // parsedParam will be like {id: "..."}
          return parsedParam?.id === categoryId; 
        });
      }
      
      // Default fallback for other potential future filter types (less robust)
      return currentParamsForKey.some(paramValueString => {
          try {
            const parsedParam = parseInput(paramValueString);
            // Compare stringified objects - might be brittle
            return JSON.stringify(parsedParam?.[actualKey]) === JSON.stringify(actualValue);
          } catch {
            // Direct string comparison as last resort
            return paramValueString === String(actualValue);
          }
        });

    } catch (error) {
      console.error("Error in isFilterApplied:", error);
      // Attempt original fallback if parsing or logic failed
      return params.getAll(filterKey).includes(valueInput);
    }
  }

  // Get min/max price from params for range input default values
  const currentMinPrice = params.get('minPrice') || '';
  const currentMaxPrice = params.get('maxPrice') || '';

  const clearFiltersPath = location.pathname + (params.has('q') ? `?q=${params.get('q')}` : '');

  // NEW: onChange handler for filter checkboxes
  function handleCheckboxChange(event: React.ChangeEvent<HTMLInputElement>) {
    const checkbox = event.target;
    const filterKey = checkbox.name; // e.g., 'available', 'category'
    const valueInputString = checkbox.value; // JSON string like {"available": true} or {"category": {...}}
    const isChecked = checkbox.checked;

    const newParams = new URLSearchParams(params);

    try {
      const parsedValueInput = parseInput(valueInputString);
      if (!parsedValueInput) return; 

      const actualKey = Object.keys(parsedValueInput)[0]; // Should match filterKey
      if (actualKey !== filterKey) {
         console.warn("Mismatch between checkbox name and parsed key");
         return; 
      }
      const actualValue = parsedValueInput[actualKey]; // boolean or object {id: ...}
      const valueToCompareOrSet = typeof actualValue === 'object' 
          ? JSON.stringify(actualValue) // stringified category object for comparison/setting
          : String(actualValue); // string "true" or "false"

      if (isChecked) {
        // Add the filter
        newParams.append(filterKey, valueToCompareOrSet);
      } else {
        // Remove the filter
        const currentValues = newParams.getAll(filterKey);
        newParams.delete(filterKey); // Clear all existing values for this key
        // Re-add the ones that DON'T match the unchecked value
        currentValues.forEach(val => {
          if (val !== valueToCompareOrSet) {
            newParams.append(filterKey, val);
          }
        });
      }
      
      // Reset pagination cursor when filters change
      newParams.delete('cursor'); 

      setParams(newParams, { preventScrollReset: true }); // Update URL

    } catch (error) {
      console.error("Error handling checkbox change:", error);
    }
  }

  // NEW: onChange handler for price inputs (submits on change)
  function handlePriceChange(event: React.ChangeEvent<HTMLInputElement>) {
    const form = event.target.form;
    if (form) {
      // This simulates the old form submission for price range
      const formData = new FormData(form);
      const newParams = new URLSearchParams(params);
      
      // Clear existing filter parameters except for search query 'q'
      for (const key of Array.from(newParams.keys())) {
        if (key !== 'q' && key !== 'minPrice' && key !== 'maxPrice') { // Keep price params during update
          newParams.delete(key);
        }
      }
      // Set new price values (or clear if empty)
      const minPrice = formData.get('minPrice')?.toString() || '';
      const maxPrice = formData.get('maxPrice')?.toString() || '';
      if (minPrice) newParams.set('minPrice', minPrice); else newParams.delete('minPrice');
      if (maxPrice) newParams.set('maxPrice', maxPrice); else newParams.delete('maxPrice');
      
      // Reset pagination cursor when filters change
      newParams.delete('cursor');

      setParams(newParams, { preventScrollReset: true }); // Update URL
    }
  }

  return (
    <div className={`filter-form ${className}`}>
      {/* Filter Form */}
      <Form method="get" action={location.pathname} className="filter-form">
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
                                  onChange={handleCheckboxChange}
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
                              onChange={handlePriceChange}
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
                              onChange={handlePriceChange}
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
            <Link to={clearFiltersPath} className="clear-filters-button" preventScrollReset>
              <span>Borrar todos</span>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 4L4 12M4 4L12 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            </Link>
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
