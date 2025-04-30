import { Form, useSearchParams, useLocation } from '@remix-run/react';
import type { Filter, FilterValue } from '@shopify/hydrogen/storefront-api-types';
import { useState } from 'react';

type FilterSidebarProps = {
  filters: Filter[];
};

export function FilterSidebar({ filters }: FilterSidebarProps) {
  const [params] = useSearchParams();
  const location = useLocation();
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);

  const appliedFilters = getAppliedFiltersFromParams(params);

  function handleFilterChange(event: React.ChangeEvent<HTMLInputElement>) {
    const { name, value, checked, type } = event.target;
    const newParams = new URLSearchParams(params);

    if (type === 'checkbox') {
      const filterKey = name; // e.g., 'productType'
      const filterValue = value; // e.g., '{"productType":"Shoes"}'

      if (checked) {
        // For list filters, allow multiple selections
        newParams.append(filterKey, filterValue);
      } else {
        // Remove the specific value
        const allValues = newParams.getAll(filterKey);
        newParams.delete(filterKey);
        allValues
          .filter((val) => val !== filterValue)
          .forEach((val) => newParams.append(filterKey, val));
      }
    } else if (type === 'number') {
       // Handle price range inputs (min/max)
       const filterKey = name; // e.g., 'minPrice' or 'maxPrice'
       if (value) {
         newParams.set(filterKey, value);
       } else {
         newParams.delete(filterKey);
       }
    }
    // Add other input type handling if needed

    // Use navigate to update URL without full page reload (or Form submission for full reload)
    // For simplicity here, we'll rely on Form submission which causes a reload
    // navigate(`${location.pathname}?${newParams.toString()}`);
  }

   // Function to parse JSON input string safely
   function parseInput(input: string): Record<string, any> | null {
    try {
      // Explicitly cast the result of JSON.parse to 'any' to satisfy the return type
      const parsed: any = JSON.parse(input);
      // Check if the parsed result is an object before returning
      if (typeof parsed === 'object' && parsed !== null) {
        return parsed as Record<string, any>;
      }
      return null; // Return null if parsing results in non-object (e.g., string, number)
    } catch (e) {
      console.error("Failed to parse filter input:", e);
      return null;
    }
  }

  // Function to get the primary key from the parsed input (e.g., 'productType', 'price')
  function getFilterKey(parsedInput: Record<string, any> | null): string | null {
    if (!parsedInput) return null;
    // Assumes the first key is the main filter identifier
    return Object.keys(parsedInput)[0] || null;
  }

  // Function to check if a specific filter value is currently applied
  function isFilterApplied(filterKey: string | null, valueInput: string): boolean {
    if (!filterKey) return false;
    const currentValues = params.getAll(filterKey);
    return currentValues.includes(String(valueInput));
  }

  // Get min/max price from params for range input default values
  const currentMinPrice = params.get('minPrice') || '';
  const currentMaxPrice = params.get('maxPrice') || '';


  return (
    <>
      <button
        className="mobile-filters-button"
        onClick={() => setIsMobileFiltersOpen(!isMobileFiltersOpen)}
      >
        Filters
      </button>
      <aside className={`catalog-sidebar ${isMobileFiltersOpen ? 'open' : ''}`}>
         <div className="sidebar-header">
           <h2>Filters</h2>
           <button className="close-sidebar" onClick={() => setIsMobileFiltersOpen(false)}>&times;</button>
         </div>
        <Form method="get" action={location.pathname} className="filter-form">
          {/* Keep existing search query if present */}
          {params.has('q') && <input type="hidden" name="q" value={params.get('q')!} />}

          {filters.map((filter) => {
            switch (filter.type) {
              case 'LIST':
                const firstValueInput = filter.values[0]?.input as string | undefined;
                const parsedInput = firstValueInput ? parseInput(firstValueInput) : null;
                const filterKey = getFilterKey(parsedInput);

                if (!filterKey) return null; // Skip if key cannot be determined

                return (
                  <div key={filter.id} className="sidebar-section">
                    <h3>{filter.label}</h3>
                    <ul>
                      {filter.values.map((value: FilterValue) => {
                        const valueInputString = String(value.input);
                        const isChecked = isFilterApplied(filterKey, valueInputString);
                        return (
                          <li key={value.id}>
                            <label>
                              <input
                                type="checkbox"
                                name={filterKey}
                                value={valueInputString}
                                checked={isChecked}
                                onChange={handleFilterChange}
                              />
                              {value.label} ({value.count})
                            </label>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );

              case 'PRICE_RANGE':
                // Assuming only one price range filter exists
                const priceValue = filter.values[0];
                const priceInputString = priceValue?.input as string | undefined;
                const priceInput = priceInputString ? parseInput(priceInputString) : null;
                const min = priceInput?.price?.min ?? 0;
                const max = priceInput?.price?.max ?? undefined;

                return (
                  <div key={filter.id} className="sidebar-section">
                    <h3>{filter.label}</h3>
                    <div className="price-range">
                       <label htmlFor="minPrice">Min:</label>
                       <input
                         type="number"
                         name="minPrice"
                         id="minPrice"
                         defaultValue={currentMinPrice}
                         placeholder={min.toString()}
                         min={min}
                         max={currentMaxPrice || max}
                         onChange={handleFilterChange}
                       />
                       <span>-</span>
                       <label htmlFor="maxPrice">Max:</label>
                       <input
                         type="number"
                         name="maxPrice"
                         id="maxPrice"
                         defaultValue={currentMaxPrice}
                         placeholder={max?.toString() ?? ''}
                         min={currentMinPrice || min}
                         max={max}
                         onChange={handleFilterChange}
                       />
                    </div>
                  </div>
                );

              default:
                return (
                  <div key={filter.id} className="sidebar-section">
                    <strong>{filter.label}</strong> (Type: {filter.type} not implemented)
                  </div>
                );
            }
          })}

          <button type="submit" className="apply-filters-button">Apply Filters</button>
          {/* Link to clear filters by removing filter params */}
          <a href={location.pathname + (params.has('q') ? `?q=${params.get('q')}` : '')} className="clear-filters-button">
            Clear All Filters
          </a>
        </Form>
      </aside>
       {/* Overlay for mobile */}
       {isMobileFiltersOpen && <div className="sidebar-overlay" onClick={() => setIsMobileFiltersOpen(false)}></div>}
    </>
  );
}

// Helper to get a structured representation of applied filters (optional, for display)
function getAppliedFiltersFromParams(params: URLSearchParams) {
  const applied: Record<string, string[]> = {};
  params.forEach((value, key) => {
    if (key !== 'q') { // Exclude search query itself
      if (!applied[key]) {
        applied[key] = [];
      }
      applied[key].push(value);
    }
  });
  return applied;
}
