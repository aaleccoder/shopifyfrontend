import { Search, User } from 'lucide-react';
import { NavLink } from '@remix-run/react';
import type { HeaderCtasProps } from '../../types/types';
import { CartToggle } from '../Cart/CartToggle';

export function HeaderCtas({
  isLoggedIn,
  cart, 
  onClickSearch,
}: HeaderCtasProps) {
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
        className="inline-flex items-center justify-center p-2 rounded-md text-gray-600 hover:text-gray-900 bg-white/50 hover:bg-white/80 backdrop-blur-sm shadow-sm active:shadow-inner transition-all duration-200"
        aria-label="Cuenta"
      >
        <User className="h-5 w-5" aria-hidden="true" />
      </NavLink>
      {/* Cart Toggle */}
      <CartToggle cart={cart} />
    </nav>
  );
}
