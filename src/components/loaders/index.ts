// Note: To avoid the "export *" issue with framer-motion in client components,
// it's recommended to import these components directly from their source files
// rather than through this barrel file when using them in client components.

// For server components or non-client boundary imports, you can use these exports:
export { FullPageLoader } from "./full-page-loader";
export { InlineLoader } from "./inline-loader";
export { ProcessingLoader } from "./processing-loader";
export { SessionSkeletonLoader } from "./session-skeleton-loader";export { CourseSessionSkeletonLoader } from './course-session-skeleton-loader';
// Re-export existing loaders for convenience
export { LoadingDots } from "../animation/animation-loader";


// Export types
export type { FullPageLoaderProps } from "./full-page-loader";
export type { InlineLoaderProps } from "./inline-loader";
export type { ProcessingLoaderProps } from "./processing-loader";
