# Contributing Guidelines

Thank you for your interest in contributing to the Restaurant Backend!

## Getting Started

1.  **Clone the repository**
    ```bash
    git clone <repository-url>
    cd restaurant-backend
    ```

2.  **Install dependencies**
    ```bash
    npm install
    ```

3.  **Environment Setup**
    Copy `.env.example` to `.env` and fill in the required values.
    ```bash
    cp .env.example .env
    ```

4.  **Run Development Server**
    ```bash
    npm run dev
    ```

## Code Style

-   We use **TypeScript** for all backend code.
-   Follow the existing project structure: `src/controllers`, `src/services`, `src/models`, `src/routes`.
-   Use **Async/Await** for asynchronous operations.
-   Use the `asyncHandler` wrapper for all route handlers.
-   Validations must be done using **Zod** in `src/validators` and checking via `validateRequest` middleware.

## Testing

-   Run tests before submitting a PR:
    ```bash
    npm test
    ```
-   New features must include unit tests (and integration tests where applicable).

## Pull Request Process

1.  Create a branch for your feature (`git checkout -b feature/amazing-feature`).
2.  Commit your changes (`git commit -m 'feat: add amazing feature'`).
3.  Push to the branch (`git push origin feature/amazing-feature`).
4.  Open a Pull Request.

## Commit Messages

We follow the [Conventional Commits](https://www.conventionalcommits.org/) specification:

-   `feat:` New feature
-   `fix:` Bug fix
-   `docs:` Documentation changes
-   `style:` Formatting, missing semi colons, etc; no code change
-   `refactor:` Refactoring production code
-   `test:` Adding missing tests, refactoring tests
-   `chore:` Updating build tasks, package manager configs, etc

---
Happy Coding! 🚀
