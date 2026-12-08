import { expect, test } from '@playwright/test'

test('opens on the challenge without revealing the pair', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1, name: 'Finding the Unknown' })).toBeVisible()
  const challenge = page.getByRole('region', { name: 'The central challenge' }).or(page.locator('section', { hasText: 'The central challenge' }))
  await expect(challenge).toContainText('add together to give 11')
  await expect(challenge).not.toContainText('8 and 3')
  await expect(challenge).not.toContainText('3 and 8')
})

test('moves between guided and continuous reading', async ({ page }) => {
  await page.goto('/course/nature/known-unknown')
  await expect(page.getByRole('heading', { name: 'The nature of the mathematical problem' })).toBeVisible()
  await page.getByRole('button', { name: 'Continuous' }).click()
  await expect(page.getByRole('heading', { name: /Chapter 12/ })).toBeVisible({ timeout: 60_000 })
  await page.getByRole('button', { name: 'Guided' }).click()
  await expect(page.getByRole('heading', { name: 'Known and unknown quantities' })).toBeVisible()
})

test('checks a practice answer', async ({ page }) => {
  await page.goto('/practice')
  const card = page.locator('article').first()
  await card.getByLabel('Your answer').fill('8 and 3')
  await card.getByRole('button', { name: 'Check answer' }).click()
  await expect(card.getByRole('status')).toContainText(/satisfies both/i)
})

test('resumes an assessment after refresh', async ({ page }) => {
  await page.goto('/assessment')
  await page.getByRole('button', { name: 'Learning assessment' }).click()
  await expect(page.getByText('Question 1 of 32')).toBeVisible()
  await page.reload()
  await expect(page.getByText('Question 1 of 32')).toBeVisible()
})

test('exports and imports progress', async ({ page }) => {
  await page.goto('/course/nature/known-unknown')
  await page.getByRole('button', { name: 'Mark this section complete' }).click()
  await page.goto('/settings')
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Export progress' }).click(),
  ])
  await page.getByRole('button', { name: 'Reset progress' }).click()
  await page.getByRole('button', { name: 'Confirm reset' }).click()
  await expect(page.getByRole('status')).toContainText('Progress reset')
  await page.locator('input[type="file"]').setInputFiles(await download.path())
  await expect(page.getByRole('status')).toContainText('Progress imported')
})

test('switches to dark mode', async ({ page }) => {
  await page.goto('/settings')
  await page.getByRole('radio', { name: 'dark' }).check()
  await expect(page.locator('html')).toHaveClass(/dark/)
})

test('serves a standalone manifest', async ({ page }) => {
  await page.goto('/')
  const href = await page.locator('link[rel="manifest"]').getAttribute('href')
  expect(href).toBeTruthy()
  const response = await page.request.get(new URL(href ?? '', page.url()).toString())
  expect(response.ok()).toBeTruthy()
  const manifest = await response.json() as { display: string; icons: unknown[] }
  expect(manifest.display).toBe('standalone')
  expect(manifest.icons.length).toBeGreaterThanOrEqual(2)
})

test('opens the class-test crash course and checks a factor pair', async ({ page }) => {
  await page.goto('/')
  const challenge = page.getByRole('region', { name: 'The central challenge' })
  await expect(challenge).not.toContainText('8 and 3')
  await page.getByRole('link', { name: 'Open the crash course' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Finding the Unknown — Class Test Crash Course' })).toBeVisible()
  await page.getByRole('link', { name: 'Unit 2 — Finding factor pairs' }).click()
  const card = page.locator('#ct-f3-answer').locator('xpath=ancestor::article[1]')
  await card.getByLabel('Your answer').fill('4 and 9')
  await card.getByRole('button', { name: 'Check answer' }).click()
  await expect(card.getByRole('status')).toContainText(/satisfies both/i)
  await page.goto('/crash/test')
  await page.getByRole('button', { name: 'Start untimed' }).click()
  await expect(page.getByRole('button', { name: 'Record answer' })).toHaveCount(12)
  await expect(page.getByRole('button', { name: /Hint/ })).toHaveCount(0)
})

test('opens the Understanding Algebra lessons and the cumulative assessment', async ({ page }) => {
  await page.goto('/algebra')
  await expect(page.getByRole('heading', { level: 1, name: 'Understanding Algebra' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Open lesson' })).toHaveCount(7)
  const lessons = [
    ['/algebra/lessons/thinking-backwards', 'Thinking Backwards'],
    ['/algebra/lessons/seeing-algebra', 'Seeing Algebra'],
    ['/algebra/lessons/understanding-quadratics', 'Understanding Quadratics'],
    ['/algebra/lessons/negative-numbers', 'Mastering Negative Numbers'],
    ['/algebra/lessons/advanced-factorisation', 'Advanced Factorisation'],
    ['/algebra/lessons/synthesis', 'Putting Everything Together'],
  ] as const
  for (const [path, title] of lessons) {
    await page.goto(path)
    await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible()
  }
  await page.goto('/algebra/cumulative')
  await expect(page.getByRole('button', { name: 'Record answer' })).toHaveCount(42)
  await expect(page.getByRole('button', { name: 'Worked solution' })).toHaveCount(0)
  await page.goto('/algebra/practice')
  await expect(page.getByRole('heading', { level: 1, name: 'Practice laboratory' })).toBeVisible()
  await page.goto('/algebra/sheets')
  await expect(page.getByRole('heading', { level: 1, name: 'Revision sheets' })).toBeVisible()
})

test('opens Lesson 1 and reloads it offline', async ({ page }) => {
  await page.goto('/algebra/lessons/hidden-structure')
  await expect(page.getByRole('heading', { level: 1, name: 'Understanding the Hidden Structure of Numbers' })).toBeVisible()
  await page.waitForFunction(async () => Boolean((await navigator.serviceWorker.getRegistration())?.active))
  await page.reload()
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null)
  await page.context().setOffline(true)
  await page.reload()
  await expect(page.getByRole('heading', { level: 1, name: 'Understanding the Hidden Structure of Numbers' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'The square-root stopping rule' })).toBeVisible()
})

test('registers a service worker and opens a cached page offline', async ({ page }) => {
  await page.goto('/reference')
  await page.waitForFunction(async () => Boolean((await navigator.serviceWorker.getRegistration())?.active))
  await page.reload()
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null)
  await page.context().setOffline(true)
  const menu = page.getByRole('button', { name: 'Open navigation' })
  if (await menu.isVisible()) await menu.click()
  await page.getByRole('link', { name: 'Glossary' }).click()
  await expect(page.getByRole('heading', { name: 'Glossary' })).toBeVisible()
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Glossary' })).toBeVisible()
})
