import { spawn } from 'node:child_process'
import { existsSync, mkdirSync } from 'node:fs'
import { resolve, delimiter } from 'node:path'

const cache = resolve('.local/emulators')
mkdirSync(cache, { recursive: true })
const studio = '/Applications/Android Studio.app/Contents/jbr/Contents/Home'
const java = process.env.JAVA_HOME || (existsSync(studio) ? studio : '')
const args = [
  'emulators:start',
  '--only',
  'auth,firestore',
  '--project',
  'demo-cinelog-b12',
  '--export-on-exit=.local/data',
]
if (existsSync('.local/data/firebase-export-metadata.json')) args.push('--import=.local/data')
const child = spawn('firebase', args, {
  stdio: 'inherit',
  shell: process.platform === 'win32',
  env: {
    ...process.env,
    FIREBASE_EMULATORS_PATH: cache,
    PATH: java ? java + '/bin' + delimiter + process.env.PATH : process.env.PATH,
  },
})
child.on('error', () => {
  console.error('Firebase CLI 설치 상태를 확인하세요.')
  process.exitCode = 1
})
child.on('exit', (code) => {
  process.exitCode = code ?? 1
})
