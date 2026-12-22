import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const isPhone = (name: string) => name.startsWith('phone');

test.describe('navigation', () => {
  for (const [href, label, h1] of [
    ['/map', 'Map', 'The map'],
    ['/research', 'Research', 'Directions and claims'],
    ['/learn', 'Learn', 'Glossary and classroom'],
    ['/library', 'Library', 'Sources'],
    ['/blog', 'Blog', 'Articles'],
    ['/about', 'About', 'About this site'],
  ]) {
    test(`nav to ${label}`, async ({ page }) => {
      await page.goto('/');
      await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: label, exact: true }).click();
      await expect(page).toHaveURL(new RegExp(`${href}$`));
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(h1);
      await expect(page.locator(`nav.top a[href="${href}"]`)).toHaveAttribute('aria-current', 'page');
    });
  }
  test('home answers the three questions', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByText('The lead open question')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Explore the map' })).toBeVisible();
    await expect(page.locator('.katex').first()).toBeVisible();
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', 'https://cromorph.com/og.jpg');
  });
  test('an expert reaches a claim, its status and sources in a few clicks', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Research' }).click();
    await page.getByRole('link', { name: 'A harness is a T-algebra; agents are Kleisli arrows' }).click();
    await expect(page.locator('main .status').first()).toHaveText('Claim');
    await expect(page.getByRole('heading', { name: 'Known objections' })).toBeVisible();
    await expect(page.getByText('default value to every error')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Sources' })).toBeVisible();
  });
  test('404 page', async ({ page }) => {
    const r = await page.goto('/no-such-page');
    expect(r?.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Not found');
  });
});

test('review page lists the results with page links', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: /Review wanted/ }).first().click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Please check this paper');
  await expect(page.getByRole('link', { name: 'Theorem 4.3' })).toHaveAttribute('href', '/papers/sound-by-construction.pdf#page=8');
  await expect(page.locator('.results li')).toHaveCount(18);
  const pdf = await page.request.get('/papers/sound-by-construction.pdf');
  expect(pdf.headers()['content-type']).toContain('application/pdf');
});

