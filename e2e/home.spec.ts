import { test, expect } from '@playwright/test';

test.describe('first visit language', () => {
  test.describe('Dutch browser', () => {
    test.use({ locale: 'nl-NL' });
    test('the root opens the Dutch site', async ({ page }) => {
      await page.goto('/');
      await expect(page).toHaveURL(/\/nl\/?$/);
      await expect(page.locator('html')).toHaveAttribute('lang', 'nl');
      await expect(page.getByRole('heading', { level: 1 })).toContainText('Wij kopen verhuurd vastgoed');
    });
  });
  test.describe('English browser', () => {
    test.use({ locale: 'en-GB' });
    test('the root opens the English site', async ({ page }) => {
      await page.goto('/');
      await expect(page).toHaveURL(/\/en\/?$/);
    });
  });
  test.describe('other languages', () => {
    test.use({ locale: 'de-DE' });
    test('fall back to Dutch, the default', async ({ page }) => {
      await page.goto('/');
      await expect(page).toHaveURL(/\/nl\/?$/);
    });
  });
});

test.describe('owner journey', () => {
  test('the language switch changes the language and survives a reload', async ({ page }) => {
    await page.goto('/nl');
    await page.getByRole('group', { name: 'Taal' }).getByRole('link', { name: 'English' }).click();
    await expect(page).toHaveURL(/\/en\/?$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('We buy rented property');
    await page.goto('/');
    await expect(page).toHaveURL(/\/en\/?$/);
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });

  test('keyboard users can skip to content and reach the menu', async ({ page }) => {
    await page.goto('/en');
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Skip to content' });
    await expect(skip).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#main$/);
    const menu = page.getByRole('button', { name: 'Open menu' });
    await menu.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog', { name: 'Menu' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog', { name: 'Menu' })).toBeHidden();
    await expect(menu).toBeFocused();
  });

  test('primary inquiry links are real phone, email and WhatsApp links', async ({ page }) => {
    await page.goto('/en');
    await expect(page.locator('a[href^="tel:+31"]').first()).toBeAttached();
    await expect(page.locator('a[href^="mailto:info@huurbaken.nl"]').first()).toBeAttached();
    await expect(page.locator('a[href^="https://wa.me/31"]').first()).toBeAttached();
    const offer = page.getByRole('link', { name: 'Get an offer' }).first();
    await expect(offer).toHaveAttribute('href', /#offer$/);
  });

  test('the offer form validates and submits', async ({ page }) => {
    await page.route('**/api/lead', (route) => route.fulfill({ status: 200, body: '{"ok":true}' }));
    await page.goto('/en#offer');
    await page.getByRole('button', { name: /^Next/ }).click();
    await expect(page.getByText('Please fill this in.').first()).toBeVisible();
    await page.getByLabel('Postcode', { exact: true }).fill('1017 AB');
    await page.getByLabel('House number', { exact: true }).fill('24');
    await page.getByRole('button', { name: /^Next/ }).click();
    await page.getByRole('button', { name: /^Next/ }).click();
    await page.getByRole('button', { name: /^Next/ }).click();
    await page.getByLabel('Full name').fill('Jan de Vries');
    await page.getByLabel('Email').fill('jan@example.nl');
    await page.getByLabel('Phone').fill('0612345678');
    await page.getByRole('checkbox').check({ force: true });
    await page.getByRole('button', { name: 'Request my offer' }).click();
    await expect(page.getByText('Thank you')).toBeVisible();
  });

  test('there is no horizontal scrolling at this screen size', async ({ page }) => {
    await page.goto('/en');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(1);
  });
});
