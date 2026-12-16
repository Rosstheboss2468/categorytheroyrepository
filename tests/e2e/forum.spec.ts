import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const admin = { httpCredentials: { username: 'admin', password: 'e2e-admin-password-123', send: 'always' as const } };

test.describe('forum while closed', () => {
  test('public sees the placeholder; threads and admin are shut', async ({ page, request }) => {
    await page.goto('/discuss');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Discussion');
    await expect(page.getByText('An open forum is on its way')).toBeVisible();
    expect((await request.get('/discuss/general')).status()).toBe(404);
    expect((await request.get('/discuss/admin')).status()).toBe(401);
    const r = await request.post('/discuss/api/post', { data: { topic: 'general', body: 'hello there world', token: 'dev-pass' }, headers: { origin: 'http://127.0.0.1:4322' } });
    expect(r.status()).toBe(403);
  });
  test('no Discuss-this buttons are rendered', async ({ page }) => {
    await page.goto('/research/poly-ruleset');
    await expect(page.getByRole('link', { name: 'Discuss this' })).toHaveCount(0);
  });
});

test.describe('forum preview (admin)', () => {
  test.use(admin);
  test.describe.configure({ mode: 'serial' });
  // A browser sends Basic credentials only after a challenge; signing in at
  // /discuss/admin makes it send them for everything under /discuss/.
  test.beforeEach(async ({ page }) => {
    expect((await page.goto('/discuss/admin'))?.status()).toBe(200);
  });

  test('post, reply, maths, held link, and no cookies', async ({ page, context }, info) => {
    const topic = info.project.name.startsWith('phone') ? 'term-functor' : 'research-poly-ruleset';
    await page.goto(`/discuss/${topic}`);
    await expect(page.getByText('preview (only you can see this)')).toBeVisible();
    await page.getByLabel('Post as the site author').uncheck();
    await page.getByLabel('Your post').fill('Objection: rule R2 fails for $F \\circ G$ when G is not strong.');
    await page.getByLabel(/^Name/).fill('Emmy');
    await page.getByRole('button', { name: 'Post', exact: true }).click();
    const first = page.locator('li.post').last();
    await expect(first).toContainText('Emmy');
    await expect(first.locator('.katex')).toBeVisible();
    const id = (await first.getAttribute('id'))!.slice(1);

    await first.getByRole('button', { name: 'Reply' }).click();
    await expect(page.getByText(`Replying to #${id}`)).toBeVisible();
    await page.getByLabel('Your post').fill('Author answer: agreed, R2 needs strength.');
    await page.getByLabel('Post as the site author').check();
    await page.getByRole('button', { name: 'Post', exact: true }).click();
    const reply = page.locator('li.post.author').last();
    await expect(reply).toContainText('Ross Beatty');
    await expect(reply.locator('.badge')).toHaveText('Author');
    await expect(reply.locator('.inreply a')).toHaveText(`#${id}`);

    await page.getByLabel('Post as the site author').uncheck();
    await page.getByLabel('Your post').fill('Cheap pills at https://spam.example/x');
    await page.getByRole('button', { name: 'Post', exact: true }).click();
    await expect(page.getByText('will appear once it has been reviewed')).toBeVisible();

    expect(await context.cookies()).toEqual([]);
  });

  test('report dialog and admin review', async ({ page, browser }, info) => {
    test.skip(info.project.name.startsWith('phone'), 'one run is enough for the moderation flow');
    // Seed a post as a visitor would, then report it from three different addresses.
    const origin = 'http://127.0.0.1:4322';
    const ctx = await browser.newContext({ ...admin, baseURL: origin });
    const api = ctx.request;
    const made = await api.post('/discuss/api/post', { data: { topic: 'general', body: 'A post that people will report.', token: 'dev-pass', name: 'Tester' }, headers: { origin, 'x-forwarded-for': '198.51.100.1' } });
    expect(made.status()).toBe(201);
    const { id } = await made.json();

    await page.goto('/discuss/general');
    await page.locator(`#p${id}`).getByRole('button', { name: 'Report' }).click();
    const dlg = page.getByRole('dialog', { name: `Report post #${id}` });
    await expect(dlg).toBeVisible();
    await dlg.getByLabel(/^Reason/).fill('spam');
    await dlg.getByRole('button', { name: 'Send report' }).click();
    await expect(dlg.getByText('report has been recorded')).toBeVisible();
    await dlg.getByRole('button', { name: 'Close' }).click();

    for (const ip of ['198.51.100.2', '198.51.100.3']) {
      const r = await api.post('/discuss/api/report', { data: { id, token: 'dev-pass' }, headers: { origin, 'x-forwarded-for': ip } });
      expect(r.ok()).toBe(true);
    }
    await page.goto('/discuss/general');
    await expect(page.locator(`#p${id}`)).toHaveCount(0);

    await page.goto('/discuss/admin');
    await expect(page.getByRole('heading', { name: /Needs review/ })).toBeVisible();
    const card = page.locator(`#p${id}`);
    await expect(card).toContainText('3 reports');
    await card.getByRole('button', { name: 'Approve' }).click();
    await expect(page.getByText('Done: approve.')).toBeVisible();
    await page.goto('/discuss/general');
    await expect(page.locator(`#p${id}`)).toBeVisible();

    // Pause switch.
    await page.goto('/discuss/admin');
    await page.getByRole('button', { name: 'Pause posting' }).click();
    const blocked = await api.post('/discuss/api/post', { data: { topic: 'general', body: 'Should be refused now.', token: 'dev-pass' }, headers: { origin, 'x-forwarded-for': '198.51.100.9' } });
    expect(blocked.status()).toBe(503);
    await page.getByRole('button', { name: 'Resume posting' }).click();
    await expect(page.getByRole('button', { name: 'Pause posting' })).toBeVisible();
    await ctx.close();
  });

  test('cross-site posts are refused', async ({ request }) => {
    const r = await request.post('/discuss/api/post', { data: { topic: 'general', body: 'cross site attempt here', token: 'dev-pass', asAuthor: true }, headers: { origin: 'https://evil.example' } });
    expect(r.status()).toBe(403);
    const a = await request.post('/discuss/api/admin', { form: { action: 'pause' }, headers: { origin: 'https://evil.example' } });
    expect(a.status()).toBe(403);
  });

  test('accessibility: index, thread and admin pass axe', async ({ page }) => {
    for (const path of ['/discuss/', '/discuss/general', '/discuss/admin']) {
      await page.goto(path);
      await page.waitForTimeout(700); // let entry animations settle before contrast checks
      const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      expect(r.violations.map((v) => `${path}: ${v.id} ${v.nodes.map((n) => n.target.join(" ") + " " + (n.any[0]?.message ?? "")).join(" | ")}`)).toEqual([]);
    }
  });
});
