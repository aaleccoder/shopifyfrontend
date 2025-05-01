import {useState, useRef, useEffect} from 'react';
import {Form, useLocation} from '@remix-run/react';
import { Search, X, ChevronDown } from 'lucide-react';

// Define type for categories used in SearchForm
interface SearchCategory {
  name: string;
  handle: string;
}

// Define props for the main component
interface TopSearchBarProps {
  categories: SearchCategory[];
}

type Viewport = 'desktop' | 'mobile'; // Keep viewport type if needed internally

// Main TopSearchBar Component
export function TopSearchBar({ categories }: TopSearchBarProps) {
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);

  // Close mobile search on navigation
  const location = useLocation();
  useEffect(() => {
    setIsMobileSearchOpen(false);
  }, [location.pathname]);

  return (
    // Root div: only background, spans full width
    <div className="bg-white">
      {/* Desktop Search: Apply container/centering here */}
      <div className="hidden md:block container mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <SearchForm categories={categories} viewport="desktop" />
      </div>

      {/* Mobile Search Toggle: Needs padding to align */}
      <div className="flex md:hidden items-center justify-end px-4 sm:px-6 py-3">
        <SearchToggle onClick={() => setIsMobileSearchOpen(true)} />
      </div>

      {/* Mobile Search Overlay */}
      {isMobileSearchOpen && (
        <MobileSearchOverlay
          closeSearch={() => setIsMobileSearchOpen(false)}
          categories={categories}
        />
      )}
    </div>
  );
}

// Search Toggle Button (Mobile Only)
function SearchToggle({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="p-2 text-gray-600 hover:text-gray-900"
      aria-label="Abrir búsqueda"
    >
      <Search className="h-6 w-6" aria-hidden="true" />
    </button>
  );
}

// Search Form Component - Final Refinements
function SearchForm({ categories, viewport }: { categories: SearchCategory[]; viewport: 'desktop' | 'mobile' }) {
  const placeholder = "Buscar productos...";
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (viewport === 'mobile' && inputRef.current) {
      inputRef.current.focus();
    }
  }, [viewport]);

  return (
    <Form
      method="get"
      action="/search"
      className="flex w-full items-center rounded-md border border-gray-300 overflow-hidden focus-within:border-[var(--color-golden)] focus-within:ring-1 focus-within:ring-[var(--color-golden)] bg-white"
    >
      {/* Category Select */}
      <div className="relative border-r border-gray-300">
        <select
          name="category_handle"
          defaultValue="all" // Ensure 'all' category exists or adjust default
          className="h-10 appearance-none bg-transparent pl-3 pr-8 text-sm text-gray-700 focus:outline-none cursor-pointer hover:bg-gray-50"
          aria-label="Categoría de búsqueda"
        >
          {/* Add an "All" option manually if not in categories prop */}
          {/* <option value="all">Todo</option> */}
          {categories.map((category) => (
            <option key={category.handle} value={category.handle}>
              {category.name}
            </option>
          ))}
        </select>
        <ChevronDown
          className="absolute right-2 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500 pointer-events-none"
          aria-hidden="true"
        />
      </div>

      {/* Search Input */}
      <div className="relative flex-grow"> {/* Use flex-grow */}
        <input
          ref={inputRef}
          type="search"
          placeholder={placeholder}
          name="q"
          className="block w-full h-10 pl-3 pr-10 text-sm placeholder:text-gray-500 border-0 focus:outline-none focus:ring-0 bg-transparent"
          autoComplete="off"
        />
        {/* Search Icon inside input */}
        <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
          <Search className="h-5 w-5 text-gray-400" aria-hidden="true" />
        </div>
      </div>

      {/* Hidden Submit */}
      <button type="submit" className="sr-only">
        Buscar
      </button>
    </Form>
  );
}

// Mobile Search Overlay Component - Ensure z-index is high enough
function MobileSearchOverlay({ closeSearch, categories }: { closeSearch: () => void; categories: SearchCategory[] }) {
  // Prevent background scroll when overlay is open
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-40 bg-black bg-opacity-50 backdrop-blur-sm md:hidden"
      onClick={closeSearch} // Close on backdrop click
      aria-modal="true"
      role="dialog"
    >
      <div
        className="absolute inset-x-0 top-0 p-4"
         // Prevent closing when clicking inside the form area
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 bg-white p-2 rounded-md shadow-lg">
            <SearchForm categories={categories} viewport="mobile" />
            <button
              type="button"
              onClick={closeSearch}
              className="p-2 text-gray-500 hover:text-gray-800 flex-shrink-0"
              aria-label="Cerrar búsqueda"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
        </div>
      </div>
    </div>
  );
}