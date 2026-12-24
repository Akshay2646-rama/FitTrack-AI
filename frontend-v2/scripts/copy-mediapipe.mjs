// Copies the MediaPipe pose-detection engine (WebAssembly) into public/ so the
// Live Camera page works offline. Runs automatically after "npm install".
import { cpSync, existsSync, mkdirSync } from 'node:fs'

const src = 'node_modules/@mediapipe/tasks-vision/wasm'
const dest = 'public/mediapipe'
if (existsSync(src)) {
  mkdirSync(dest, { recursive: true })
  for (const f of ['vision_wasm_internal.js', 'vision_wasm_internal.wasm']) cpSync(`${src}/${f}`, `${dest}/${f}`)
  console.log('MediaPipe files copied to public/mediapipe')
}
