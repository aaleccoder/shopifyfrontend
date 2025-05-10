import {useRef, useEffect, useState} from 'react';
import {Form, useNavigate, useSearchParams, type FormProps} from '@remix-run/react';
import {Search, X} from 'lucide-react'; // Import both Search and X icons

// Remove onSubmit from FormProps and add onAfterSubmit
type SearchFormProps = Omit<FormProps, 'children' | 'onSubmit'> & {
  placeholder?: string;
  onAfterSubmit?: () => void; // New prop for callback after submission
};

/**
 * A search form component that redirects to the collections/all route with a title filter.
 * Includes responsive styling and focuses input on Cmd+K.
 */
export function SearchForm({
  placeholder = 'Buscar productos...', // Default placeholder
  onAfterSubmit, // Destructure the new prop
  ...props // props will not contain a conflicting onSubmit
}: SearchFormProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const searchTerm = params.get('titleSearch') || params.get('q') || ''; // Updated to prioritize titleSearch
  const [inputValue, setInputValue] = useState(searchTerm);
  const hasText = inputValue.length > 0;

  useFocusOnCmdK(inputRef);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => { // More specific event type
    event.preventDefault();
    const formData = new FormData(event.currentTarget); // Use event.currentTarget
    const searchQuery = formData.get('q')?.toString() || '';
    
    // Build search params, preserving other filters if they exist
    const searchParams = new URLSearchParams(params);
    
    // Ensure 'q' is not part of the search URL, only 'titleSearch'
    // Remove 'q' if it exists from previous navigation or other sources.
    searchParams.delete('q'); 

    if (searchQuery) {
      searchParams.set('titleSearch', searchQuery);
    } else {
      // If the search input is empty, remove titleSearch from params as well
      searchParams.delete('titleSearch');
    }

    // Reset pagination when performing a new search
    searchParams.delete('cursor');
    searchParams.delete('page');
    searchParams.delete('direction');
    searchParams.delete('cursorMap');

    navigate(`/collections/all?${searchParams.toString()}`);
    onAfterSubmit?.();
  };

  const handleClear = () => {
    setInputValue('');
    inputRef.current?.focus();
  };

  return (
    <Form onSubmit={handleSubmit} {...props} className="w-full">
      <div className="relative flex items-center w-full">
        <input
          ref={inputRef}
          type="search"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          name="q"
          placeholder={placeholder}
          className="
            flex-grow w-full h-10 sm:h-11 
            px-4 pr-[70px] // Increased right padding for both buttons
            text-sm sm:text-base text-gray-800
            bg-gradient-to-b from-white/95 to-gray-100/90 // Subtle gradient
            border border-gray-300/70
            rounded-lg
            shadow-inner // Inner shadow for depth
            focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-transparent // Improved focus state
            placeholder-gray-500
            transition duration-200 ease-in-out
            [&::-webkit-search-cancel-button]:hidden // Hide default chrome clear button
          "
          autoComplete="off"
        />
        
        {/* Clear button - only visible when there's text */}
        {hasText && (
          <button
            type="button"
            onClick={handleClear}
            aria-label="Clear search"
            className="
              absolute right-10 top-1/2 -translate-y-1/2
              w-8 h-8 flex items-center justify-center
              text-gray-400 hover:text-gray-700
              bg-transparent
              rounded-full hover:bg-gray-100/80
              active:shadow-inner active:bg-gray-200/60
              transition duration-200 ease-in-out
              outline-none focus:ring-2 focus:ring-blue-500/40
            "
          >
            <X className="w-4 h-4" />
          </button>
        )}
        
        {/* Search button */}
        <button
          type="submit"
          aria-label="Submit search"
          className="
            absolute right-0 top-0 bottom-0 
            flex items-center justify-center
            w-10 sm:w-11
            text-gray-500 hover:text-gray-800
            rounded-r-lg 
            // Remove default button focus styles
            focus:outline-none focus:ring-0 focus:border-0
            // Custom focus state that doesn't add weird borders
            focus-visible:bg-gray-100/80
            active:shadow-inner active:bg-gray-200/60
            transition-all duration-200 ease-in-out
          "
        >
          <Search className="w-5 h-5" />
        </button>
      </div>
    </Form>
  );
}

// ... existing useFocusOnCmdK hook ...
/**
 * Focuses the input when cmd+k is pressed
 */
function useFocusOnCmdK(inputRef: React.RefObject<HTMLInputElement>) {
  // focus the input when cmd+k is pressed
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'k' && (event.metaKey || event.ctrlKey)) { // Support Ctrl+K too
        event.preventDefault();
        inputRef.current?.focus();
      }

      if (event.key === 'Escape') {
        inputRef.current?.blur();
      }
    }

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [inputRef]);
}
