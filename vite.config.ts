import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

/**
 * GitHub Pages serves a repository named <username>.github.io from "/",
 * and every other repository from "/<repository>/".
 *
 * The deploy workflow asks GitHub which one applies and passes it in as
 * BASE_PATH, so the site works under either name without editing this file.
 */
function pagesBase(path = process.env.BASE_PATH ?? ''): string {
  const trimmed = path.replace(/^\/+|\/+$/g, '')
  return trimmed ? `/${trimmed}/` : '/'
}

export default defineConfig({
  base: pagesBase(),
  plugins: [react(), tailwindcss()],
})
