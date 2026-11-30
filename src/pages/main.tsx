import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import '@fontsource-variable/geist'
import '@fontsource-variable/jetbrains-mono'
import '../styles/tokens.css'
import '../styles/base.css'
import { caseUrl, employeeUrl } from '../config/links'
import { loadCases, loadFeatures } from '../data/content'
import { L, lang } from '../i18n/lang'
import { buildData, directoryHtml, routeOf, type PageData } from './data'
import { PageApp } from './Pages'

document.documentElement.lang = lang()
const root = document.getElementById('root')!
const path = location.pathname.replace(/^\/ru(?=\/|$)/, '') || '/'
const made = document.getElementById('nr-data')

if (made) {
  // made ahead of time (scripts/prerender.mjs): pick up what is already drawn
  const data = JSON.parse(made.textContent || '{}') as PageData
  const directory = document.querySelector('.cx-dir__body')?.innerHTML ?? ''
  hydrateRoot(
    root,
    <StrictMode>
      <PageApp data={data} path={path} directory={directory} />
    </StrictMode>,
  )
} else {
  // the dev server: the same page, built here
  Promise.all([loadFeatures(), loadCases()]).then(([features, cases]) => {
    const data = buildData(routeOf(path), features, cases)
    const directory = data.kind === 'cases' ? directoryHtml(features, cases, caseUrl, employeeUrl) : ''
    document.title = data.kind === 'case' ? data.c.title : data.kind === 'feature' ? data.f.name : L('Cases — Neuronium', 'Кейсы — Нейроний')
    createRoot(root).render(
      <StrictMode>
        <PageApp data={data} path={path} directory={directory} />
      </StrictMode>,
    )
  })
}
