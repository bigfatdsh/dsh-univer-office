#!/usr/bin/env node
/**
 * 把 overlay/package.json 应用到一份解包好的 dsh-univer-office 0.7.0 目录上。
 *
 * 用法：
 *   node scripts/apply-fork.mjs --pkg <解包后的 dsh-univer-office 目录>
 *   node scripts/apply-fork.mjs --pkg <解包后的 dsh-univer-office 目录> --write
 *
 * 不带 --write 只打印「改前 / 改后」三处声明，不写盘。
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = dirname(fileURLToPath(import.meta.url)).replace(/[\\/]scripts$/u, '')
const args = process.argv.slice(2)
const pkgIndex = args.indexOf('--pkg')
const target = pkgIndex >= 0 ? args[pkgIndex + 1] : undefined
const write = args.includes('--write')

if (target === undefined) {
  console.error('用法：node scripts/apply-fork.mjs --pkg <解包后的 dsh-univer-office 目录> [--write]')
  process.exit(2)
}

const manifestPath = join(target, 'package.json')
if (!existsSync(manifestPath)) {
  console.error(`不是 dsh-univer-office 目录（找不到 package.json）：${target}`)
  process.exit(1)
}

const overlay = JSON.parse(readFileSync(join(ROOT, 'overlay', 'package.json'), 'utf8'))
const current = JSON.parse(readFileSync(manifestPath, 'utf8'))

const dshPeers = Object.keys(overlay.peerDependencies).filter((key) => key.startsWith('@deepseek-ai/dsh-'))
const rows = [
  ['version', current.version, overlay.version],
  ['engines.dsh', current.engines?.dsh, overlay.engines?.dsh],
  ...dshPeers.map((key) => [`peer ${key}`, current.peerDependencies?.[key], overlay.peerDependencies[key]]),
]

for (const [field, before, after] of rows) {
  console.log(field)
  console.log(`  - ${before ?? '(none)'}`)
  console.log(`  + ${after ?? '(none)'}`)
}

if (!write) {
  console.log('\n预览模式：加 --write 才会写入。')
  process.exit(0)
}

writeFileSync(manifestPath, `${JSON.stringify(overlay, null, 2)}\n`)
console.log(`\n已写入 ${manifestPath}`)
console.log('\n接下来：')
console.log(`  cd ${target}`)
console.log('  export PATH="<DSH 自带 node 的 bin 目录>:$PATH"')
console.log('  pnpm install --prod --registry=https://registry.npmmirror.com')
console.log('  # link: 装法不会替 fork 装依赖，这一步不能省，否则宿主报 ERR_MODULE_NOT_FOUND')
console.log(`  plugin_manager install_bundle  target: ${target}`)
