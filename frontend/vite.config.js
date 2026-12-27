import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  FIREBASE_ENV_VARS,
  formatFirebaseEnvErrors,
  validateFirebaseEnv,
} from './config/firebaseEnv.js'

const rootDir = fileURLToPath(new URL('.', import.meta.url))

const SCOPE_FILES = {
  development: ['.env', '.env.local', '.env.development', '.env.development.local'],
  production: ['.env.production', '.env.production.local'],
}

const SCOPE_SOURCE = {
  development: '.env.development (ou .env.local / .env.development.local)',
  production: '.env.production (ou .env.production.local / variáveis da Vercel)',
}

const OTHER_SOURCE = {
  development: '.env.production ou variáveis da shell',
  production: '.env, .env.local ou variáveis da shell',
}

function readEnvFiles(files) {
  const env = {}

  for (const file of files) {
    const path = join(rootDir, file)
    if (!existsSync(path)) continue

    for (const line of readFileSync(path, 'utf8').split(/\r?\n/)) {
      const trimmed = line.trim()
      if (!trimmed || trimmed.startsWith('#')) continue
      const eq = trimmed.indexOf('=')
      if (eq === -1) continue
      env[trimmed.slice(0, eq).trim()] = trimmed.slice(eq + 1).trim()
    }
  }

  return env
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, rootDir, '')

  const scopedEnv = {
    ...readEnvFiles(SCOPE_FILES[mode] ?? []),
    ...Object.fromEntries(
      FIREBASE_ENV_VARS.filter((name) => name in process.env).map((name) => [
        name,
        process.env[name],
      ])
    ),
  }

  const errors = validateFirebaseEnv({
    mode,
    env,
    scopedEnv,
    scopeSource: SCOPE_SOURCE[mode],
    otherSource: OTHER_SOURCE[mode],
  })

  if (errors.length > 0) {
    throw new Error(formatFirebaseEnvErrors(errors))
  }

  return {
    plugins: [react()],
  }
})
