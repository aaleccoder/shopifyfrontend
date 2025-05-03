import { Form, useSearchParams, useLocation, Link } from "@remix-run/react";
import type { Collection, Filter, FilterValue } from "@shopify/hydrogen/storefront-api-types"; // Import Collection type
import { useState } from "react";
import { X, ChevronDown, ChevronUp, DollarSign } from "lucide-react";

// Helper to get a structured representation of applied filters from URL params
function getAppliedFiltersFromParams(params: URLSearchParams) {
  const applied: Record<string, string[]> = {};
  params.forEach((value, key) => {
    // Exclude query and cursor parameters
    if (key !== 'q' && key !== 'cursor') {
      if (!applied[key]) {
        applied[key] = [];
      }
      applied[key].push(value);
    }
  });
  return applied;
}

interface FilterSidebarProps {
  filters: Filter[];
  availableCollections?: (Pick<Collection, "id" | "title" | "handle">)[]; // Use Pick for specific fields
  className?: string;
}

export function FilterSidebar({ filters, availableCollections, className = "" }: FilterSidebarProps) {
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

  // Function to get the primary key from the parsed input (e.g., 'productType', 'price', 'collectionId')
  function getFilterKey(parsedInput: Record<string, any> | null): string | null {
    if (!parsedInput) return null;
    // Handle specific keys first
    if ('available' in parsedInput) return 'available';
    if ('price' in parsedInput) return 'price'; // Although price is handled separately
    if ('collectionId' in parsedInput) return 'collectionId';
    if ('productType' in parsedInput) return 'productType';
    if ('productVendor' in parsedInput) return 'productVendor';
    // Fallback to the first key if none of the specific ones match
    return Object.keys(parsedInput)[0] || null;
  }

  // Function to check if a specific filter value is currently applied
  function isFilterApplied(filterKey: string | null, valueInput: string): boolean {
    if (!filterKey) return false;

    try {
      const parsedValueInput = parseInput(valueInput);
      if (!parsedValueInput) return false;

      const actualKey = Object.keys(parsedValueInput)[0];
      // Use handle for collections, otherwise use the value directly
      const actualValue = actualKey === 'collectionHandle' ? parsedValueInput[actualKey] : parsedValueInput[actualKey];

      // Ensure the key derived from the input matches the filterKey passed in
      // Adjust for collectionHandle key
      const expectedKey = actualKey === 'collectionHandle' ? 'collectionHandle' : actualKey;
      if (expectedKey !== filterKey) {
        console.warn(`Mismatch in isFilterApplied: filterKey=${filterKey}, actualKey=${actualKey}, expectedKey=${expectedKey}`);
        return false;
      }

      const currentParamsForKey = params.getAll(expectedKey); // Use expectedKey

      // Handle boolean 'available' filter
      if (actualKey === 'available') {
        return currentParamsForKey.includes(String(actualValue));
      }

      // Handle string-based filters like 'collectionHandle', 'productType', 'productVendor'
      if (typeof actualValue === 'string') {
        return currentParamsForKey.includes(actualValue);
      }

      // Handle potential object-based filters (like category in previous version, though less common now)
      // If the actualValue is an object, we might need to compare specific properties (e.g., id)
      // This part might need adjustment if complex object filters are used.
      if (typeof actualValue === 'object' && actualValue !== null && 'id' in actualValue) {
         const idToMatch = (actualValue as { id: string }).id;
         return currentParamsForKey.some(paramValueString => {
           const parsedParam = parseInput(paramValueString);
           // Check if the parsed param is an object and has the same id
           return typeof parsedParam === 'object' && parsedParam !== null && 'id' in parsedParam && (parsedParam as { id: string }).id === idToMatch;
         });
      }


      // Default fallback (should ideally not be reached with current filter types)
      console.warn(`Unhandled filter type in isFilterApplied for key: ${actualKey}`);
      return false;

    } catch (error) {
      console.error("Error in isFilterApplied:", error);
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
    const valueInputString = checkbox.value; // JSON string like {"available": true} or {"collectionHandle": "handle"}
    const isChecked = checkbox.checked;

    const newParams = new URLSearchParams(params);

    try {
      const parsedValueInput = parseInput(valueInputString);
      if (!parsedValueInput) return;

      // Determine the actual key and value from the input JSON
      const actualKey = Object.keys(parsedValueInput)[0];
      const actualValue = parsedValueInput[actualKey];
      // Use handle for collections, otherwise stringify value
      const valueToSet = actualKey === 'collectionHandle' ? String(actualValue) : String(actualValue);
      const paramKey = actualKey === 'collectionHandle' ? 'collectionHandle' : actualKey; // Use 'collectionHandle' as param key

      if (!paramKey) {
         console.warn("Could not determine filter key from input JSON:", valueInputString);
         return;
      }

      // --- Handle 'available' filter (single choice boolean) ---
      if (paramKey === 'available') {
        if (isChecked) {
          newParams.set(paramKey, valueToSet);
        } else {
          if (newParams.get(paramKey) === valueToSet) {
            newParams.delete(paramKey);
          }
        }
      }
      // --- Handle other list filters (multi-choice like collectionHandle, productType) ---
      else {
        if (isChecked) {
          newParams.append(paramKey, valueToSet); // Use paramKey
        } else {
          const currentValues = newParams.getAll(paramKey); // Use paramKey
          newParams.delete(paramKey); // Use paramKey
          currentValues.forEach(val => {
            if (val !== valueToSet) {
              newParams.append(paramKey, val); // Use paramKey
            }
          });
        }
      }

      // Reset pagination cursor when filters change
      newParams.delete('cursor');

      setParams(newParams, { preventScrollReset: true }); // Update URL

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

      setParams(newParams, { preventScrollReset: true }); // Update URL
    }
  }

  // Collections section is now separate from filters
  const collectionSection = availableCollections && availableCollections.length > 0 ? (
    <div className="border-b border-[#e2e8f0] pb-5">
      <button 
        className="w-full flex items-center justify-between py-2 transition-colors duration-200 text-left hover:text-[var(--color-navy)]"
        onClick={() => toggleSection('collections')}
        type="button"
        aria-expanded={openSections['collections'] !== false}
      >
        <h3 className="text-[15px] font-medium text-[var(--color-text-dark)]">Colecciones</h3>
        <span className={`text-[var(--color-slate)] transition-transform duration-200 ${openSections['collections'] !== false ? "text-[var(--color-navy)]" : ""}`}>
          {openSections['collections'] !== false ? (
            <ChevronUp size={18} strokeWidth={2} />
          ) : (
            <ChevronDown size={18} strokeWidth={2} />
          )}
        </span>
      </button>
      
      {openSections['collections'] !== false && (
        <ul className="mt-3 space-y-2.5">
          {availableCollections.map((collection) => (
            <li key={collection.id}>
              <Link
                to={`/collections/${collection.handle}`}
                className="flex items-center text-[14px] text-[var(--color-text-medium)] hover:text-[var(--color-text-dark)] transition-colors duration-200"
                prefetch="intent"
              >
                {collection.title}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  ) : null;

  return (
    // Remove md:sticky md:top-[120px] md:self-start from this div
    <div className={`${className}`}> 
      {/* Collections Section - Always show first */}
      {collectionSection}
      
      {/* Other Filters */}
      <Form method="get" action={location.pathname} className="space-y-6">
        {/* Keep existing search query if present */}
        {params.has("q") && <input type="hidden" name="q" value={params.get("q")!} />}

        {/* Show no filters message if no collections and no filters */}
        {!collectionSection && filters.length === 0 && (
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
          const isOpen = openSections[filterId] !== false; // Default to open
          
          switch (filter.type) {
            case "LIST":
              const firstValueInput = filter.values[0]?.input as string | undefined;
              const parsedInput = firstValueInput ? parseInput(firstValueInput) : null;
              // Get the key, ensuring it's 'collectionHandle' for our manual filter
              const filterKey = filter.id === 'filter-collections' ? 'collectionHandle' : getFilterKey(parsedInput);

              if (!filterKey || filter.values.length === 0) return null;

              // Special handling for manually added collection filter's count display
              const showCount = filter.id !== 'filter-collections';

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
                        const valueInputString = String(value.input); // JSON string like {"collectionHandle": "handle"}
                        // Pass the correct key ('collectionHandle' or derived key)
                        const isChecked = isFilterApplied(filterKey, valueInputString);
                        return (
                          <li key={value.id}>
                            <label className="flex items-center cursor-pointer group">
                              <div className="relative mr-3">
                                <input
                                  type="checkbox"
                                  // Use the correct filter key as the name
                                  name={filterKey}
                                  value={valueInputString} // Pass the full JSON string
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
                                {/* Conditionally render count */}
                                {showCount && value.count > 0 && (
                                   <span className="text-[var(--color-slate)] text-[13px] bg-gradient-to-b from-[#f8fafc] to-[#f1f5f9] px-1.5 py-0.5 rounded-full text-center min-w-[24px]">{value.count}</span>
                                )}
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
              console.warn(`Unsupported filter type encountered: ${filter.type}`); // Add warning for unsupported types
              return null; // Don't render unsupported filter types
          }
        })}

        {/* Applied Filters & Clear Button */}
        {Object.keys(appliedFilters).length > 0 && (
          <div className="mt-6 pt-4 border-t border-[#e2e8f0] flex items-center justify-between">
            <h3 className="text-[14px] font-medium text-[var(--color-text-dark)]">Filtros aplicados</h3>
            <Link 
              to={clearFiltersPath} 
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
