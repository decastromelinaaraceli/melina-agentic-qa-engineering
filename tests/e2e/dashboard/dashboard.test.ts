import { test } from '@TestFixture';

test('Bunkai restores the browser session on Projects', { tag: '@critical' }, async ({ ui }) => {
  await ui.login.openProjects();
  await ui.login.assertProjectsPage();
});