test('blog: list, RSS feed, and drafts stay off the live site', async ({ page, request }) => {
  await page.goto('/blog');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Articles');
  await expect(page.locator('link[type="application/rss+xml"]')).toHaveAttribute('href', '/blog/rss.xml');
  const rss = await request.get('/blog/rss.xml');
  expect(rss.headers()['content-type']).toMatch(/xml/);
  expect(await rss.text()).toContain('<rss version="2.0">');
  await page.getByRole('link', { name: /Lean was built for humans/ }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Lean was built for humans. AnTT was built for the robots.');
  await expect(page.locator('.article table tbody tr')).toHaveCount(8);
  await expect(page.getByRole('img', { name: 'Two ways to match true and false with themselves' })).toBeVisible();
  expect(await (await request.get('/blog/rss.xml')).text()).toContain('/blog/lean-vs-antt');
});

test.describe('map', () => {
  test('desktop: select a node by mouse and keyboard; filter a branch', async ({ page }, info) => {
    test.skip(isPhone(info.project.name), 'desktop only');
    await page.goto('/map');
    const panel = page.locator('aside.panel');
    await expect(panel).toContainText('Censi, A Mathematical Theory of Co-Design');
    await page.getByRole('button', { name: /Traced Monoidal Categories/ }).click();
    await expect(panel).toContainText('Joyal, Street & Verity');
    await expect(page).toHaveURL(/node=jsv/);
    await page.getByRole('button', { name: /Natural-Language Agent Harnesses/ }).focus();
    await page.keyboard.press('Enter');
    await expect(panel.getByRole('link', { name: /Natural-Language Agent Harnesses/ })).toHaveAttribute('href', 'https://arxiv.org/abs/2603.25723');
    await page.locator('.legend').getByRole('button', { name: 'Claims' }).click();
    await expect(page.locator('.legend').getByRole('button', { name: 'Claims' })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.listview')).not.toHaveAttribute('open', '');
  });
  test('deep link opens a node', async ({ page }, info) => {
    test.skip(isPhone(info.project.name), 'desktop only');
    await page.goto('/map?node=hz');
    await expect(page.locator('aside.panel')).toContainText('Markov-kernel');
  });
  test('phone: list view replaces the map', async ({ page }, info) => {
    test.skip(!isPhone(info.project.name), 'phone only');
    await page.goto('/map');
    await expect(page.locator('.desk')).toBeHidden();
    await expect(page.locator('.listview')).toHaveAttribute('open', '');
    await expect(page.locator('.listview li')).toHaveCount(32);
  });
});

test.describe('search', () => {
  test('glossary search and tier filter', async ({ page }) => {
    await page.goto('/learn');
    await expect(page.locator('.term:visible')).toHaveCount(51);
    await page.getByPlaceholder(/Search a term/).fill('trace');
    await expect(page.locator('.term:visible').first()).toBeVisible();
    const n = await page.locator('.term:visible').count();
    expect(n).toBeGreaterThan(0);
    expect(n).toBeLessThan(51);
    await page.getByPlaceholder(/Search a term/).fill('');
    await page.getByRole('group', { name: 'Filter by reading priority' }).getByRole('button', { name: 'Further' }).click();
    for (const t of await page.locator('.term:visible').all()) await expect(t).toHaveAttribute('data-tier', 'further');
    await page.getByPlaceholder(/Search a term/).fill('zzzzqq');
    await expect(page.getByText('No match. Try a shorter word.')).toBeVisible();
  });
  test('library search, filters and BibTeX', async ({ page, context }, info) => {
    await page.goto('/library');
    await expect(page.locator('.li')).toHaveCount(47);
    await page.getByPlaceholder(/Search title/).fill('Censi');
    await expect(page.getByText(/of 47 sources/)).toBeVisible();
    expect(await page.locator('.li').count()).toBeLessThan(10);
    await page.getByPlaceholder(/Search title/).fill('');
    await page.getByRole('group', { name: 'Filter by topic' }).getByRole('button', { name: 'Start here' }).click();
    await expect(page.locator('.li')).toHaveCount(4);
    if (!isPhone(info.project.name)) {
      await context.grantPermissions(['clipboard-read', 'clipboard-write']);
      await page.getByRole('button', { name: /Copy BibTeX for Seven Sketches/ }).click();
      await expect(page.getByRole('button', { name: /Copy BibTeX for Seven Sketches/ })).toHaveText('Copied ✓');
      const clip = await page.evaluate(() => navigator.clipboard.readText());
      expect(clip).toContain('@book{');
      expect(clip).toContain('eprint = {1803.05316}');
    }
  });
});

test.describe('lessons', () => {
  test('step through, check answer, mark learned', async ({ page }) => {
    await page.goto('/learn/scott-continuity');
    await expect(page.locator('.viz svg')).toBeVisible();
    await expect(page.locator('.viz svg title')).toContainText('Scott continuity');
    await page.getByText('Show answer').click();
    await expect(page.getByText(/least fixed point is 2/)).toBeVisible();
    await page.getByRole('button', { name: 'Mark as learned' }).click();
    await expect(page.getByRole('button', { name: /Learned ✓/ })).toHaveAttribute('aria-pressed', 'true');
    await page.getByRole('link', { name: /Kleene fixed point theorem →/ }).click();
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Kleene fixed point theorem');
    await expect(page.getByText('1 of 51 learned')).toBeVisible();
    const bars = page.locator('.viz rect.cell');
    await expect(bars).toHaveCount(2);
    await page.getByRole('button', { name: 'Next iteration' }).click();
    await page.getByRole('button', { name: 'Next iteration' }).click();
    await expect(bars).toHaveCount(4);
    await page.getByRole('button', { name: 'Reset' }).click();
    await expect(bars).toHaveCount(2);
  });
  test('all 51 lessons render a diagram', async ({ page, request }) => {
    test.setTimeout(120_000);
    await page.goto('/learn');
    const hrefs = await page.locator('.term a[href^="/learn/"]').evaluateAll((as) => as.map((a) => a.getAttribute('href')!));
    expect(hrefs).toHaveLength(51);
    for (const h of hrefs) {
      const html = await (await request.get(h)).text();
      expect(html, h).toContain('<svg');
      expect(html, h).toContain('Check yourself');
    }
  });
});

test.describe('links', () => {
  test('every internal link and anchor resolves', async ({ page, request }) => {
    test.setTimeout(180_000);
    const seen = new Set<string>();
    const queue = ['/'];
    const anchors: [string, string][] = [];
    while (queue.length) {
      const path = queue.shift()!;
      if (seen.has(path)) continue;
      seen.add(path);
      const r = await request.get(path);
      expect(r.status(), path).toBe(200);
      await page.goto(path);
      const hrefs = await page.locator('a[href]').evaluateAll((as) => as.map((a) => a.getAttribute('href')!));
      for (const h of hrefs) {
        if (/^(https?:|mailto:)/.test(h)) continue;
        const u = new URL(h, 'http://x' + path);
        if (u.hash && !u.pathname.startsWith('/papers/')) anchors.push([u.pathname, u.hash.slice(1)]);
        if (!seen.has(u.pathname) && !u.pathname.startsWith('/papers/')) queue.push(u.pathname);
      }
    }
    expect(seen.size).toBeGreaterThan(70);
    for (const key of new Set(anchors.map((a) => a.join('#')))) {
      const [p, id] = key.split('#');
      await page.goto(p);
      await expect(page.locator(`[id="${id}"]`), `${p}#${id}`).toHaveCount(1);
    }
  });
});

test.describe('accessibility', () => {
  for (const path of ['/', '/review', '/blog/lean-vs-antt', '/map', '/research', '/research/harness-t-algebra', '/learn', '/learn/kleene-fixed-point-theorem', '/library', '/about']) {
    test(`axe: ${path}`, async ({ page }) => {
      await page.goto(path);
      await page.waitForTimeout(700); // let entry animations settle before contrast checks
      const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      expect(r.violations.map((v) => `${v.id}: ${v.nodes.length} × ${v.nodes[0]?.target}`)).toEqual([]);
    });
  }
  test('keyboard: skip link reaches main', async ({ page }, info) => {
    test.skip(isPhone(info.project.name), 'keyboard test on desktop');
    await page.goto('/research');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('main')).toBeFocused();
  });
  test('reduced motion is honoured', async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await page.goto(test.info().project.use.baseURL + '/learn/category');
    const anim = await page.locator('main').evaluate((el) => getComputedStyle(el).animationName);
    expect(anim).toBe('fade');
    await ctx.close();
  });
});
