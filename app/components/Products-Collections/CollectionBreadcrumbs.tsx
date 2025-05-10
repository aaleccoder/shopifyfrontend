import { Link, useLocation } from "@remix-run/react";
import { ChevronRight } from "lucide-react";
import { useTranslation } from "react-i18next";

interface CollectionBreadcrumbsProps {
  collectionTitle?: string;
  collections?: { handle: string; title: string }[];
}

export function CollectionBreadcrumbs({ collectionTitle, collections = [] }: CollectionBreadcrumbsProps) {
  const location = useLocation();
  const { t } = useTranslation();
  const searchParams = new URLSearchParams(location.search);
  const currentCollection = searchParams.get('collection');
  
  const filteredCollectionTitle = currentCollection 
    ? collections.find(c => c.handle === currentCollection)?.title 
    : null;

  const displayTitle = filteredCollectionTitle || collectionTitle;

  return (
    <div className="mb-6 bg-gradient-to-b from-white to-gray-50 border border-gray-200 rounded-lg p-4 shadow-sm animate-slideRight">
      <nav>
        <ol className="flex items-center flex-wrap gap-2">
          <li>
            <Link 
              to="/" 
              className="text-sm text-gray-600 hover:text-[var(--color-navy)] transition-colors font-medium"
            >
              {t('common.home')}
            </Link>
          </li>
          <ChevronRight className="h-4 w-4 text-gray-400 flex-shrink-0" />
          <li>
            <Link 
              to={`/collections/all${location.search}`} 
              className={`text-sm transition-colors font-medium ${
                !currentCollection 
                  ? 'text-[var(--color-navy)]' 
                  : 'text-gray-600 hover:text-[var(--color-navy)]'
              }`}
            >
              {t('collections.catalog')}
            </Link>
          </li>
          {displayTitle && (
            <>
              <ChevronRight className="h-4 w-4 text-gray-400 flex-shrink-0" />
              <li>
                <span className={`text-sm font-semibold ${
                  currentCollection 
                    ? 'text-[var(--color-navy)] bg-[var(--color-fog)] px-2 py-1 rounded-md shadow-[0_1px_2px_rgba(20,54,86,0.1)]' 
                    : 'text-[var(--color-text-dark)]'
                }`}>
                  {displayTitle}
                </span>
              </li>
            </>
          )}
        </ol>
      </nav>
    </div>
  );
}