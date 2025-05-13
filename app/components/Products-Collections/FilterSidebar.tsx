import { Form, useSearchParams, useLocation, Link } from "@remix-run/react";
import type { Filter, FilterValue } from "@shopify/hydrogen/storefront-api-types";
import { useState, useEffect, useRef } from "react";
import { X, ChevronDown, ChevronUp, DollarSign } from "lucide-react";
import { useTranslation } from 'react-i18next';

interface FilterSidebarProps {
  filters: Filter[];
  collections: CollectionLink[]; // Added collections prop
  className?: string;
  onFilterChange: (newSearchParams: URLSearchParams) => void;
  onClose?: () => void; // Added for closing from parent
  isOpen?: boolean; // Added to control from parent
}

// Define the structure for a collection link
export interface CollectionLink { // Added export
  handle: string;
  title: string;
}

export function FilterSidebar({ 
  filters, 
  collections, // Destructure collections
  className = "", 
  onFilterChange, 
  onClose,
  isOpen 
}: FilterSidebarProps) {
  const { t } = useTranslation();
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  // Initialize all sections as open by creating an object with all filter IDs set to true
  const [openSections, setOpenSections] = useState<Record<string, boolean>>(() => {
    const initialSections = Object.fromEntries(filters.map(filter => [`filter-${filter.id}`, false]));
    initialSections['collections-filter-section'] = true; // Default collections section to open
    return initialSections;
  });
  const appliedFilters = getAppliedFiltersFromParams(params);
  const sidebarRef = useRef<HTMLDivElement>(null);

  // Handle clicking outside the sidebar
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (sidebarRef.current && !sidebarRef.current.contains(event.target as Node) && onClose) {
        onClose();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [onClose]);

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
  const currentCollectionHandle = params.get('collection'); // Get current collection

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

  // MODIFIED: Renamed from handlePriceChange and adjusted to be called explicitly
  function applyPriceFilters(formElement: HTMLFormElement | null) {
    if (!formElement) return;

    const formData = new FormData(formElement);
    const newParams = new URLSearchParams(params); // Start with current params to preserve other filters

    // Set new price values (or clear if empty)
    const minPrice = formData.get('minPrice')?.toString() || '';
    const maxPrice = formData.get('maxPrice')?.toString() || '';

    if (minPrice) {
      newParams.set('minPrice', minPrice);
    } else {
      newParams.delete('minPrice');
    }

    if (maxPrice) {
      newParams.set('maxPrice', maxPrice);
    } else {
      newParams.delete('maxPrice');
    }

    // Reset pagination cursor when filters change
    newParams.delete('cursor');

    onFilterChange(newParams);
  }

  // NEW: Function to handle collection selection
  function handleCollectionSelect(collectionHandle: string | null) {
    const newParams = new URLSearchParams(params);
    if (collectionHandle) {
      newParams.set('collection', collectionHandle);
    } else {
      // "All Collections" selected, remove the collection filter
      newParams.delete('collection');
    }
    newParams.delete('cursor'); // Reset pagination
    onFilterChange(newParams);
  }

  return (
    <div 
      ref={sidebarRef}
      className={`${className} flex flex-col`} // Removed max-h-screen
    > 
      {/* Filter Form with scrollable area */}
      <Form method="get" action={location.pathname} className="flex-1"> {/* Removed overflow-y-auto and scrollbar classes */}
        {/* Keep existing search query if present */}
        {params.has("q") && <input type="hidden" name="q" value={params.get("q")!} />}

        {/* Hidden titleSearch input for form submission */}
        {params.has("titleSearch") && <input type="hidden" name="titleSearch" value={params.get("titleSearch")!} />}

        {/* Collections Filter Section */}
        <div className="py-3 border-b border-gray-200/80 shadow-[inset_0_-1px_0_rgba(0,0,0,0.02)]">
          <button 
            className="w-full flex items-center justify-between py-2.5 transition-colors duration-200 text-left hover:text-[var(--color-navy)]"
            onClick={() => toggleSection('collections-filter-section')}
            type="button"
            aria-expanded={openSections['collections-filter-section']}
          >
            <h3 className="text-[15px] font-medium text-[var(--color-text-dark)]">
              {t('collections.title')}
            </h3>
            <span className={`flex items-center justify-center w-6 h-6 rounded-full bg-gradient-to-b from-white to-[#f5f7fa] border border-[#dce3ec] shadow-sm text-[var(--color-slate)] transition-all duration-200 ${openSections['collections-filter-section'] ? "text-[var(--color-navy)] transform rotate-180" : ""}`}>
              {openSections['collections-filter-section'] ? (
                <ChevronUp size={14} strokeWidth={2.5} />
              ) : (
                <ChevronDown size={14} strokeWidth={2.5} />
              )}
            </span>
          </button>
          {openSections['collections-filter-section'] && (
            <div className="pt-2 pb-1 px-3.5 space-y-1.5">
              {/* All Collections Link */}
              <button
                type="button"
                onClick={() => handleCollectionSelect(null)}
                className={`block w-full text-left py-2 px-3.5 rounded-lg text-sm transition-all duration-150 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]
                  ${!currentCollectionHandle 
                    ? 'font-medium text-[var(--color-navy)] bg-gradient-to-r from-gray-100 to-white shadow-sm hover:shadow-md' 
                    : 'text-gray-700 hover:bg-gray-100/80 hover:text-[var(--color-navy)]'}`}
              >
                {/* Using hardcoded Spanish text, replace with t('...') if keys are available */}
                Todas las colecciones
              </button>
              {/* Individual Collection Links */}
              {collections && collections.map((collection) => (
                <button
                  type="button"
                  key={collection.handle}
                  onClick={() => handleCollectionSelect(collection.handle)}
                  className={`block w-full text-left py-2 px-3.5 rounded-lg text-sm transition-all duration-150 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]
                    ${currentCollectionHandle === collection.handle 
                      ? 'font-medium text-[var(--color-navy)] bg-gradient-to-r from-gray-100 to-white shadow-sm hover:shadow-md' 
                      : 'text-gray-700 hover:bg-gray-100/80 hover:text-[var(--color-navy)]'}`}
                >
                  {collection.title}
                </button>
              ))}
            </div>
          )}
        </div>

        {filters.length === 0 && !collections?.length && ( // Adjusted condition
          <div className="p-5 text-center bg-gradient-to-b from-white to-[#f9fafb] shadow-[inset_0_1px_3px_rgba(0,0,0,0.05)] border border-[#dce3ec] overflow-auto rounded-lg">
            <p className="text-sm text-gray-500">{t('search.noFiltersAvailable')}</p> 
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
          console.log(filters);
        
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
                    className="w-full flex items-center justify-between py-2.5 transition-colors duration-200 text-left hover:text-[var(--color-navy)]"
                    onClick={() => toggleSection(filterId)}
                    type="button"
                    aria-expanded={isOpen}
                  >
                    <h3 className="text-[15px] font-medium text-[var(--color-text-dark)]">
                      {filterKey === 'category' ? 'Subcategorías' : 
                       filterKey === 'available' ? 'Estado del producto' : 
                       filter.label}
                    </h3>
                    <span className={`flex items-center justify-center w-6 h-6 rounded-full bg-gradient-to-b from-white to-[#f5f7fa] border border-[#dce3ec] shadow-sm text-[var(--color-slate)] transition-all duration-200 ${isOpen ? "text-[var(--color-navy)] transform rotate-180" : ""}`}>
                      {isOpen ? (
                        <ChevronUp size={14} strokeWidth={2.5} />
                      ) : (
                        <ChevronDown size={14} strokeWidth={2.5} />
                      )}
                    </span>
                  </button>
                  
                  {isOpen && (
                    <ul className="mt-3 space-y-2.5 pr-1 py-1"> {/* Removed max-h-[300px] overflow-y-auto */}
                      {filter.values.map((value: FilterValue) => {
                        const valueInputString = String(value.input);
                        const isChecked = isFilterApplied(filterKey, valueInputString);
                        return (
                          <li key={value.id}>
                            <label className="flex items-center justify-between w-full cursor-pointer group py-1">
                              <div className="flex items-center min-w-0">
                                <div className="flex items-center justify-center h-5 w-5 mr-2.5 flex-shrink-0">
                                  <input
                                    type="checkbox"
                                    name={filterKey}
                                    value={valueInputString}
                                    checked={isChecked}
                                    onChange={handleCheckboxChange}
                                    className="absolute opacity-0 w-0 h-0"
                                  />
                                  <span className={`inline-flex items-center justify-center w-[18px] h-[18px] rounded-md transition-all duration-200 ease-in-out 
                                    ${isChecked 
                                      ? "bg-gradient-to-b from-[var(--color-navy)] to-[var(--color-navy-hover)] border-[var(--color-navy)] shadow-[0_2px_4px_rgba(20,54,86,0.2),inset_0_1px_0_rgba(255,255,255,0.15)]" 
                                      : "border-[1.5px] border-[var(--color-slate)] bg-gradient-to-b from-white to-[#f9fafb] shadow-[inset_0_1px_3px_rgba(0,0,0,0.05)]"
                                    }`}>
                                    {isChecked && (
                                      <svg width="10" height="8" viewBox="0 0 10 8" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                      </svg>
                                    )}
                                  </span>
                                </div>
                                <span className={`truncate text-[14px] ${isChecked ? "text-[var(--color-text-dark)] font-medium" : "text-[var(--color-text-medium)]"} group-hover:text-[var(--color-text-dark)] transition-colors duration-200 leading-5`}>
                                  {value.label}
                                </span>
                              </div>
                              <span className="ml-2 flex-shrink-0 text-[var(--color-slate)] text-[13px] bg-gradient-to-b from-[#f8fafc] to-[#f1f5f9] px-1.5 py-0.5 rounded-full text-center min-w-[24px] border border-[#e2e8f0] shadow-[inset_0_1px_0_white]">{value.count}</span>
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
                    className="w-full flex items-center justify-between py-2.5 transition-colors duration-200 text-left hover:text-[var(--color-navy)]"
                    onClick={() => toggleSection(filterId)}
                    type="button"
                    aria-expanded={isOpen}
                  >
                    <h3 className="text-[15px] font-medium text-[var(--color-text-dark)]">
                      {filter.label}
                    </h3>
                    <span className={`flex items-center justify-center w-6 h-6 rounded-full bg-gradient-to-b from-white to-[#f5f7fa] border border-[#dce3ec] shadow-sm text-[var(--color-slate)] transition-all duration-200 ${isOpen ? "text-[var(--color-navy)] transform rotate-180" : ""}`}>
                      {isOpen ? (
                        <ChevronUp size={14} strokeWidth={2.5} />
                      ) : (
                        <ChevronDown size={14} strokeWidth={2.5} />
                      )}
                    </span>
                  </button>
                  
                  {isOpen && (
                    <div className="mt-4">
                      <div className="grid grid-cols-2 gap-3">
                        <div className="flex flex-col">
                          <label htmlFor="minPrice" className="mb-1.5 text-[13px] text-[var(--color-text-medium)]">
                            {t('collections.filters.priceRange.from')}
                          </label>
                          <div className="flex items-center overflow-hidden rounded-lg border border-[var(--color-steel)] bg-gradient-to-b from-white to-[#f9fafb] shadow-[inset_0_1px_3px_rgba(0,0,0,0.05)] focus-within:ring-2 focus-within:ring-[var(--color-navy)] focus-within:ring-opacity-20 transition-all duration-200">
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
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  applyPriceFilters(e.currentTarget.form);
                                }
                              }}
                              className="w-full py-2 px-1 bg-transparent border-0 outline-none text-[var(--color-text-dark)] text-right"
                            />
                          </div>
                        </div>
                        
                        <div className="flex flex-col">
                          <label htmlFor="maxPrice" className="mb-1.5 text-[13px] text-[var(--color-text-medium)]">
                            {t('collections.filters.priceRange.to')}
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
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  applyPriceFilters(e.currentTarget.form);
                                }
                              }}
                              className="w-full py-2 px-1 bg-transparent border-0 outline-none text-[var(--color-text-dark)] text-right"
                            />
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => applyPriceFilters(e.currentTarget.form)}
                        className="mt-4 w-full py-2 px-3 rounded-md text-sm font-medium text-white bg-[var(--color-navy)] hover:bg-[var(--color-navy-hover)] shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[var(--color-navy)] transition-colors duration-150"
                      >
                        {t('collections.filters.priceRange.apply')}
                      </button>
                    </div>
                  )}
                </div>
              );

            default:
              return null; // Don't render unsupported filter types
          }
        })}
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
