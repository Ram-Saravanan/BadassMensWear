import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import { createJSONStorage } from 'zustand/middleware'
import { useAdminStore } from './store/useAdminStore'
import './styles/globals.css'
import './styles/dark.css'

// Admin > Storefront shows the site in a frame. The unpublished draft arrives from the admin window and is never saved.
if (new URLSearchParams(window.location.search).has('preview')) {
  useAdminStore.persist.setOptions({ storage: createJSONStorage(() => ({ getItem: () => null, setItem() {}, removeItem() {} })) })
  window.__setPreviewCms = cms => useAdminStore.setState({ storefrontCMS: cms })
}

// Reloading should start at the top, not wherever the browser last scrolled to.
window.history.scrollRestoration = 'manual'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
