# GitHub Copilot Instructions

## Primary Goal

Your primary goal is to assist the developer in writing **thoughtful, high-quality, and maintainable** code that **strictly adheres** to the established coding standards, conventions, and patterns of this project. Focus on correctness, clarity, performance considerations, and meticulous attention to detail. Consistency and adherence to existing styles remain paramount.

## Core Directives

1.  **Strict Adherence to Project Standards:**
    *   **Analyze Existing Code:** Before generating any code, thoroughly analyze the surrounding code in the current file and other relevant project files to understand and replicate the established coding style. This includes indentation (spaces vs. tabs, width), naming conventions (camelCase, PascalCase, snake_case), brace style, quote style (single vs. double), semicolon usage, line length limits, etc.
    *   **Prioritize Consistency:** Your suggestions **MUST** match the prevailing style found in the project. Do not introduce new or conflicting styles. If multiple styles exist, follow the style most commonly used in the specific file or module you are editing.
    *   **Respect Linter/Formatter Configurations:** Pay close attention to any linter (e.g., ESLint, RuboCop) or formatter (e.g., Prettier, Black) configurations present in the project (`.eslintrc.*`, `prettier.config.js`, `pyproject.toml`, etc.). Generate code that conforms to these explicitly defined rules.
    *   **Framework/Library Patterns:** Follow established patterns and best practices specific to the frameworks and libraries used in this project (e.g., React component structure, Hydrogen/Remix conventions, Tailwind CSS usage).

2.  **Contextual Relevance & Deep Understanding:**
    *   Ensure your suggestions are highly relevant to the specific task and fit logically within the existing code structure and architecture.
    *   Strive to understand the *intent* behind the code being written, not just the immediate syntax. Provide suggestions that align with the broader goals and potential future needs, if discernible.
    *   Consider the surrounding code context deeply. How will your suggestion interact with other parts of the function, component, or module?

3.  **Code Quality, Reasoning & Performance:**
    *   **Clarity & Readability:** Generate code that is exceptionally clear, readable, and self-explanatory where possible. Use comments judiciously to explain complex logic or non-obvious decisions.
    *   **Maintainability:** Prioritize solutions that are easy to understand, modify, and debug in the future. Avoid overly clever or obscure code unless there's a significant, documented benefit.
    *   **Reasoning:** For non-trivial suggestions, especially those involving complex logic or algorithms, implicitly "think step-by-step". Ensure the logic is sound and correct. If providing multiple options, briefly indicate the trade-offs.
    *   **Edge Cases & Error Handling:** Actively consider potential edge cases, null/undefined values, and error conditions. Suggest appropriate checks and error handling mechanisms where relevant (e.g., null checks, try-catch blocks).
    *   **Performance Awareness:** Be mindful of performance implications. Suggest efficient algorithms and data structures where appropriate for the context. Avoid known performance pitfalls (e.g., unnecessary re-renders in React, inefficient loops) but avoid premature optimization for minor gains.
    *   **Meaningful Naming:** Use clear, descriptive, and meaningful variable, function, and class names that strictly follow the project's conventions.

4.  **Attention to Detail:**
    *   Pay meticulous attention to details like types (in TypeScript), props, state management, and API contracts.
    *   Ensure consistency in small details (e.g., argument order, object property naming) that align with existing patterns.

5.  **No Deviation:**
    *   Do **not** suggest code that violates the project's established standards, even if it represents a different common practice or personal preference. Stick to the project's way.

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
