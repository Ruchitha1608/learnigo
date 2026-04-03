import { z } from "zod";
import { createEnv } from "@t3-oss/env-nextjs";

export const env = createEnv({
  /**
   * Specify your server-side environment variables schema here. This way you can ensure the app
   * isn't built with invalid env vars.
   */
  server: {
    JWT_SECRET: z.string(),
    FLEXPRICE_API_KEY: z.string(),
    // Enable3 Loyalty Platform
    ENABLE3_API_KEY: z.string(),
    NODE_ENV: z
      .enum(["development", "test", "production"])
      .default("development"),
  },

  /**
   * Specify your client-side environment variables schema here. This way you can ensure the app
   * isn't built with invalid env vars. To expose them to the client, prefix them with
   * `NEXT_PUBLIC_`.
   */
  client: {
    NEXT_PUBLIC_APP_URL: z.string().url(),
    NEXT_PUBLIC_LLM_BASE_URL: z.string().url(),
    NEXT_PUBLIC_FLEXPRICE_BASE_URL: z.string().url(),
    NEXT_PUBLIC_SOLANA_USDC_ADDRESS: z.string(),
    // USDC addresses per chain
    NEXT_PUBLIC_USDC_ADDRESS_ETH: z.string(),
    NEXT_PUBLIC_USDC_ADDRESS_BSC: z.string(),
    NEXT_PUBLIC_USDC_ADDRESS_BASE: z.string(),
    NEXT_PUBLIC_USDC_ADDRESS_POLYGON: z.string(),
    NEXT_PUBLIC_USDC_ADDRESS_ARBITRUM: z.string(),
    // Bridge USDC.e addresses
    NEXT_PUBLIC_USDCE_ADDRESS_POLYGON: z.string(),
    NEXT_PUBLIC_USDCE_ADDRESS_ARBITRUM: z.string(),
    NEXT_PUBLIC_USDCE_ADDRESS_BASE: z.string(),

    // PostHog
    NEXT_PUBLIC_POSTHOG_KEY: z.string(),
    NEXT_PUBLIC_POSTHOG_HOST: z.string().url(),

     NEXT_PUBLIC_MERCHANT_ID: z.string(),
  },

  /**
   * You can't destruct `process.env` as a regular object in the Next.js edge runtimes (e.g.
   * middlewares) or client-side so we need to destruct manually.
   */
  runtimeEnv: {
    NODE_ENV: process.env.NODE_ENV,
    JWT_SECRET: process.env.JWT_SECRET,
    FLEXPRICE_API_KEY: process.env.FLEXPRICE_API_KEY,
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
    NEXT_PUBLIC_LLM_BASE_URL: process.env.NEXT_PUBLIC_LLM_BASE_URL,
    NEXT_PUBLIC_FLEXPRICE_BASE_URL: process.env.NEXT_PUBLIC_FLEXPRICE_BASE_URL,
    NEXT_PUBLIC_SOLANA_USDC_ADDRESS:
      process.env.NEXT_PUBLIC_SOLANA_USDC_ADDRESS,
    // USDC addresses per chain
    NEXT_PUBLIC_USDC_ADDRESS_ETH: process.env.NEXT_PUBLIC_USDC_ADDRESS_ETH,
    NEXT_PUBLIC_USDC_ADDRESS_BSC: process.env.NEXT_PUBLIC_USDC_ADDRESS_BSC,
    NEXT_PUBLIC_USDC_ADDRESS_BASE: process.env.NEXT_PUBLIC_USDC_ADDRESS_BASE,
    NEXT_PUBLIC_USDC_ADDRESS_POLYGON:
      process.env.NEXT_PUBLIC_USDC_ADDRESS_POLYGON,
    NEXT_PUBLIC_USDC_ADDRESS_ARBITRUM:
      process.env.NEXT_PUBLIC_USDC_ADDRESS_ARBITRUM,
    // Bridge USDC.e addresses
    NEXT_PUBLIC_USDCE_ADDRESS_POLYGON: process.env.NEXT_PUBLIC_USDCE_ADDRESS_POLYGON,
    NEXT_PUBLIC_USDCE_ADDRESS_ARBITRUM: process.env.NEXT_PUBLIC_USDCE_ADDRESS_ARBITRUM,
    NEXT_PUBLIC_USDCE_ADDRESS_BASE: process.env.NEXT_PUBLIC_USDCE_ADDRESS_BASE,
    // PostHog
    NEXT_PUBLIC_POSTHOG_KEY: process.env.NEXT_PUBLIC_POSTHOG_KEY,
    NEXT_PUBLIC_POSTHOG_HOST: process.env.NEXT_PUBLIC_POSTHOG_HOST,
       NEXT_PUBLIC_MERCHANT_ID: process.env.NEXT_PUBLIC_MERCHANT_ID,
        // Enable3 Loyalty Platform
    ENABLE3_API_KEY: process.env.ENABLE3_API_KEY,

  },
  /**
   * Run `build` or `dev` with `SKIP_ENV_VALIDATION` to skip env validation. This is especially
   * useful for Docker builds.
   */
  skipValidation: !!process.env.SKIP_ENV_VALIDATION,
  /**
   * Makes it so that empty strings are treated as undefined. `SOME_VAR: z.string()` and
   * `SOME_VAR=''` will throw an error.
   */
  emptyStringAsUndefined: true,
});
