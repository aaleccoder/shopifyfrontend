import * as React from 'react';
import {Pagination} from '@shopify/hydrogen';

/**
 * <PaginatedResourceSection > is a component that encapsulate how the previous and next behaviors throughout your application.
 */
export function PaginatedResourceSection<NodesType>({
  connection,
  children,
  resourcesClassName,
  totalCount, // Add totalCount prop
}: {
  connection: React.ComponentProps<typeof Pagination<NodesType>>['connection'];
  children: React.FunctionComponent<{node: NodesType; index: number}>;
  resourcesClassName?: string;
  totalCount?: number; // Make totalCount optional
}) {
  return (
    <Pagination connection={connection}>
      {({nodes, isLoading, PreviousLink, NextLink}) => {
        const resourcesMarkup = nodes.map((node, index) =>
          children({node, index}),
        );

        return (
          <div className="flex flex-col items-center">
            {/* Conditionally render PreviousLink only if hasPreviousPage is true */}
            {connection?.pageInfo?.hasPreviousPage && (
              <PreviousLink className="mb-6 inline-block rounded font-medium text-center py-3 px-6 border w-full max-w-xs hover:bg-gray-100 transition-colors duration-150">
                {isLoading ? 'Loading...' : <span className="flex items-center justify-center gap-2">↑ <span>Load previous</span></span>}
              </PreviousLink>
            )}
            {resourcesClassName ? (
              <div className={resourcesClassName}>{resourcesMarkup}</div>
            ) : (
              resourcesMarkup
            )}
            {/* Item Count Indicator */}
            {totalCount && totalCount > 0 && nodes.length > 0 && (
              <div className="text-center text-sm text-gray-600 my-4">
                Showing {nodes.length} of {totalCount} items
              </div>
            )}
            {/* Conditionally render NextLink only if hasNextPage is true */}
            {connection?.pageInfo?.hasNextPage && (
              <NextLink className="mt-6 inline-block rounded font-medium text-center py-3 px-6 border w-full max-w-xs hover:bg-gray-100 transition-colors duration-150">
                {isLoading ? 'Loading...' : <span className="flex items-center justify-center gap-2"><span>Load more</span> ↓</span>}
              </NextLink>
            )}
          </div>
        );
      }}
    </Pagination>
  );
}
