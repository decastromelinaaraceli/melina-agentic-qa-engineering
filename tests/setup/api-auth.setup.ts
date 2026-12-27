import { expect, test as setup } from '@TestFixture';
import { readValidApiState, saveApiState } from '@utils/apiSession';
import { config } from '@variables';

setup('API Setup: authenticate with a read-only Bunkai PAT', async ({ api }) => {
  const credentials = config.testUser;
  const cached = readValidApiState();
  if (cached) {
    api.setAuthToken(cached.token);
    const [response, info] = await api.auth.getCurrentUser();
    if (response.ok() && info.user.email?.toLowerCase() === credentials.email.toLowerCase()) {
      console.log('[API Setup] Reused valid session.');
      return;
    }
    api.clearAuthToken();
  }

  const [, signedIn] = await api.auth.authenticateSuccessfully(credentials);
  const [response, info] = await api.auth.getCurrentUser();
  expect(response.status()).toBe(200);
  expect(info.user.email?.toLowerCase() === credentials.email.toLowerCase()).toBe(true);

  const expiresAt = signedIn.pat.expires_at;
  if (!expiresAt) { throw new Error('Bunkai PAT expiration is missing.'); }
  saveApiState(signedIn.pat.token, expiresAt);
  console.log('[API Setup] Saved a new session.');
});
