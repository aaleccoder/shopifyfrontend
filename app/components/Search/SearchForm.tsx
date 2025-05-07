import {useRef, useEffect} from 'react';
import {Form, useNavigate, useSearchParams, type FormProps} from '@remix-run/react';
import {Search} from 'lucide-react'; // Import the Search icon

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

  return (
    <Form onSubmit={handleSubmit} {...props} className="w-full">
      <div className="relative flex items-center w-full">
        <input
          ref={inputRef}
          type="search"
          defaultValue={searchTerm} // Use defaultValue for SSR compatibility
          name="q"
          placeholder={placeholder}
          className="
            flex-grow w-full h-10 sm:h-11 px-4 pr-10  // Added padding-right for the button
            text-sm sm:text-base text-gray-800
            bg-gradient-to-b from-white/90 to-gray-100/80 // Subtle gradient
            border border-gray-300/70
            rounded-lg
            shadow-inner // Inner shadow for depth
            focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-blue-500/60 // Focus state
            placeholder-gray-500
            transition duration-200 ease-in-out
          "
          autoComplete="off"
        />
        <button
          type="submit"
          aria-label="Submit search"
          className="
            absolute inset-y-0 right-0 flex items-center justify-center
            w-10 h-10 sm:w-11 sm:h-11 // Match input height
            text-gray-500 hover:text-gray-800
            bg-transparent // Button itself is transparent
            rounded-r-lg // Rounded corners on the right
            focus:outline-none focus:ring-1 focus:ring-offset-0 focus:ring-blue-500/60 // Focus state matching input
            transition duration-200 ease-in-out
          "
        >
          <Search className="w-5 h-5 sm:w-5 sm:h-5" /> {/* Icon size */}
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
