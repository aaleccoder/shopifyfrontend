export const COLLECTIONS_QUERY = `#graphql
  query GetCollections(
    $country: CountryCode
    $language: LanguageCode
    $first: Int
    $last: Int
    $startCursor: String
    $endCursor: String
  ) @inContext(country: $country, language: $language) {
    collections(
      first: $first,
      last: $last, 
      before: $startCursor,
      after: $endCursor
    ) {
      nodes {
        id
        title
        handle # Include handle if needed for links
      }
      pageInfo {
        hasPreviousPage
        hasNextPage
        startCursor
        endCursor
      }
    }
  }
` as const;
