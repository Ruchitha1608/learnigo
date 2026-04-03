/**
 * Enable3 API Client
 * Base URL: https://integration.enable3.io
 * Documentation: https://docs.enable3.io/enable3/tech/endpoints
 */

import { env } from '@/env';
import type {
  Enable3Config,
  Enable3Event,
  Enable3WidgetResponse,
  Enable3TokenResponse,
  Enable3BalanceResponse,
  Enable3RevenueData,
  Enable3UserSegment,
  Enable3WebsiteConfig,
  Enable3ApiResponse,
} from './types';

export class Enable3Client {
  private apiKey: string;
  private baseUrl: string;

  constructor(config: Enable3Config) {
    this.apiKey = config.apiKey;
    this.baseUrl = config.baseUrl || 'https://integration.enable3.io';
  }

  private getHeaders(): HeadersInit {
    return {
      'X-API-KEY': this.apiKey,
      'Content-Type': 'application/json',
      Accept: '*/*',
    };
  }

  private async handleResponse<T>(
    response: Response
  ): Promise<Enable3ApiResponse<T>> {
    if (!response.ok) {
      const errorText = await response.text();
      return {
        success: false,
        error: `API Error (${response.status}): ${errorText || response.statusText}`,
      };
    }

    // Handle no-content responses
    if (response.status === 201 || response.status === 204) {
      return { success: true };
    }

    try {
      const data = await response.json();
      return { success: true, data };
    } catch (error) {
      // If response has no body, return success without data
      return { success: true };
    }
  }

  /**
   * Send event for event-based missions
   * POST /api/v1/event
   */
  async sendEvent(event: Enable3Event): Promise<Enable3ApiResponse<void>> {
    try {
      const response = await fetch(`${this.baseUrl}/api/v1/event`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify(event),
      });

      return this.handleResponse(response);
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Get widget URL for WebView integration
   * GET /api/v1/integration/user/{operatorUserId}/widget
   */
  async getWidgetUrl(
    operatorUserId: string
  ): Promise<Enable3ApiResponse<Enable3WidgetResponse>> {
    try {
      const response = await fetch(
        `${this.baseUrl}/api/v1/integration/user/${encodeURIComponent(operatorUserId)}/widget`,
        {
          method: 'GET',
          headers: this.getHeaders(),
        }
      );

      return this.handleResponse<Enable3WidgetResponse>(response);
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Get JWT token for SDK integration
   * GET /api/v1/integration/user/{operatorUserId}/token
   */
  async getJWT(
    operatorUserId: string
  ): Promise<Enable3ApiResponse<Enable3TokenResponse>> {
    try {
      const response = await fetch(
        `${this.baseUrl}/api/v1/integration/user/${encodeURIComponent(operatorUserId)}/token`,
        {
          method: 'GET',
          headers: this.getHeaders(),
        }
      );

      return this.handleResponse<Enable3TokenResponse>(response);
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Get current token balance for user
   * GET /api/v1/integration/user/{operatorUserId}/balance
   */
  async getUserBalance(
    operatorUserId: string
  ): Promise<Enable3ApiResponse<Enable3BalanceResponse>> {
    try {
      const response = await fetch(
        `${this.baseUrl}/api/v1/integration/user/${encodeURIComponent(operatorUserId)}/balance`,
        {
          method: 'GET',
          headers: this.getHeaders(),
        }
      );

      return this.handleResponse<Enable3BalanceResponse>(response);
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Send revenue data (Hold to Earn calculation)
   * POST /api/v1/revenue
   */
  async sendRevenue(
    revenueData: Enable3RevenueData
  ): Promise<Enable3ApiResponse<void>> {
    try {
      const response = await fetch(`${this.baseUrl}/api/v1/revenue`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify(revenueData),
      });

      return this.handleResponse(response);
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Assign user to segments
   * POST /api/v1/segment/users/
   */
  async assignUserToSegments(
    userSegments: Enable3UserSegment[]
  ): Promise<Enable3ApiResponse<void>> {
    try {
      const response = await fetch(`${this.baseUrl}/api/v1/segment/users/`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify(userSegments),
      });

      return this.handleResponse(response);
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Remove user from segments
   * DELETE /api/v1/segment/users
   */
  async removeUserFromSegments(
    userSegments: { userId: string; segments: string[] }[]
  ): Promise<Enable3ApiResponse<void>> {
    try {
      const response = await fetch(`${this.baseUrl}/api/v1/segment/users`, {
        method: 'DELETE',
        headers: this.getHeaders(),
        body: JSON.stringify(userSegments),
      });

      return this.handleResponse(response);
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Add websites for operator
   * POST /api/v1/integration/websites
   */
  async addWebsites(websites: string[]): Promise<Enable3ApiResponse<void>> {
    try {
      const response = await fetch(
        `${this.baseUrl}/api/v1/integration/websites`,
        {
          method: 'POST',
          headers: this.getHeaders(),
          body: JSON.stringify({ websites }),
        }
      );

      return this.handleResponse(response);
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }
}

// Singleton instance
let enable3Client: Enable3Client | null = null;

export function getEnable3Client(): Enable3Client {
  if (!enable3Client) {
    const apiKey = env.ENABLE3_API_KEY;
    if (!apiKey) {
      throw new Error('ENABLE3_API_KEY environment variable is not set');
    }
    enable3Client = new Enable3Client({ apiKey });
  }
  return enable3Client;
}
