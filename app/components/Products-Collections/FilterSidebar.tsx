import { Form, useSearchParams, useLocation, Link } from "@remix-run/react";
import type { Filter, FilterValue } from "@shopify/hydrogen/storefront-api-types";
import { useState } from "react";
import { X, ChevronDown, ChevronUp, DollarSign, Search } from "lucide-react";

interface FilterSidebarProps {
  filters: Filter[];
  className?: string;
  onFilterChange: (newSearchParams: URLSearchParams) => void; // Added this line
}

export function FilterSidebar({ filters, className = "", onFilterChange }: FilterSidebarProps) {
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const [searchTerm, setSearchTerm] = useState(params.get('titleSearch') || '');
  // Initialize all sections as open by creating an object with all filter IDs set to true
  const [openSections, setOpenSections] = useState<Record<string, boolean>>(() => 
    Object.fromEntries(filters.map(filter => [`filter-${filter.id}`, false]))
  );
  // Always keep the search section open
  const [isSearchOpen, setIsSearchOpen] = useState(true); 
  const appliedFilters = getAppliedFiltersFromParams(params);

  function toggleSection(sectionId: string) {
    setOpenSections(prev => ({
      ...prev,
      [sectionId]: !prev[sectionId]
    }));
  }

  // Function to handle product title search
  function handleSearchChange(event: React.ChangeEvent<HTMLInputElement>) {
    const value = event.target.value;
    setSearchTerm(value);
  }

  // Function to submit the search form with debounce
  function handleSearchSubmit(event: React.FormEvent) {
    event.preventDefault();
    
    const newParams = new URLSearchParams(params);
    
    if (searchTerm && searchTerm.trim() !== '') {
      newParams.set('titleSearch', searchTerm.trim());
    } else {
      newParams.delete('titleSearch');
    }
    
    // Reset pagination cursor when search term changes
    newParams.delete('cursor');
    newParams.delete('page');
    
    // setParams(newParams, { preventScrollReset: false }); // Replaced by onFilterChange
    onFilterChange(newParams);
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
      const parsedValueInput = parseInput(valueInput);
      if (!parsedValueInput) return false;

      const actualKey = Object.keys(parsedValueInput)[0];
      const actualValue = parsedValueInput[actualKey];
      const currentParamsForKey = params.getAll(actualKey); // Define currentParamsForKey here

      if (actualKey === 'available') {
        const currentAvailableParam = params.get('available');
        return currentAvailableParam === String(actualValue);
      }

      if (actualKey === 'category') {
        const categoryId = actualValue?.id;
        if (!categoryId) return false;
        return currentParamsForKey.some((paramValueString: string) => { // Add type annotation
          const parsedParam = parseInput(paramValueString);
          return parsedParam?.id === categoryId;
        });
      }

      // Default fallback for other potential future filter types
      return currentParamsForKey.some((paramValueString: string) => { // Add type annotation
        try {
          const parsedParam = parseInput(paramValueString);
          return JSON.stringify(parsedParam?.[actualKey]) === JSON.stringify(actualValue);
        } catch {
          return paramValueString === String(actualValue);
        }
      });

    } catch (error) {
      console.error("Error in isFilterApplied:", error);
      // Fallback to original logic ONLY if absolutely necessary and tested
      // return params.getAll(filterKey).includes(valueInput);
      return false; // Safer to return false on error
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

      // --- Handle 'available' filter (single choice) ---
      if (actualKey === 'available') {
        const valueToSet = String(actualValue); // "true" or "false"
        if (isChecked) {
          // If checking, set this value, overwriting any previous 'available' param
          newParams.set(filterKey, valueToSet);
        } else {
          // If unchecking, remove the 'available' param entirely
          // (Only remove if the value being unchecked is the one currently set)
          if (newParams.get(filterKey) === valueToSet) {
            newParams.delete(filterKey);
          }
        }
      }
      // --- Handle other filters (multi-choice like category) ---
      else {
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
      }
      
      // Reset pagination cursor when filters change
      newParams.delete('cursor'); 

      // setParams(newParams, { preventScrollReset: false }); // Update URL // Replaced by onFilterChange
      onFilterChange(newParams);

    } catch (error) {
      console.error("Error handling checkbox change:", error);
    }
  }

  // NEW: onChange handler for price inputs (submits on change)
  // Moved definition before usage
  function handlePriceChange(event: React.ChangeEvent<HTMLInputElement>) {
    const form = event.target.form;
    if (form) {
      const formData = new FormData(form); // Corrected typo: FormData
      const newParams = new URLSearchParams(params);

      // Keep existing filter parameters except for price and cursor
      const keysToDelete: string[] = [];
      for (const key of newParams.keys()) {
        if (key !== 'q' && key !== 'minPrice' && key !== 'maxPrice' && key !== 'cursor') {
          // Check if it's a filter key managed by checkboxes (like 'available' or 'category')
          // This logic might need refinement depending on all possible filter keys
          const isCheckboxFilter = filters.some(f => {
            if (f.type === 'LIST') {
              const firstValueInput = f.values[0]?.input as string | undefined;
              const parsedInput = firstValueInput ? parseInput(firstValueInput) : null;
              const filterKey = getFilterKey(parsedInput);
              return key === filterKey;
            }
            return false;
          });
          if (isCheckboxFilter) {
             keysToDelete.push(key);
          }
        }
      }
      keysToDelete.forEach(key => newParams.delete(key));

      // Set new price values (or clear if empty)
      const minPrice = formData.get('minPrice')?.toString() || '';
      const maxPrice = formData.get('maxPrice')?.toString() || '';
      if (minPrice) newParams.set('minPrice', minPrice); else newParams.delete('minPrice');
      if (maxPrice) newParams.set('maxPrice', maxPrice); else newParams.delete('maxPrice');

      // Reset pagination cursor when filters change
      newParams.delete('cursor');

      // setParams(newParams, { preventScrollReset: true }); // Update URL // Replaced by onFilterChange
      onFilterChange(newParams);
    }
  }

  return (
    // Remove md:sticky md:top-[120px] md:self-start from this div
    <div className={`${className}`}> 
      {/* Filter Form */}
      <Form method="get" action={location.pathname} className="space-y-6" onSubmit={handleSearchSubmit}>
        {/* Keep existing search query if present */}
        {params.has("q") && <input type="hidden" name="q" value={params.get("q")!} />}

        {/* Product Title Search */}
        <div className="border-b border-[#e2e8f0] pb-5">
          <button 
            className="w-full flex items-center justify-between py-2 transition-colors duration-200 text-left hover:text-[var(--color-navy)]"
            onClick={() => setIsSearchOpen(!isSearchOpen)}
            type="button"
            aria-expanded={isSearchOpen}
          >
            <h3 className="text-[15px] font-medium text-[var(--color-text-dark)]">Buscar por título</h3>
            <span className={`text-[var(--color-slate)] transition-transform duration-200 ${isSearchOpen ? "text-[var(--color-navy)]" : ""}`}>
              {isSearchOpen ? (
                <ChevronUp size={18} strokeWidth={2} />
              ) : (
                <ChevronDown size={18} strokeWidth={2} />
              )}
            </span>
          </button>
          
          {isSearchOpen && (
            <div className="mt-4">
              <div className="flex items-center overflow-hidden border border-[var(--color-steel)] bg-gradient-to-b from-white to-[#f9fafb] shadow-[inset_0_1px_3px_rgba(0,0,0,0.05)] focus-within:ring-2 focus-within:ring-[var(--color-navy)] focus-within:ring-opacity-20 transition-all duration-200">
                <span className="flex items-center justify-center pl-3 pr-1 text-[var(--color-slate)]">
                  <Search size={14} strokeWidth={2} />
                </span>
                <input
                  type="text"
                  name="titleSearch"
                  value={searchTerm}
                  onChange={handleSearchChange}
                  placeholder="Buscar productos..."
                  className="w-full py-2 px-1 bg-transparent border-0 outline-none text-[var(--color-text-dark)]"
                />
              </div>
            </div>
          )}
        </div>

        {filters.length === 0 && (
          <div className="p-5 text-center bg-gradient-to-b from-white to-[#f9fafb] shadow-[inset_0_1px_3px_rgba(0,0,0,0.05)] border border-[#dce3ec]">
            <div className="mb-3 flex justify-center">
              <div className="bg-gradient-to-b from-[var(--color-slate)] to-[var(--color-secondary)] p-2 text-white shadow-[0_2px_5px_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,0.15)]">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M13 13H11V7H13M13 17H11V15H13M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2Z" 
                    fill="currentColor"/>
                </svg>
              </div>
            </div>
            <p className="text-[var(--color-text-medium)]">No hay filtros disponibles para esta selección.</p>
          </div>
        )}

        {filters.map((filter) => {
          const filterId = `filter-${filter.id}`;
          
          // Check if this filter type has any applied values
          const hasAppliedFilter = (() => {
            const firstValueInput = filter.values[0]?.input as string | undefined;
            const parsedInput = firstValueInput ? parseInput(firstValueInput) : null;
            const filterKey = getFilterKey(parsedInput);
            
            if (filterKey) {
              // For price range filters
              if (filter.type === "PRICE_RANGE") {
                return params.has("minPrice") || params.has("maxPrice");
              }
              // For list type filters
              return params.has(filterKey);
            }
            return false;
          })();
        
          // Section is open if either manually opened or has applied filters
          const isOpen = openSections[filterId] !== false || hasAppliedFilter;
          
          switch (filter.type) {
            case "LIST":
              const firstValueInput = filter.values[0]?.input as string | undefined;
              const parsedInput = firstValueInput ? parseInput(firstValueInput) : null;
              const filterKey = getFilterKey(parsedInput);

              if (!filterKey || filter.values.length === 0) return null;

              return (
                <div key={filter.id} className="border-b border-[#e2e8f0] pb-5">
                  <button 
                    className="w-full flex items-center justify-between py-2 transition-colors duration-200 text-left hover:text-[var(--color-navy)]"
                    onClick={() => toggleSection(filterId)}
                    type="button"
                    aria-expanded={isOpen}
                  >
                    <h3 className="text-[15px] font-medium text-[var(--color-text-dark)]">{filter.label}</h3>
                    <span className={`text-[var(--color-slate)] transition-transform duration-200 ${isOpen ? "text-[var(--color-navy)]" : ""}`}>
                      {isOpen ? (
                        <ChevronUp size={18} strokeWidth={2} />
                      ) : (
                        <ChevronDown size={18} strokeWidth={2} />
                      )}
                    </span>
                  </button>
                  
                  {isOpen && (
                    <ul className="mt-3 space-y-2.5">
                      {filter.values.map((value: FilterValue) => {
                        const valueInputString = String(value.input);
                        const isChecked = isFilterApplied(filterKey, valueInputString);
                        return (
                          <li key={value.id}>
                            <label className="flex items-center cursor-pointer group">
                              <div className="relative mr-3">
                                <input
                                  type="checkbox"
                                  name={filterKey}
                                  value={valueInputString}
                                  checked={isChecked}
                                  onChange={handleCheckboxChange}
                                  className="absolute opacity-0 w-0 h-0"
                                />
                                <span className={`relative block w-[18px] h-[18px] rounded-md transition-all duration-200 ease-in-out 
                                  ${isChecked 
                                    ? "bg-gradient-to-b from-[var(--color-navy)] to-[var(--color-navy-hover)] border-[var(--color-navy)] shadow-[0_2px_4px_rgba(20,54,86,0.2),inset_0_1px_0_rgba(255,255,255,0.15)]" 
                                    : "border-[1.5px] border-[var(--color-slate)] bg-gradient-to-b from-white to-[#f9fafb] shadow-[inset_0_1px_3px_rgba(0,0,0,0.05)]"
                                  }`}>
                                  {isChecked && (
                                    <svg className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" width="10" height="8" viewBox="0 0 10 8" fill="none" xmlns="http://www.w3.org/2000/svg">
                                      <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                    </svg>
                                  )}
                                </span>
                              </div>
                              <div className="flex justify-between items-center flex-1 text-[14px] group-hover:text-[var(--color-text-dark)] transition-colors duration-200">
                                <span className={`${isChecked ? "text-[var(--color-text-dark)] font-medium" : "text-[var(--color-text-medium)]"}`}>
                                  {value.label}
                                </span>
                                <span className="text-[var(--color-slate)] text-[13px] bg-gradient-to-b from-[#f8fafc] to-[#f1f5f9] px-1.5 py-0.5 rounded-full text-center min-w-[24px]">{value.count}</span>
                              </div>
                            </label>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              );

            case "PRICE_RANGE":
              const priceValue = filter.values[0];
              const priceInputString = priceValue?.input as string | undefined;
              const priceInput = priceInputString ? parseInput(priceInputString) : null;
              // Provide sensible defaults if min/max are not in the filter data
              const min = priceInput?.price?.min ?? 0;
              const max = priceInput?.price?.max ?? 1000; // Example default max

              return (
                <div key={filter.id} className="border-b border-[#e2e8f0] pb-5">
                  <button 
                    className="w-full flex items-center justify-between py-2 transition-colors duration-200 text-left hover:text-[var(--color-navy)]"
                    onClick={() => toggleSection(filterId)}
                    type="button"
                    aria-expanded={isOpen}
                  >
                    <h3 className="text-[15px] font-medium text-[var(--color-text-dark)]">{filter.label}</h3>
                    <span className={`text-[var(--color-slate)] transition-transform duration-200 ${isOpen ? "text-[var(--color-navy)]" : ""}`}>
                      {isOpen ? (
                        <ChevronUp size={18} strokeWidth={2} />
                      ) : (
                        <ChevronDown size={18} strokeWidth={2} />
                      )}
                    </span>
                  </button>
                  
                  {isOpen && (
                    <div className="mt-4">
                      <div className="grid grid-cols-2 gap-3">
                        <div className="flex flex-col">
                          <label htmlFor="minPrice" className="mb-1.5 text-[13px] text-[var(--color-text-medium)]">
                            Desde
                          </label>
                          <div className="flex items-center overflow-hidden border border-[var(--color-steel)] bg-gradient-to-b from-white to-[#f9fafb] shadow-[inset_0_1px_3px_rgba(0,0,0,0.05)] focus-within:ring-2 focus-within:ring-[var(--color-navy)] focus-within:ring-opacity-20 transition-all duration-200">
                            <span className="flex items-center justify-center pl-3 pr-1 text-[var(--color-slate)]">
                              <DollarSign size={14} strokeWidth={2} />
                            </span>
                            <input
                              type="number"
                              name="minPrice"
                              id="minPrice"
                              defaultValue={currentMinPrice}
                              placeholder={min.toString()}
                              min={min}
                              max={currentMaxPrice || max}
                              onChange={handlePriceChange} // Usage is now after definition
                              className="w-full py-2 px-1 bg-transparent border-0 outline-none text-[var(--color-text-dark)] text-right"
                            />
                          </div>
                        </div>
                        
                        <div className="flex flex-col">
                          <label htmlFor="maxPrice" className="mb-1.5 text-[13px] text-[var(--color-text-medium)]">
                            Hasta
                          </label>
                          <div className="flex items-center overflow-hidden rounded-lg border border-[var(--color-steel)] bg-gradient-to-b from-white to-[#f9fafb] shadow-[inset_0_1px_3px_rgba(0,0,0,0.05)] focus-within:ring-2 focus-within:ring-[var(--color-navy)] focus-within:ring-opacity-20 transition-all duration-200">
                            <span className="flex items-center justify-center pl-3 pr-1 text-[var(--color-slate)]">
                              <DollarSign size={14} strokeWidth={2} />
                            </span>
                            <input
                              type="number"
                              name="maxPrice"
                              id="maxPrice"
                              defaultValue={currentMaxPrice}
                              placeholder={max?.toString() ?? ""}
                              min={currentMinPrice || min}
                              max={max}
                              onChange={handlePriceChange} // Usage is now after definition
                              className="w-full py-2 px-1 bg-transparent border-0 outline-none text-[var(--color-text-dark)] text-right"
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
          <div className="mt-6 pt-4 border-t border-[#e2e8f0] flex items-center justify-between">
            <h3 className="text-[14px] font-medium text-[var(--color-text-dark)]">Filtros aplicados</h3>
            <Link 
              to={clearFiltersPath} 
              onClick={(e) => { // Added onClick to use onFilterChange
                e.preventDefault();
                onFilterChange(new URLSearchParams(params.has('q') ? `?q=${params.get('q')}`: ''));
              }}
              className="flex items-center gap-2 py-1.5 px-3 rounded-lg bg-gradient-to-b from-[#f8fafc] to-[#f1f5f9] border border-[#dce3ec] text-[var(--color-text-medium)] text-[13px] font-medium shadow-[0_1px_2px_rgba(0,0,0,0.05),inset_0_1px_0_white] hover:shadow-[0_2px_4px_rgba(0,0,0,0.08),inset_0_1px_0_white] active:shadow-[inset_0_1px_3px_rgba(0,0,0,0.1)] transition-all duration-200" 
              preventScrollReset
            >
              <span>Borrar todos</span>
              <X size={14} strokeWidth={2.5} />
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
