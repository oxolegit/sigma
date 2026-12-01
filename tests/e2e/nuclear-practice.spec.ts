import { expect, test } from '@playwright/test';
import { allHydrated } from './hydration';

test('К/Р № 2: от разбора к аналогу, проверке и сохранённому прогрессу', async ({ page }) => {
  await page.goto('/nuclear/prep/2/');
  await page.getByRole('link', { name: 'Тренировка по типам задач' }).click();
  await expect(page).toHaveURL(/\/nuclear\/practice\/$/);
  for (const [chapter, count] of [[4, 23], [5, 7], [6, 19]]) {
    await expect(page.getByRole('link', { name: new RegExp('Глава ' + chapter) }))
      .toContainText(count + ' из 49 типов');
  }

  await page.getByRole('link', { name: /Глава 4/ }).click();
  await allHydrated(page);
  const card = page.locator('.sg-practice-card').filter({ hasText: 'Лобовое и нелобовое сближение' });
  await card.locator(':scope > summary').click();
  await expect(card.getByRole('heading', { name: 'Разобранный пример' })).toBeVisible();
  await expect(card.getByRole('textbox').first()).toBeHidden();

  await card.getByText('Решить аналог самостоятельно').click();
  const inputs = card.getByRole('textbox');
  await inputs.nth(0).fill('3');
  await inputs.nth(1).fill('5');
  await card.getByRole('button', { name: 'Проверить' }).click();
  await expect(card.locator('.sg-sr-verdict').first()).toContainText('неверно');
  await card.getByRole('button', { name: 'Подсказка' }).click();
  await expect(card.locator('.sg-trainer-hint')).toBeVisible();
  await inputs.nth(0).fill('4');
  await card.getByRole('button', { name: 'Проверить' }).click();
  await expect(page.locator('.sg-practice-progress')).toHaveText('Самостоятельно решено 1 из 23');

  await page.reload();
  await expect(page.locator('.sg-practice-progress')).toHaveText('Самостоятельно решено 1 из 23');
  await expect(card.locator(':scope > summary')).toContainText('✓ решена');
});
