import { expect, test } from '@playwright/test';
import { allHydrated, hydrated } from './hydration';

test('глава 4: по клику на подстановку открываются вывод и источник чисел', async ({ page }) => {
  await page.goto('/nuclear/08-rutherford/');
  const task = await hydrated(page.locator('.rz-steps').filter({ hasText: 'Задача 4.2:' }));
  await task.getByRole('button', { name: 'Показать решение' }).click();
  await task.locator('.rz-tex-block [data-formula]').click();

  const popup = page.getByRole('dialog', { name: 'О формуле' });
  await expect(popup.locator('.sg-fp-title')).toHaveText('Классическая энергия через долю скорости света');
  await expect(popup.getByRole('heading', { name: 'Откуда берётся' })).toBeVisible();
  await expect(popup.getByText('Где взять формулу и данные')).toBeVisible();
  await expect(popup).toContainText('П.1.1');
  await expect(popup).toContainText('3727');
});

test('главы 5 и 6: формула в строке тренировки и карточка подготовки открывают пояснения', async ({ page }) => {
  await page.goto('/nuclear/practice/5/');
  await allHydrated(page);
  const card = page.locator('.sg-practice-card').filter({ hasText: 'Свободный пробег и длина полуослабления' });
  await card.locator(':scope > summary').click();
  await card.getByRole('button', { name: 'Показать все' }).click();
  const inline = card.locator('[data-formula]').filter({ has: page.locator('annotation', { hasText: /^\s*\\ell=1\/\\mu=/ }) });
  await inline.focus();
  await inline.press('Enter');
  const popup = page.getByRole('dialog', { name: 'О формуле' });
  await expect(popup.locator('.sg-fp-title')).toHaveText('Свободный пробег и полуслой γ-квантов');
  await expect(popup).toContainText('П.1.9');
  await page.keyboard.press('Escape');
  await expect(inline).toBeFocused();

  await page.goto('/nuclear/prep/2/');
  await allHydrated(page);
  await page.locator('.sg-memo-card').filter({ hasText: 'Цепочка из двух звеньев' }).locator('.katex-display[data-formula]').click();
  await expect(popup.locator('.sg-fp-title')).toHaveText('Цепочка двух распадов и максимум дочери');
  await expect(popup).toContainText('П.1.7');
  await expect(popup.locator('.rz-tex-raw')).toHaveCount(0);
});
