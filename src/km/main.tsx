import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { lang } from '../i18n/lang'
import '@fontsource-variable/geist'
import '@fontsource-variable/jetbrains-mono'
import '../styles/tokens.css'
import '../styles/base.css'
import { KmApp } from './KmApp'

// the page's language is its address (/ru/…); say it to the browser and to screen readers
document.documentElement.lang = lang()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <KmApp />
  </StrictMode>,
)
