import { Link } from "@remix-run/react";
import { X } from "lucide-react";
import type { Filter } from "@shopify/hydrogen/storefront-api-types";
import { useState, useEffect, useRef } from "react";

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
    const titleSearch = currentSearchParams.get('titleSearch');
    if (titleSearch && titleSearch.trim() !== '') {
      applied.push({
        key: 'titleSearch',
        value: titleSearch,
        label: 'Búsqueda',
        displayValue: titleSearch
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
        value: `${minPrice || ''},${maxPrice || ''}`,
        label: 'Precio',
        displayValue: priceLabel
      });
    }

    // Handle other filters
    currentFilters.forEach(filter => {
      filter.values.forEach(value => {
        const valueInput = parseInput(value.input as string);
        if (!valueInput) return;

        const [filterKey, filterValue] = Object.entries(valueInput)[0];
        
        // For boolean filters (like 'available')
        if (typeof filterValue === 'boolean') {
          const currentValue = currentSearchParams.get(filterKey);
          if (currentValue === String(filterValue)) {
            applied.push({
              key: filterKey,
              value: currentValue,
              label: filter.label,
              displayValue: value.label
            });
          }
        }
        // For category filters
        else if (filterKey === 'category' && typeof filterValue === 'object' && filterValue?.id) {
          const currentParams = currentSearchParams.getAll(filterKey);
          if (currentParams.some(param => {
            const parsedParam = parseInput(param);
            return parsedParam?.id === filterValue.id;
          })) {
            applied.push({
              key: filterKey,
              // Use the stringified input value that was used to set the param
              // Ensuring the 'value' here matches what would be in searchParams for comparison
              value: value.input as string, 
              label: filter.label,
              displayValue: value.label
            });
          }
        }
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
    <div className="flex flex-wrap gap-2 items-center">
      {displayedFilters.map((filter) => (
        <button
          key={`${filter.key}-${filter.value}`}
          onClick={(e) => removeFilter(filter.key, filter.value, e)}
          className="inline-flex items-center gap-1.5 py-1 pl-3 pr-2 text-sm rounded-lg bg-gradient-to-b from-gray-50 to-gray-100 border border-gray-200 text-gray-700 hover:border-gray-300 hover:shadow-sm transition-all duration-200"
        >
          <span className="font-medium">{filter.label}:</span>
          <span>{filter.displayValue}</span>
          <X className="h-4 w-4 text-gray-500" />
        </button>
      ))}
      
      {displayedFilters.length > 0 && (
        <button
          onClick={handleClearAllFilters}
          className="inline-flex items-center gap-1.5 py-1 px-3 text-sm rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors duration-200"
        >
          Limpiar filtros
        </button>
      )}
    </div>
  );
}