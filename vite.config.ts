import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

/** PAGE=main or PAGE=km builds one page alone, in one bundle (for single-file copies). */
const PAGE = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env.PAGE

/**
 * Runs in every page's <head> before anything is drawn:
 * - the size: everything keeps its laptop size up to a 1440-pixel-wide window, then grows gently with it —
 *   ×1.15 at 1920, ×1.35 from about 2560 (`--s`, used by the menu, the blocks and the pages);
 * - the language: someone who chose Russian and opens an English address goes to its Russian twin.
 */
const HEAD = `<script>(function(){var r=document.documentElement,f=function(){var w=innerWidth;r.style.setProperty('--s',w<1024?'1':Math.min(1.35,Math.max(1,1+(w-1440)/3200)).toFixed(4))};f();addEventListener('resize',f);try{if(!/^\\/ru(\\/|$)/.test(location.pathname)&&localStorage.getItem('nr:lang')==='ru')location.replace('/ru'+location.pathname+location.search+location.hash)}catch(e){}})()</script>`

const head = (): Plugin => ({
  name: 'nr-head',
  transformIndexHtml: { order: 'pre', handler: (html) => html.replace('<head>', `<head>\n    ${HEAD}`) },
})

/**
 * The dev server serves what the static host serves after the build: /ru/… is the same page in Russian,
 * and the cases and AI employees' pages share one template (scripts/prerender.mjs writes them out for the build).
 */
const routes = (): Plugin => ({
  name: 'nr-routes',
  configureServer(server) {
    server.middlewares.use((req, _res, next) => {
      const r = req as { url?: string }
      const [path, query = ''] = (r.url ?? '/').split('?')
      let p = path.replace(/^\/ru(?=\/|$)/, '') || '/'
      if (/^\/(cases|ai-employees)(\/|$)/.test(p)) p = '/pages/index.html'
      else if (/^\/knowledge-management\/?$/.test(p)) p = '/knowledge-management/index.html'
      else if (p === '/') p = '/index.html'
      if (p !== path) r.url = p + (query ? `?${query}` : '')
      next()
    })
  },
})

export default defineConfig({
  plugins: [react(), head(), routes()],
  build: {
    target: 'es2022',
    sourcemap: false,
    // the landing, AI Knowledge Management (/knowledge-management/) and the template of the cases and AI employees' pages
    rollupOptions: {
      input:
        PAGE === 'main'
          ? { main: 'index.html' }
          : PAGE === 'km'
            ? { km: 'knowledge-management/index.html' }
            : { main: 'index.html', km: 'knowledge-management/index.html', pages: 'pages/index.html' },
    },
  },
})
