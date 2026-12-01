import { expect, test } from '@playwright/test';
import { allHydrated, hydrated } from './hydration';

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
  await expect(card.locator('.rz-step')).toHaveCount(0);
  await card.getByRole('button', { name: 'Показать решение' }).click();
  await expect(card.locator('.rz-step')).toHaveCount(1);
  await expect(card.locator('.rz-step')).toContainText('Как узнать тип');
  await card.getByRole('button', { name: 'Следующий шаг' }).click();
  await expect(card.locator('.rz-step')).toHaveCount(2);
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

test('уроки глав 5–6 раскрывают разборы по шагам и ведут к нужным аналогам', async ({ page }) => {
  for (const [slug, count] of [['11-photons', 7], ['12-activity', 7], ['13-decay-products', 7], ['14-activation', 5]] as const) {
    await page.goto('/nuclear/' + slug + '/');
    const examples = page.locator('.sg-nuclear-worked');
    await expect(examples).toHaveCount(count);
    const example = await hydrated(examples.first().locator('.rz-steps'));
    await expect(example.locator('.rz-step')).toHaveCount(0);
    await example.getByRole('button', { name: 'Показать решение' }).click();
    await expect(example.locator('.rz-step')).toHaveCount(1);
    await example.getByRole('button', { name: 'Следующий шаг' }).click();
    await expect(example.locator('.rz-step')).toHaveCount(2);
  }

  const link = page.getByRole('link', { name: 'Решить аналог' }).first();
  const href = await link.getAttribute('href');
  await link.click();
  const anchor = (href ?? '').split('#')[1];
  await expect(page.locator('details[id="' + anchor + '"]')).toHaveAttribute('open', '');
});
