import { build } from 'vite'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
process.chdir(path.dirname(fileURLToPath(import.meta.url)))
const result = await build({
  base: './',
  build: {
    write: false,
    copyPublicDir: false,
    assetsInlineLimit: 6000000,
    cssCodeSplit: false,
    rolldownOptions: { output: { codeSplitting: false } },
    chunkSizeWarningLimit: 2000,
  },
})
const files = (Array.isArray(result) ? result[0] : result).output
const css = files
  .filter((f) => f.fileName.endsWith('.css'))
  .map((f) => f.source)
  .join('\n')
const js = files.filter((f) => f.type === 'chunk')
if (js.length !== 1 || !css) throw new Error('Expected one JavaScript chunk with CSS')
const data = Object.fromEntries(
  ['body.glb', 'low.glb'].map((k) => [
    k,
    'data:model/gltf-binary;base64,' + fs.readFileSync('public/' + k).toString('base64'),
  ]),
)
const html = fs
  .readFileSync('index.html', 'utf8')
  .replace('</head>', () => '<style>' + css + '</style></head>')
  .replace(
    /<script [^>]+><\/script>/,
    () =>
      '<script>window.t4assets=' +
      JSON.stringify(data) +
      '</script><script type="module">' +
      js[0].code.replace(/<\/script/gi, '<\\/script') +
      '</script>',
  )
fs.writeFileSync('../T4-Studio.html', html)
console.log('T4-Studio.html', Buffer.byteLength(html))
