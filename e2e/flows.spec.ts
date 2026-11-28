import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

async function signUp(page: Page, role: 'farmer' | 'buyer'): Promise<void> {
  await page.goto('/Chams/#/');
  await page
    .getByRole('link', { name: role === 'farmer' ? /I am a farmer/ : /I am a buyer/ })
    .click();
  await page.getByLabel('Phone number').fill(role === 'farmer' ? '08031110001' : '08032220002');
  await page.getByLabel('Create password').fill('long-enough');
  await page.getByLabel('Confirm password').fill('long-enough');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Send code' }).click();
  await page.getByLabel('Digit 1').fill('1');
  await page.getByLabel('Digit 2').fill('2');
  await page.getByLabel('Digit 3').fill('3');
  await page.getByLabel('Digit 4').fill('4');
  await page.getByLabel('Digit 5').fill('5');
  await page.getByLabel('Digit 6').fill('6');
  await page.getByRole('button', { name: 'Verify and continue' }).click();
}

test('welcome matches the offer and stays a centred column', async ({ page }) => {
  await page.goto('/Chams/#/');
  await expect(page.getByText('Fresh from the farm,')).toBeVisible();
  await expect(page.getByText('straight to your shop.')).toBeVisible();
  await expect(page.getByText('Verified farmers and trusted buyers in one place.')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Browse farmers' })).toBeVisible();
  const box = await page.getByTestId('app-column').boundingBox();
  const width = page.viewportSize()?.width ?? 412;
  if (width <= 412) {
    expect(box?.width ?? 0).toBeLessThanOrEqual(412);
  }
  const axe = await new AxeBuilder({ page }).analyze();
  expect(axe.violations).toEqual([]);
});

test('phone layouts fit the viewport and desktop layouts expand', async ({ page }) => {
  for (const width of [320, 360, 390, 412]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/Chams/#/');
    await expect(page.getByRole('heading', { name: /Fresh from the farm/ })).toBeVisible();
    const mobile = await page.getByTestId('app-column').evaluate((element) => ({
      width: element.getBoundingClientRect().width,
      scrollWidth: document.documentElement.scrollWidth,
    }));
    expect(mobile.width).toBeLessThanOrEqual(width);
    expect(mobile.scrollWidth).toBeLessThanOrEqual(width);
  }

  for (const width of [768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/Chams/#/');
    await expect(page.getByRole('heading', { name: /Fresh from the farm/ })).toBeVisible();
    const desktop = await page.getByTestId('app-column').evaluate((element) => ({
      width: element.getBoundingClientRect().width,
      scrollWidth: document.documentElement.scrollWidth,
    }));
    expect(desktop.width).toBeGreaterThan(700);
    expect(desktop.width).toBeLessThanOrEqual(1200);
    expect(desktop.scrollWidth).toBeLessThanOrEqual(width);

    await page.goto('/Chams/#/farmers');
    await expect(page.getByRole('heading', { name: 'Find a farmer' })).toBeVisible();
    await expect(page.locator('.directory-screen .list-card')).toHaveCount(1);
    const columnCount = await page
      .locator('.directory-screen .column-body')
      .evaluate((element) => getComputedStyle(element).gridTemplateColumns.split(' ').length);
    expect(columnCount).toBeGreaterThan(1);
  }
});

test('production CSP allows screen styles without inline styles', async ({ page }) => {
  await page.goto('/Chams/#/signup');
  await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();
  await expect(page.locator('[style]')).toHaveCount(0);
  const content = await page
    .locator('meta[http-equiv="Content-Security-Policy"]')
    .getAttribute('content');
  expect(content).toContain("style-src 'self'");
  expect(content).not.toContain("'unsafe-inline'");
  expect(
    await page
      .locator('.column-footer.flush')
      .evaluate((element) => getComputedStyle(element).paddingLeft),
  ).toBe('0px');
});

test('a farmer can submit documents and see the timeline', async ({ page }) => {
  await signUp(page, 'farmer');
  await page.getByLabel('Full name').fill('Amina Yusuf');
  await page.getByLabel('Email address').fill('amina@yusuf.farm');
  await page.getByLabel('Farm name').fill('Yusuf Family Farm');
  await page.getByLabel('Farm address').fill('Ungwan Rimi, Kaduna');
  await page.getByLabel('About your farm').fill('Tomatoes and pepper in Kaduna.');
  await page.getByRole('button', { name: 'Continue' }).click();
  const file = {
    name: 'id.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.from('%PDF-1.4 demo'),
  };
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
  await expect(page.getByRole('heading', { level: 2, name: 'Documents submitted' })).toBeVisible();
  await expect(page.getByText('This usually takes 1 to 2 working days.')).toBeVisible();
});

test('a buyer gets a recommendation and seed contact stays demo-only', async ({ page }) => {
  await signUp(page, 'buyer');
  await page.getByLabel('Full name').fill('Chidi Okafor');
  await page.getByLabel('ID number').fill('12345678901');
  await page.getByLabel('Home address').fill('12 Market Road, Enugu');
  await page.getByRole('button', { name: 'Create buyer account' }).click();
  await expect(page.getByRole('heading', { name: 'Recommended farmers' })).toBeVisible();
  await page.goto('/Chams/#/farmers');
  await page.getByRole('button', { name: 'Tomatoes' }).click();
  await page.getByLabel('Search farmers').fill('Billy');
  await expect(page.getByRole('link', { name: /Billy Haruna/ })).toBeVisible();
  await page.getByRole('link', { name: /Billy Haruna/ }).click();
  await page.getByRole('link', { name: 'Contact farmer' }).click();
  await expect(page.getByText(/Demo only/)).toBeVisible();
  await expect(page.getByRole('button', { name: /WhatsApp \(demo only\)/ })).toBeDisabled();
  await expect(page.getByRole('button', { name: /Call \(demo only\)/ })).toBeDisabled();
  await expect(page.getByText('+234 800 000 0000')).toBeVisible();
});

test('log in rejects a wrong password and reset clears the account', async ({ page }) => {
  await signUp(page, 'buyer');
  await page.getByLabel('Full name').fill('Chidi Okafor');
  await page.getByLabel('ID number').fill('12345678901');
  await page.getByLabel('Home address').fill('12 Market Road, Enugu');
  await page.getByRole('button', { name: 'Create buyer account' }).click();
  await page.getByRole('button', { name: 'Log out' }).click();
  await page.goto('/Chams/#/login');
  await page.getByLabel('Phone number').fill('08032220002');
  await page.getByLabel('Password').fill('wrong-password');
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page.getByText(/does not match/)).toBeVisible();
  await page.getByLabel('Password').fill('long-enough');
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page.getByRole('heading', { name: /Hello/ })).toBeVisible();
  await page.getByRole('link', { name: 'Reset demo' }).click();
  await page.getByRole('button', { name: 'Reset demo' }).click();
  await expect(page.getByRole('link', { name: /I am a farmer/ })).toBeVisible();
});
