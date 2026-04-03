// Base layout component
export { ErrorPageLayout } from "./error-page-layout";
export type { ErrorPageLayoutProps, ActionProps } from "./error-page-layout";

// Error boundary components
export {
  ErrorBoundary,
  withErrorBoundary,
  ErrorBoundaryFallback,
} from "./error-boundary";

// HTTP Error Pages
export {
  UnauthorizedError,
  ForbiddenError,
  NotFoundError,
  RateLimitedError,
  ServerError,
  ServiceUnavailableError,
} from "./http-errors";

// Application Error Pages
export {
  NetworkError,
  TimeoutError,
  ContentLoadError,
  BookmarksError,
  PaymentError,
  FeatureUnavailableError,
} from "./app-errors";
