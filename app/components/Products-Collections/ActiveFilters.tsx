import { Link } from "@remix-run/react";
import { X } from "lucide-react";
import type { Filter } from "@shopify/hydrogen/storefront-api-types";

interface ActiveFiltersProps {
  filters: Filter[];
  searchParams: URLSearchParams;
  onFilterChange: (newSearchParams: URLSearchParams) => void; // Added this line
}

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

  // Get all currently applied filters
  const appliedFilters: Array<{
    key: string;
    value: string;
    label: string;
    displayValue: string;
  }> = [];

  // Handle title search filter
  const titleSearch = searchParams.get('titleSearch');
  if (titleSearch && titleSearch.trim() !== '') {
    appliedFilters.push({
      key: 'titleSearch',
      value: titleSearch,
      label: 'Búsqueda',
      displayValue: titleSearch
    });
  }

  // Handle price range filters
  const minPrice = searchParams.get('minPrice');
  const maxPrice = searchParams.get('maxPrice');
  if (minPrice || maxPrice) {
    let priceLabel = '';
    if (minPrice && maxPrice) {
      priceLabel = `$${minPrice} - $${maxPrice}`;
    } else if (minPrice) {
      priceLabel = `Desde $${minPrice}`;
    } else if (maxPrice) {
      priceLabel = `Hasta $${maxPrice}`;
    }
    
    appliedFilters.push({
      key: 'price',
      value: `${minPrice || ''},${maxPrice || ''}`,
      label: 'Precio',
      displayValue: priceLabel
    });
  }

  // Handle other filters
  filters.forEach(filter => {
    filter.values.forEach(value => {
      const valueInput = parseInput(value.input as string);
      if (!valueInput) return;

      const [filterKey, filterValue] = Object.entries(valueInput)[0];
      const currentValue = searchParams.get(filterKey);
      
      if (currentValue) {
        // For boolean filters (like 'available')
        if (typeof filterValue === 'boolean') {
          if (currentValue === String(filterValue)) {
            appliedFilters.push({
              key: filterKey,
              value: currentValue,
              label: filter.label,
              displayValue: value.label
            });
          }
        }
        // For category filters
        else if (filterKey === 'category' && filterValue.id) {
          const currentParams = searchParams.getAll(filterKey);
          if (currentParams.some(param => {
            const parsed = parseInput(param);
            return parsed?.id === filterValue.id;
          })) {
            appliedFilters.push({
              key: filterKey,
              value: JSON.stringify(filterValue),
              label: filter.label,
              displayValue: value.label
            });
          }
        }
      }
    });
  });

  if (appliedFilters.length === 0) return null;

  // Function to create URL without a specific filter
  // Modified to call onFilterChange instead of returning a URL string
  function removeFilter(key: string, value: string) {
    const newParams = new URLSearchParams(searchParams);
    
    if (key === 'price') {
      newParams.delete('minPrice');
      newParams.delete('maxPrice');
    } else if (key === 'category') {
      const currentValues = newParams.getAll(key);
      newParams.delete(key);
      currentValues.forEach(val => {
        if (val !== value) {
          newParams.append(key, val);
        }
      });
    } else if (key === 'titleSearch') {
      newParams.delete('titleSearch');
    } else {
      newParams.delete(key);
    }
    
    onFilterChange(newParams); // Call the callback with updated params
  }

  return (
    <div className="flex flex-wrap gap-2 items-center">
      {appliedFilters.map((filter, index) => (
        <button // Changed Link to button
          key={`${filter.key}-${filter.value}`}
          onClick={() => removeFilter(filter.key, filter.value)} // Call removeFilter onClick
          className="inline-flex items-center gap-1.5 py-1 pl-3 pr-2 text-sm rounded-lg bg-gradient-to-b from-gray-50 to-gray-100 border border-gray-200 text-gray-700 hover:border-gray-300 hover:shadow-sm transition-all duration-200"
        >
          <span className="font-medium">{filter.label}:</span>
          <span>{filter.displayValue}</span>
          <X className="h-4 w-4 text-gray-500" />
        </button>
      ))}
      
      {appliedFilters.length > 0 && (
        <button // Changed Link to button
          onClick={() => onFilterChange(new URLSearchParams())} // Clear all filters by passing empty params
          className="inline-flex items-center gap-1.5 py-1 px-3 text-sm rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors duration-200"
        >
          Limpiar filtros
        </button> // Changed Link to button
      )}
    </div>
  );
}