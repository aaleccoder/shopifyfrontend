import { Search, User } from 'lucide-react';
import { NavLink, Await } from '@remix-run/react'; // Added Await
import type { HeaderCtasProps } from '../../types/types';
import { CartToggle } from '../Cart/CartToggle';
import { Suspense } from 'react';

// Props for the display component that receives the resolved boolean
interface HeaderCtasDisplayProps extends Omit<HeaderCtasProps, 'isLoggedIn'> {
  isLoggedIn: boolean;
}

function HeaderCtasDisplay({ cart, onClickSearch, isLoggedIn }: HeaderCtasDisplayProps) {
  const accountLinkClasses = isLoggedIn
    ? "text-sky-700 hover:text-sky-900 bg-sky-50/70 hover:bg-sky-100/90" // Logged-in styles
    : "text-gray-600 hover:text-gray-900 bg-white/50 hover:bg-white/80"; // Logged-out styles

  return (
    <nav className="flex items-center gap-1 sm:gap-2" role="navigation">
      {/* Mobile Search Icon with tactile effect */}
      <button
        onClick={onClickSearch}
        className='md:hidden cursor-pointer inline-flex items-center justify-center p-2 rounded-md text-gray-600 hover:text-gray-900 bg-white/50 hover:bg-white/80 backdrop-blur-sm shadow-sm active:shadow-inner transition-all duration-200'
        aria-label="Buscar"
      >
        <Search className="h-5 w-5" aria-hidden="true" />
      </button>
      {/* Account Icon with tactile effect */}
      <NavLink
        prefetch="intent"
        to="/account"
        className={`inline-flex items-center justify-center p-2 rounded-md backdrop-blur-sm shadow-sm active:shadow-inner transition-all duration-200 ${accountLinkClasses}`}
        aria-label="Cuenta"
      >
        <User className="h-5 w-5" aria-hidden="true" />
      </NavLink>
      {/* Cart Toggle */}
      <CartToggle cart={cart} />
    </nav>
  );
}

export function HeaderCtas({ isLoggedIn, cart, onClickSearch }: HeaderCtasProps) {
  return (
    <Suspense fallback={<HeaderCtasFallback />}>
      <Await resolve={isLoggedIn}>
        {(resolvedIsLoggedIn) => (
          <HeaderCtasDisplay
            cart={cart}
            onClickSearch={onClickSearch}
            isLoggedIn={resolvedIsLoggedIn}
          />
        )}
      </Await>
    </Suspense>
  );
}

// Fallback component to maintain layout while promise resolves
function HeaderCtasFallback() {
  return (
    <nav className="flex items-center gap-1 sm:gap-2" role="navigation">
      <div className='md:hidden cursor-pointer inline-flex items-center justify-center p-2 rounded-md text-gray-400 bg-white/30 backdrop-blur-sm shadow-sm'>
        <Search className="h-5 w-5" aria-hidden="true" />
      </div>
      <div className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 bg-white/30 backdrop-blur-sm shadow-sm">
        <User className="h-5 w-5" aria-hidden="true" />
      </div>
      {/* Fallback for CartToggle */}
      <div className="p-2 rounded-md text-gray-400 bg-white/30 backdrop-blur-sm shadow-sm">
        <div className="h-5 w-5" /> {/* Placeholder for cart icon area */}
      </div>
    </nav>
  );
}
