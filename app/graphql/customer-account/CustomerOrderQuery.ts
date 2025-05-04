import { ORDER_FRAGMENT } from "./CustomerFragments";

// NOTE: https://shopify.dev/docs/api/customer/latest/queries/order
export const CUSTOMER_ORDER_QUERY = `#graphql
  query Order($orderId: ID!) {
    order(id: $orderId) {
      ... on Order {
        ...Order
      }
    }
  }
  ${ORDER_FRAGMENT}
` as const;
