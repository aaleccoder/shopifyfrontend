\
This is a Shopify Hydrogen storefront application built with Remix and React using TypeScript.

For all HTMl and CSS always use tailwindcss classes, never use inline styles or CSS modules.


**Key Technologies:**
*   **Framework:** Remix (v2) with Hydrogen v3 preset (`@shopify/hydrogen-remix`). File-based routing is used in `app/routes`. Loaders (`loader` function) fetch data server-side, and actions (`action` function) handle form submissions/mutations.
*   **Language:** TypeScript. Types for the Storefront API are generated in `storefrontapi.generated.d.ts`. Customer Account API types are in `customer-accountapi.generated.d.ts`.
*   **UI Library:** React (v18). Components are primarily located in `app/components`.
*   **Shopify Integration:**
    *   `@shopify/hydrogen`: Core Hydrogen utilities, components (`<ShopifyProvider>`, `<CartProvider>`, etc.), and hooks (`useShopifyCookies`, `useCart`, `useMoney`).
    *   Storefront API: Used for fetching product data, collections, etc. GraphQL queries are often co-located within route files (`app/routes`) or defined in `app/graphql`. Reusable fragments are in `app/lib/fragments.ts`.
    *   Customer Account API: Used for managing customer login, registration, addresses, and orders via `app/routes/account.**` routes. Session management likely uses Remix sessions stored via cookies (`app/lib/session.ts`).
*   **Styling:** Tailwind CSS. Configuration is in `tailwind.config.ts`. Base styles and custom CSS are in `app/styles/app.css` and `app/styles/reset.css`. Utility classes are applied directly in components.
*   **Build Tool:** Vite (`vite.config.ts`). Handles development server, builds, and HMR.
*   **State Management:** Primarily handled by Remix's loaders/actions for server state. Client-side state for UI elements might use React state (`useState`, `useReducer`). Hydrogen's context providers (`CartProvider`, potentially others in `app/lib/context.ts`) manage global state like the shopping cart.
*   **Server:** Node.js server defined in `server.ts`, configured for Hydrogen.

**Project Structure Overview:**
*   `app/`: Core application code.
    *   `components/`: Reusable React UI components (e.g., `ProductItem.tsx`, `CartMain.tsx`, `Header.tsx`, `Footer.tsx`).
    *   `graphql/`: GraphQL query/mutation definitions, organized by API (Storefront, Customer Account).
    *   `lib/`: Shared utilities, constants, session management (`session.ts`), GraphQL fragments (`fragments.ts`), context setup (`context.ts`), helper functions (e.g., `variants.ts`, `search.ts`).
    *   `routes/`: Defines application pages and API endpoints following Remix conventions.
        *   `_index.tsx`: Homepage.
        *   `products.$handle.tsx`: Product detail page.
        *   `collections.$handle.tsx`: Collection detail page.
        *   `cart.tsx`: Shopping cart page.
        *   `account.**`: Customer account section (login, profile, orders, addresses). Uses Customer Account API.
        *   `search.tsx`: Search results page.
        *   `api.**`: Potential API routes (though none seem present currently).
    *   `styles/`: Global CSS files.
    *   `entry.client.tsx`: Client-side entry point for hydration.
    *   `entry.server.tsx`: Server-side entry point for request handling.
    *   `root.tsx`: Root application layout, including global contexts and error boundaries.
*   `public/`: Static assets served directly.
*   `server.ts`: Server setup and request handling logic.
*   Configuration files: `vite.config.ts`, `tailwind.config.ts`, `tsconfig.json`, `eslint.config.js`.

**Core Features Detailed:**
*   **Product Catalog:** Displaying products individually (`products.$handle.tsx`), in collections (`collections.$handle.tsx`), and via search (`search.tsx`). Uses components like `ProductItem`, `ProductImage`, `ProductPrice`, `ProductForm`.
*   **Collections:** Browsing product collections (`collections._index.tsx`, `collections.$handle.tsx`).
*   **Shopping Cart:** Adding items (`AddToCartButton.tsx`), viewing/editing the cart (`cart.tsx`, `CartMain.tsx`, `CartLineItem.tsx`, `CartSummary.tsx`), using Hydrogen's cart utilities. Cart state likely managed via `useCart` hook and potentially persisted via cookies/session. Cart mutations often happen via specific routes like `cart.$lines.tsx`.
*   **Customer Accounts:** Login (`account_.login.tsx`), logout (`account_.logout.tsx`), profile management (`account.profile.tsx`), order history (`account.orders._index.tsx`, `account.orders.$id.tsx`), address management (`account.addresses.tsx`). Relies heavily on Customer Account API calls within route loaders/actions and session management (`app/lib/session.ts`).
*   **Search:** Product search (`search.tsx`, `SearchForm.tsx`, `SearchResults.tsx`). Includes predictive search functionality (`SearchFormPredictive.tsx`, `SearchResultsPredictive.tsx`), likely hitting a specific search endpoint.
*   **Content Pages:** Displaying blog posts (`blogs.**`) and static pages (`pages.$handle.tsx`, `policies.$handle.tsx`).

**Development Workflow:**
*   Run `npm run dev` to start the development server with HMR.
*   Linting is configured via `eslint.config.js`.
*   TypeScript checks are performed via `tsc`.
*   Environment variables (e.g., Shopify Storefront API keys, session secrets) are typically managed in a `.env` file (not shown in structure but standard practice).
