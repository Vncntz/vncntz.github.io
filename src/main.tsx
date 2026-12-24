import '@fontsource-variable/red-hat-display/wght.css'
import '@fontsource-variable/red-hat-mono/wght.css'
import '@fontsource-variable/red-hat-text/wght.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
