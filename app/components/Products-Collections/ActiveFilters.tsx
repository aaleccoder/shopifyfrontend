import { Link } from "@remix-run/react";
import { X } from "lucide-react";
import type { Filter } from "@shopify/hydrogen/storefront-api-types";
import { useState, useEffect, useRef } from "react";
import { useTranslation } from 'react-i18next';

interface ActiveFiltersProps {
  filters: Filter[];
  searchParams: URLSearchParams;
  onFilterChange: (newSearchParams: URLSearchParams) => void;
}

// Define a type for the filters that will be displayed
type DisplayedFilter = {
  key: string;
  value: string;
  label: string;
  displayValue: string;
};

export function ActiveFilters({ filters, searchParams, onFilterChange }: ActiveFiltersProps) {
  const { t } = useTranslation();
  // Function to parse JSON input string safely
  function parseInput(input: string): Record<string, any> | null {
    try {
      const parsed = JSON.parse(input);
      if (typeof parsed === 'object' && parsed !== null) {
        return parsed;
      }
      return null;
    } catch {
      return null;
    }
  }

  // Helper function to calculate the filters to be displayed based on current props
  function calculateAppliedFilters(
    currentSearchParams: URLSearchParams,
    currentFilters: Filter[],
  ): DisplayedFilter[] {
    const applied: DisplayedFilter[] = [];

    // Handle title search filter
    const titleSearchValue = currentSearchParams.get('titleSearch');
    if (titleSearchValue) {
      applied.push({
        key: 'titleSearch',
        value: titleSearchValue,
        label: 'Búsqueda',
        displayValue: titleSearchValue
      });
    }

    // Handle price range filters
    const minPrice = currentSearchParams.get('minPrice');
    const maxPrice = currentSearchParams.get('maxPrice');
    if (minPrice || maxPrice) {
      let priceLabel = '';
      if (minPrice && maxPrice) {
        priceLabel = `$${minPrice} - $${maxPrice}`;
      } else if (minPrice) {
        priceLabel = `Desde $${minPrice}`;
      } else if (maxPrice) {
        priceLabel = `Hasta $${maxPrice}`;
      }
      
      applied.push({
        key: 'price',
        value: `${minPrice || ''},${maxPrice || ''}`, // This value is unique to price, not directly in params
        label: 'Precio',
        displayValue: priceLabel
      });
    }

    // Handle other filters
    currentFilters.forEach(filter => {
      filter.values.forEach(value => {
        const rawValueInput = value.input as string; // e.g. {"available": true} or {"category": {"id": "gid://..."}}
        const parsedOuterInput = parseInput(rawValueInput);
        if (!parsedOuterInput) return;

        const [filterKey, innerValue] = Object.entries(parsedOuterInput)[0]; // filterKey: "available", innerValue: true OR filterKey: "category", innerValue: {id: "gid://..."}
        
        // For boolean filters (like 'available')
        if (typeof innerValue === 'boolean') {
          const valueAsString = String(innerValue); // "true" or "false"
          if (currentSearchParams.get(filterKey) === valueAsString) {
            applied.push({
              key: filterKey,
              value: valueAsString, // Store the string "true" or "false"
              label: filter.label,
              displayValue: value.label
            });
          }
        }
        // For category filters
        else if (filterKey === 'category' && typeof innerValue === 'object' && innerValue?.id) {
          // The value stored in searchParams for categories is the stringified innerValue
          const valueAsStringInParams = JSON.stringify(innerValue); // e.g. '{"id":"gid://..."}'
          const currentParamsForKey = currentSearchParams.getAll(filterKey);

          if (currentParamsForKey.includes(valueAsStringInParams)) {
            applied.push({
              key: filterKey,
              value: valueAsStringInParams, // This is the value to use for removal
              label: filterKey === 'category' ? 'Subcategorías' : filter.label,
              displayValue: value.label
            });
          }
        }
        // Potentially other filter types in the future
      });
    });
    return applied;
  }

  const [displayedFilters, setDisplayedFilters] = useState<DisplayedFilter[]>(() =>
    calculateAppliedFilters(searchParams, filters)
  );
  const optimisticUpdateRef = useRef(false);

  useEffect(() => {
    if (optimisticUpdateRef.current) {
      optimisticUpdateRef.current = false;
      return;
    }
    setDisplayedFilters(calculateAppliedFilters(searchParams, filters));
  }, [searchParams, filters]);


  // Function to remove a specific filter
  function removeFilter(keyToRemove: string, valueToRemove: string, event: React.MouseEvent<HTMLButtonElement>) {
    // Immediately update the displayed filters
    setDisplayedFilters(prevFilters =>
      prevFilters.filter(f => !(f.key === keyToRemove && f.value === valueToRemove))
    );
    optimisticUpdateRef.current = true;

    const newParams = new URLSearchParams(searchParams);
    
    if (keyToRemove === 'price') {
      newParams.delete('minPrice');
      newParams.delete('maxPrice');
    } else if (keyToRemove === 'category') {
      const currentValues = newParams.getAll(keyToRemove);
      newParams.delete(keyToRemove);
      currentValues.forEach(val => {
        // valueToRemove is the original stringified JSON from value.input
        if (val !== valueToRemove) {
          newParams.append(keyToRemove, val);
        }
      });
    } else if (keyToRemove === 'titleSearch') {
      newParams.delete('titleSearch');
    } else {
      newParams.delete(keyToRemove); // For other types like boolean 'available'
    }
    
    onFilterChange(newParams);
  }

  // Function to handle clearing all filters
  function handleClearAllFilters() {
    setDisplayedFilters([]);
    optimisticUpdateRef.current = true;
    onFilterChange(new URLSearchParams());
  }

  if (displayedFilters.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2 items-center bg-white/50 backdrop-blur-[2px] p-2 sm:p-3">
      <div className="flex flex-wrap gap-2 w-full">
        {displayedFilters.map((filter) => (
          <button
            key={`${filter.key}-${filter.value}`}
            onClick={(e) => removeFilter(filter.key, filter.value, e)}
            className="group inline-flex items-center gap-1.5 py-2 sm:py-1.5 pl-3 pr-2 text-sm font-medium rounded-md bg-gradient-to-b from-white to-gray-50 border border-gray-200 text-gray-800 hover:border-gray-300 hover:from-gray-50 hover:to-gray-100 active:to-gray-200 shadow-sm hover:shadow ring-2 ring-transparent hover:ring-gray-200/50 active:ring-gray-300/50 focus:outline-none focus:ring-blue-200/50 transition-all duration-200 touch-manipulation"
            aria-label={`Remove ${filter.label} filter: ${filter.displayValue}`}
            style={{WebkitTapHighlightColor: 'transparent'}}
          >
            <span className="flex items-baseline gap-1.5 min-w-0">
              <span className="text-gray-500 truncate">{filter.label}:</span>
              <span className="text-gray-900 truncate">{filter.displayValue}</span>
            </span>
            <span className="flex-shrink-0 rounded-full p-1 -mr-0.5 hover:bg-gray-200/50 transition-colors group-hover:bg-gray-200/80 active:bg-gray-300/80">
              <X className="h-3.5 w-3.5 text-gray-400 group-hover:text-gray-600" strokeWidth={2.5} />
            </span>
          </button>
        ))}
        
        {displayedFilters.length > 0 && (
          <button
            onClick={handleClearAllFilters}
            className="ml-auto inline-flex items-center gap-1.5 py-2 sm:py-1.5 px-3 text-sm font-medium rounded-md text-gray-700 hover:text-gray-900 hover:bg-gray-100/80 active:bg-gray-200/50 focus:outline-none focus:ring-2 focus:ring-gray-200 transition-all duration-200 touch-manipulation"
            aria-label="Clear all filters"
            style={{WebkitTapHighlightColor: 'transparent'}}
          >
            <span className="truncate">Limpiar filtros</span>
          </button>
        )}
      </div>
    </div>
  );
}