import { expect, test } from '@TestFixture';

test('Bunkai accepts the saved API session', { tag: '@critical' }, async ({ api }) => {
  const [response, principal] = await api.auth.getCurrentUser();
  expect(response.status()).toBe(200);
  expect(principal.user.id).toBeTruthy();
});

test('Bunkai requires an API session', { tag: '@critical' }, async ({ api }) => {
  api.clearAuthToken();
  const [response] = await api.auth.getCurrentUser();
  expect(response.status()).toBe(401);
});
