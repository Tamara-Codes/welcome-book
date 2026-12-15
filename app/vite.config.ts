import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { devApi } from './dev/apiPlugin'

/**
 * Public base URL of the Vercel Blob store, derived from its read-write token
 * at build time when VITE_GUIDE_DATA_URL isn't set. Only the store id (the
 * part of the token that is already in every public file URL) is used; the
 * secret part never reaches the browser.
 */
function blobBaseUrl(env: Record<string, string>): string {
  if (env.VITE_GUIDE_DATA_URL) return env.VITE_GUIDE_DATA_URL
  const storeId = env.BLOB_READ_WRITE_TOKEN?.match(/^vercel_blob_rw_([A-Za-z0-9]+)_/)?.[1]
  return storeId ? `https://${storeId.toLowerCase()}.public.blob.vercel-storage.com` : ''
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = { ...loadEnv(mode, process.cwd(), ''), ...process.env } as Record<string, string>
  return {
    plugins: [react(), devApi(env)],
    define: {
      'import.meta.env.VITE_GUIDE_DATA_URL': JSON.stringify(blobBaseUrl(env)),
    },
  }
})
