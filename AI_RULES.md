# AI Rules for Lovable Project

This document outlines the core technologies used in this project and provides clear guidelines on which libraries to use for specific functionalities. Adhering to these rules ensures consistency, maintainability, and leverages the strengths of our chosen tech stack.

## Tech Stack Overview

This project is built with a modern and efficient web development stack:

*   **React**: A declarative, component-based JavaScript library for building user interfaces.
*   **TypeScript**: A superset of JavaScript that adds static typing, enhancing code quality and developer experience.
*   **Vite**: A fast and opinionated build tool that provides an instant development server and optimized builds.
*   **Tailwind CSS**: A utility-first CSS framework for rapidly building custom designs directly in your markup.
*   **shadcn/ui**: A collection of re-usable components built with Radix UI and Tailwind CSS, providing accessible and customizable UI primitives.
*   **React Router**: A standard library for routing in React applications, enabling declarative navigation.
*   **Supabase**: An open-source Firebase alternative providing a PostgreSQL database, authentication, and serverless functions.
*   **Framer Motion**: A powerful and easy-to-use library for creating animations and interactive components.
*   **Lucide React**: A collection of beautiful and customizable SVG icons.
*   **Tanstack React Query**: A robust library for managing, caching, and synchronizing server state in React applications.
*   **Sonner**: A modern toast library for displaying notifications.

## Library Usage Rules

To maintain a consistent and efficient codebase, please follow these guidelines for library usage:

*   **UI Components**: Always prioritize `shadcn/ui` components for all standard user interface elements (buttons, inputs, dialogs, etc.). If a specific component is not available in `shadcn/ui` or requires significant deviation from its design, create a new custom component using Tailwind CSS.
*   **Styling**: Use `Tailwind CSS` exclusively for all styling. Avoid inline styles or creating separate `.css` files for component-specific styles (global styles are managed in `src/index.css`).
*   **Routing**: All client-side navigation must be handled using `React Router`. Define your routes within `src/App.tsx`.
*   **Backend & Database**: `Supabase` is the designated platform for all backend services, including database interactions, user authentication, and serverless functions.
*   **Data Fetching & Caching**: For managing server state, data fetching, and caching, use `Tanstack React Query`. For simple, local component state, `useState` and `useReducer` are appropriate.
*   **Animations**: Implement all animations and transitions using `Framer Motion` to ensure a consistent and performant animated experience.
*   **Icons**: Use icons from the `lucide-react` library.
*   **Form Handling**: For form management and validation, use `react-hook-form` in conjunction with `zod` for schema definition.
*   **Toasts/Notifications**: Display all user notifications and toasts using the `sonner` library.