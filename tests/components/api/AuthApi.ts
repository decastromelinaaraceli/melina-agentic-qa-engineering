import type { APIResponse } from '@playwright/test';
import type { TokenResponse, UserInfoResponse } from '@schemas/auth.types';

import { ApiBase } from '@api/ApiBase';

export class AuthApi extends ApiBase {
  async getCurrentUser(): Promise<[APIResponse, UserInfoResponse]> {
    const response = await this.request.get(`${this.apiBaseUrl}${this.config.auth.meEndpoint}`, {
      headers: this.authToken ? { Authorization: `Bearer ${this.authToken}` } : {},
    });

    return [response, await response.json() as UserInfoResponse];
  }

  async authenticateSuccessfully(credentials: { email: string, password: string }): Promise<[APIResponse, TokenResponse]> {
    // Do not use the reporting request helper for credentials or token responses.
    const response = await this.request.post(`${this.apiBaseUrl}${this.config.auth.loginEndpoint}`, {
      data: { ...credentials, pat_scopes: ['atc:read'], pat_expires_in_days: 1 },
    });

    if (!response.ok()) {
      throw new Error(`Bunkai API sign-in failed (HTTP ${response.status()}).`);
    }

    const body = await response.json() as TokenResponse;
    const expiresAt = Date.parse(body.pat?.expires_at ?? '');
    if (!body.pat?.token || !Number.isFinite(expiresAt) || expiresAt <= Date.now()) {
      throw new Error('Bunkai sign-in did not return an expiring PAT.');
    }
    if (body.pat.scopes.length !== 1 || body.pat.scopes[0] !== 'atc:read') {
      throw new Error('Bunkai sign-in returned a PAT with unexpected scopes.');
    }

    this.setAuthToken(body.pat.token);
    return [response, body];
  }
}
