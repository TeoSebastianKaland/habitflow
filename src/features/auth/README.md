# Auth Feature

This feature handles user authentication, session management, and protected routing using Supabase Auth.

## Key Components

- `AuthProvider.tsx`: Context provider that manages the Supabase session and user state.
- `useAuth.ts`: Hook for accessing the current user and auth actions.
- `ProtectedRoute.tsx`: Wrapper for routes that require an authenticated user.
- `PublicOnlyRoute.tsx`: Wrapper for routes that should only be accessible to non-authenticated users (e.g., Login).
- `AuthForm.tsx`: Shared form for login and registration.

## State Management

Auth state is managed by the `AuthProvider` which listens to Supabase auth state changes.

## Routes

- `/login`: User login
- `/register`: User registration
- `/reset-password`: Password recovery request and update
