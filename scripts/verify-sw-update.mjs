import { spawn } from 'node:child_process'
import { execSync } from 'node:child_process'
import { setTimeout as delay } from 'node:timers/promises'
import { chromium } from '@playwright/test'

const port = 4183
const origin = `http://127.0.0.1:${port}`

function build(id) {
  execSync('npm run build', {
    stdio: 'inherit',
    env: { ...process.env, VITE_APP_BUILD: id },
  })
}

function startPreview() {
  const child = spawn('npx', ['vite', 'preview', '--host', '127.0.0.1', `--port`, String(port), '--strictPort'], {
    stdio: 'inherit',
    shell: true,
  })
  return child
}

async function waitForServer() {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    try {
      const response = await fetch(origin)
      if (response.ok) return
    } catch {
      await delay(250)
    }
  }
  throw new Error('The preview server did not start.')
}

build('alpha')
let server = startPreview()
await waitForServer()

const browser = await chromium.launch()
const page = await browser.newPage()
try {
  await page.goto(origin)
  await page.waitForFunction(async () => {
    const registration = await navigator.serviceWorker.ready
    return Boolean(registration.active)
  })
  await page.waitForFunction(() => document.querySelector('[data-app-build]')?.getAttribute('data-app-build') === 'alpha')
  await page.evaluate(async () => {
    await new Promise((resolve, reject) => {
      const request = indexedDB.open('finding-the-unknown')
      request.onerror = () => reject(request.error)
      request.onsuccess = () => {
        const database = request.result
        const transaction = database.transaction('lessons', 'readwrite')
        transaction.objectStore('lessons').put({
          id: 'known-unknown',
          chapterId: 'nature',
          status: 'completed',
          updatedAt: '2026-12-08T00:00:00.000Z',
        })
        transaction.oncomplete = () => resolve(null)
        transaction.onerror = () => reject(transaction.error)
      }
    })
  })

  server.kill()
  await delay(500)
  build('beta')
  server = startPreview()
  await waitForServer()

  await page.reload()
  await page.getByRole('button', { name: 'Refresh to update' }).waitFor({ timeout: 20000 })
  await page.goto(`${origin}/assessment`)
  await page.getByText('It will wait until you leave the assessment.').waitFor()
  await page.goto(origin)
  await page.getByRole('button', { name: 'Refresh to update' }).click()
  await page.waitForFunction(() => document.querySelector('[data-app-build]')?.getAttribute('data-app-build') === 'beta')
  const preserved = await page.evaluate(async () => {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open('finding-the-unknown')
      request.onerror = () => reject(request.error)
      request.onsuccess = () => {
        const database = request.result
        const transaction = database.transaction('lessons', 'readonly')
        const get = transaction.objectStore('lessons').get('known-unknown')
        get.onsuccess = () => resolve(get.result?.status ?? null)
        get.onerror = () => reject(get.error)
      }
    })
  })
  if (preserved !== 'completed') throw new Error(`Saved progress was ${String(preserved)} after the update.`)

  await page.context().setOffline(true)
  await page.reload()
  await page.getByRole('heading', { name: 'Finding the Unknown' }).waitFor()
  console.log('Service worker update verified: alpha -> beta, progress kept, offline reload worked.')
} finally {
  await browser.close()
  server.kill()
}
