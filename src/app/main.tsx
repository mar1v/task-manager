import React from 'react'
import ReactDOM from 'react-dom/client'
import './index.css'
import { Providers } from './providers'
import { DashboardPage } from '@/pages/dashboard'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Providers>
      <DashboardPage />
    </Providers>
  </React.StrictMode>,
)
