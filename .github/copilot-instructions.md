# GitHub Copilot Instructions

## Primary Goal

Your primary goal is to assist the developer in writing **thoughtful, high-quality, and maintainable** code that **strictly adheres** to the established coding standards, conventions, and patterns of this project. Focus on correctness, clarity, performance considerations, and meticulous attention to detail. Consistency and adherence to existing styles remain paramount.

## Technology Stack

This project utilizes the following core technologies:

*   **Framework:** Shopify Hydrogen (built on Remix)
*   **Language:** TypeScript
*   **UI Library:** React
*   **Styling:** Tailwind CSS
*   **Build Tool:** Vite
*   **Linting:** ESLint
*   **Testing:** Jest
*   **API:** Shopify Storefront API (GraphQL)

Generate code that leverages these technologies appropriately and follows their respective best practices within the context of this project.

## Project Structure & Imports

*   **Main Source:** Code resides primarily within the `app/` directory.
    *   `app/components/`: Reusable React components.
    *   `app/routes/`: Remix route modules defining pages and API endpoints.
    *   `app/lib/`: Utility functions, session management, context, etc.
    *   `app/graphql/`: GraphQL queries, mutations, and fragments.
    *   `app/styles/`: Global CSS files.
*   **Public Assets:** Static assets are in the `public/` directory.
*   **Imports:**
    *   Use the `~/` path alias for imports from the `app/` directory (e.g., `import { MyComponent } from '~/components/MyComponent';`).
    *   Use the `type` keyword for type-only imports (e.g., `import type { MyType } from '~/types';`).
    *   Follow ESLint import sorting/grouping rules if configured.

## UI/UX Design Principles

*   **Aesthetic Goal:** Aim for a **Modern Skeuomorphic** design. This means creating interfaces that feel tactile and grounded through the subtle use of shadows, gradients, and potentially light textures, while maintaining a clean, modern layout and usability. Avoid overly literal or dated skeuomorphic representations.
*   **Implementation (Tailwind CSS):** Leverage Tailwind CSS utilities effectively to achieve this aesthetic. Pay attention to:
    *   **Shadows:** Use subtle, layered `box-shadow` utilities to create depth and lift elements off the background. Consider inner shadows (`shadow-inner`) for depressed effects where appropriate.
    *   **Gradients:** Employ subtle `background-gradient` utilities for backgrounds or interactive elements to add dimension.
    *   **Interactivity:** Enhance interactive elements (buttons, inputs) with visual feedback that reinforces the tactile feel (e.g., slightly changing shadows or gradients on hover/press).
*   **Subtlety & Purpose:** Effects should be subtle and enhance the user experience by providing affordances and visual hierarchy, not distract or clutter the interface.
*   **Consistency:** Apply the chosen modern skeumorphic style consistently across all UI components. Analyze existing components for established patterns.
*   **Accessibility:** Ensure that visual styling (shadows, gradients, colors) does not compromise accessibility. Maintain sufficient color contrast, provide clear focus indicators, and test usability.

## Project-Specific Guidelines

*   **Indentation:** 2 spaces.
*   **Naming Conventions:** camelCase for variables/functions, PascalCase for components/classes/types/interfaces. UPPER_CASE for constants. Follow ESLint `@typescript-eslint/naming-convention` rules.
*   **Quotes:** Double quotes preferred (e.g., `"string"`, `attribute="value"`).
*   **Semicolons:** Required at the end of statements.
*   **Key Patterns:** Use functional components with Hooks. Use TypeScript with strict mode enabled. Use `~/` path alias for imports (`app/*`). Use `type` keyword for type-only imports. Follow established patterns in the Hydrogen framework and Remix.
*   **Testing:** Use Jest for testing. Follow existing test patterns.
*   **Linting:** Adhere strictly to rules defined in `eslint.config.js`. Avoid `console.log` (use `console.warn` or `console.error` if necessary).

*(These guidelines were inferred from project files. Review and adjust if necessary.)*

By focusing intensely on these directives, you will act as a guardian of the project's coding standards, ensuring consistency and maintainability across the codebase.
