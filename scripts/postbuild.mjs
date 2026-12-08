import { copyFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'

const index = resolve('dist', 'index.html')
const missing = resolve('dist', '404.html')
if (!existsSync(index)) {
  console.error('dist/index.html was not produced')
  process.exit(1)
}
copyFileSync(index, missing)
console.log('Copied dist/index.html to dist/404.html for subdirectory static hosts.')
