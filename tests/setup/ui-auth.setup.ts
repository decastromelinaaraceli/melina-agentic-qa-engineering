import type { UserInfoResponse } from '@schemas/auth.types';

import { existsSync } from 'node:fs';
import { test as setup } from '@TestFixture';
import { LoginPage } from '@ui/LoginPage';
import { config } from '@variables';

setup('UI Setup: authenticate in Bunkai', async ({ browser }) => {
  const credentials = config.testUser;
  const storageState = config.auth.storageStatePath;
  if (existsSync(storageState)) {
    const cachedContext = await browser.newContext({ storageState }).catch(() => null);
    if (cachedContext) {
      try {
        const response = await cachedContext.request.get(`${config.apiUrl}${config.auth.meEndpoint}`);
        if (response.ok()) {
          const body = await response.json() as UserInfoResponse;
          if (body.user.email?.toLowerCase() === credentials.email.toLowerCase()) {
            console.log('[UI Setup] Reused valid session.');
            return;
          }
        }
      }
      finally {
        await cachedContext.close();
      }
    }
  }

  const context = await browser.newContext();
  try {
    const page = await context.newPage();
    const login = new LoginPage({ page });
    await login.goto();
    await login.loginSuccessfully(credentials);
    await context.storageState({ path: storageState });
    console.log('[UI Setup] Saved a new session.');
  }
  finally {
    await context.close();
  }
});
