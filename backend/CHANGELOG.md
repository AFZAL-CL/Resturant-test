# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).

## [2.0.0] - 2026-02-10

### Added
-   **Architecture**: Transitioned to 3-tier architecture (Routes -> Controllers -> Services).
-   **Validation**: Zod schema validation for all endpoints using `validateRequest` middleware.
-   **Security**: Rate limiting, Helmet, CORS configuration, centralized auth logic with refresh tokens.
-   **Models**: New models for Coupon, Review, Address, Category, Favorite, Payment, AuditLog.
-   **Services**: Dedicated services for Order, Delivery, Payment (Razorpay), Notification, Email, Cron, Audit.
-   **Endpoints**:
    -   `/api/v1/payments`: Full Razorpay integration.
    -   `/api/v1/reviews`: Review management.
    -   `/api/v1/coupons`: Coupon management.
    -   `/api/v1/addresses`: Address book.
    -   `/api/v1/favorites`: User favorites.
    -   `/api/v1/categories`: Hierarchical categories.
    -   `/api/v1/kds`: Kitchen Display System endpoints.
-   **Testing**: Jest + Supertest infrastructure with unit and integration tests.
-   **Docker**: Multi-stage Dockerfile and docker-compose setup.
-   **CI/CD**: GitHub Actions workflow.

### Changed
-   **API Versioning**: All routes moved to `/api/v1/*`. Backward compatibility maintained for `/api/*`.
-   **Error Handling**: Centralized error handler with standardized `ApiResponse` format.
-   **Logging**: Winston logger replacing console logs.
-   **Database**: Robust MongoDB connection with retry logic.
-   **Refactor**: All existing controllers refactored to use Service layer and `asyncHandler`.

### Fixed
-   Standardized response formats across all endpoints.
-   Proper error handling for async routes.
-   Input sanitization against NoSQL injection.
