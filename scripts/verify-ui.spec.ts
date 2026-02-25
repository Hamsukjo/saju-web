import { test, expect } from '@playwright/test';

test('User Flow Verification', async ({ page }) => {
    // 1. Landing Page
    await page.goto('http://localhost:3001');
    await expect(page.getByRole('heading', { name: '2026년 당신의 운세' })).toBeVisible();
    await page.screenshot({ path: 'screenshots/1-landing.png', fullPage: true });

    // 2. Input Form Interaction
    await page.getByPlaceholder('홍길동').fill('테스트유저');
    await page.getByPlaceholder('19950101').fill('19900101');
    await page.screenshot({ path: 'screenshots/2-input-filled.png' });

    // Handle potential alerts
    page.on('dialog', async dialog => {
        console.log(`Dialog message: ${dialog.message()}`);
        await dialog.dismiss();
    });

    // 3. Submit and Navigation
    // Use click and wait for navigation
    await page.getByRole('button', { name: '무료 진단 시작하기' }).click();

    // Debug: Wait and see if URL changes
    try {
        await page.waitForURL(/\/service\/saju\/guest-result/, { timeout: 5000 });
    } catch (e) {
        console.log('Navigation failed, current URL:', page.url());
        await page.screenshot({ path: 'screenshots/error-state.png' });
        throw e;
    }

    // 4. Guest Result Page
    await expect(page.getByRole('heading', { name: '테스트유저님의 2026년 요약 진단' })).toBeVisible();
    // Wait for loading to finish (1.5s mock delay)
    await page.waitForTimeout(2000);
    await page.screenshot({ path: 'screenshots/3-result-page.png', fullPage: true });

    // 5. Blur Effect Check
    const blurElement = page.locator('.filter.blur-sm');
    await expect(blurElement).toBeVisible();
});
