import { PRODUCT_ITEM_FRAGMENT } from "./ProductFragments";

export const PREDICTIVE_SEARCH_QUERY = `#graphql
  ${PRODUCT_ITEM_FRAGMENT}
  query PredictiveSearch(
    $country: CountryCode
    $language: LanguageCode
    $searchTerm: String!
  ) @inContext(country: $country, language: $language) {
    predictiveSearch(query: $searchTerm) {
      products {
        ...ProductItem
      }
    }
  }
` as const;

export const SEARCH_QUERY = `#graphql
  ${PRODUCT_ITEM_FRAGMENT}
  query search(
    $country: CountryCode
    $endCursor: String
    $first: Int
    $language: LanguageCode
    $last: Int
    $searchTerm: String!
    $startCursor: String
  ) @inContext(country: $country, language: $language) {
    search(
      query: $searchTerm,
      unavailableProducts: HIDE,
      types: [PRODUCT],
      first: $first,
      last: $last,
      before: $startCursor,
      after: $endCursor,
    ) {
      nodes {
        ...on Product {
          ...ProductItem
        }
      }
      pageInfo {
        hasNextPage
        hasPreviousPage
        startCursor
        endCursor
      }
    }
    collections(
      first: 3,
      sortKey: RELEVANCE,
      query: $searchTerm
    ) {
      nodes {
        id
        title
        handle
        image {
          id
          url
          altText
          width
          height
        }
      }
    }
  }
` as const;