import { Link } from "@remix-run/react";
import { ChevronRight } from "lucide-react";

interface CollectionBreadcrumbsProps {
  collectionTitle?: string;
}

export function CollectionBreadcrumbs({ collectionTitle }: CollectionBreadcrumbsProps) {
  return (
    <nav className="mb-6 animate-slideRight">
      <ol className="flex items-center space-x-2 text-sm">
        <li>
          <Link 
            to="/" 
            className="text-gray-600 hover:text-[var(--color-navy)] transition-colors"
          >
            Inicio
          </Link>
        </li>
        <ChevronRight className="h-4 w-4 text-gray-400" />
        <li>
          <Link 
            to="/collections" 
            className="text-gray-600 hover:text-[var(--color-navy)] transition-colors"
          >
            Colecciones
          </Link>
        </li>
        {collectionTitle && (
          <>
            <ChevronRight className="h-4 w-4 text-gray-400" />
            <li>
              <span className="text-[var(--color-text-dark)] font-medium">
                {collectionTitle}
              </span>
            </li>
          </>
        )}
      </ol>
    </nav>
  );
}