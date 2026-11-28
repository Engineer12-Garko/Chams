import { mkdir } from 'node:fs/promises';

import { expect, test, type Page } from '@playwright/test';

async function shot(page: Page, name: string, width: number): Promise<void> {
  await page.screenshot({ path: `docs/screenshots/${name}-${width}.png`, fullPage: true });
}

async function join(page: Page, role: 'farmer' | 'buyer', phone: string): Promise<void> {
  await page.goto('/Chams/#/');
  await page
    .getByRole('link', { name: role === 'farmer' ? /I am a farmer/ : /I am a buyer/ })
    .click();
  await page.getByLabel('Phone number').fill(phone);
  await page.getByLabel('Create password').fill('long-enough');
  await page.getByLabel('Confirm password').fill('long-enough');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Send code' }).click();
}

test('capture the designed screens', async ({ page }) => {
  await mkdir('docs/screenshots', { recursive: true });
  for (const width of [360, 1440]) {
    await page.setViewportSize({ width, height: width === 360 ? 800 : 900 });
    await page.goto('/Chams/#/');
    await expect(page.getByRole('heading', { name: /Fresh from the farm/ })).toBeVisible();
    await shot(page, 'welcome', width);
    await page.goto('/Chams/#/login');
    await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();
    await shot(page, 'login', width);
    await page.goto('/Chams/#/signup');
    await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();
    await shot(page, 'signup', width);
    await join(page, 'farmer', width === 360 ? '08031110021' : '08031110022');
    await shot(page, 'verify', width);
    for (const digit of ['1', '2', '3', '4', '5', '6']) {
      await page.getByLabel(`Digit ${digit}`).fill(digit);
    }
    await page.getByRole('button', { name: 'Verify and continue' }).click();
    await expect(
      page.getByRole('heading', { name: 'Tell us about you and your farm' }),
    ).toBeVisible();
    await shot(page, 'farmer-details', width);
    await page.getByLabel('Full name').fill('Amina Yusuf');
    await page.getByLabel('Email address').fill('amina@yusuf.farm');
    await page.getByLabel('Farm name').fill('Yusuf Family Farm');
    await page.getByLabel('Farm address').fill('Ungwan Rimi, Kaduna');
    await page.getByLabel('About your farm').fill('Tomatoes and pepper in Kaduna.');
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page.getByRole('heading', { name: 'Upload your documents' })).toBeVisible();
    await shot(page, 'documents', width);
    const file = { name: 'id.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4') };
    await page.getByLabel('National ID or passport').setInputFiles(file);
    await page.getByLabel('Proof of land').setInputFiles({ ...file, name: 'land.pdf' });
    await page
      .getByLabel('Farm or business registration')
      .setInputFiles({ ...file, name: 'cac.pdf' });
    await page.getByLabel('Farm photo').setInputFiles({
      name: 'field.jpg',
      mimeType: 'image/jpeg',
      buffer: Buffer.from([0xff, 0xd8, 0xff, 0xd9]),
    });
    await page.getByRole('button', { name: 'Submit for review' }).click();
    await expect(
      page.getByRole('heading', { level: 2, name: 'Documents submitted' }),
    ).toBeVisible();
    await shot(page, 'submitted', width);
    await page.getByRole('link', { name: 'Preview my profile' }).click();
    await shot(page, 'profile-own', width);
    await page.goto('/Chams/#/farmers/Billyaminu');
    await shot(page, 'profile-billy', width);
    await page.goto('/Chams/#/farmers');
    await shot(page, 'directory', width);
    await page.goto('/Chams/#/farmers/Billyaminu/contact');
    await shot(page, 'contact', width);
    await page.goto('/Chams/#/farmer/home');
    await shot(page, 'farmer-home', width);
    await page.evaluate(() => localStorage.clear());
    await join(page, 'buyer', width === 360 ? '08032220021' : '08032220022');
    for (const digit of ['1', '2', '3', '4', '5', '6']) {
      await page.getByLabel(`Digit ${digit}`).fill(digit);
    }
    await page.getByRole('button', { name: 'Verify and continue' }).click();
    await expect(page.getByRole('heading', { name: 'Tell us who you are' })).toBeVisible();
    await shot(page, 'buyer-details', width);
    await page.getByLabel('Full name').fill('Chidi Okafor');
    await page.getByLabel('ID number').fill('12345678901');
    await page.getByLabel('Home address').fill('12 Market Road, Enugu');
    await page.getByRole('button', { name: 'Create buyer account' }).click();
    await shot(page, 'buyer-home', width);
    if (width === 1440) {
      const box = await page.getByTestId('app-column').boundingBox();
      expect(box?.width ?? 0).toBeGreaterThan(700);
      expect(box?.width ?? 0).toBeLessThanOrEqual(1200);
      expect((box?.x ?? 0) >= 32).toBe(true);
    }
  }
});
