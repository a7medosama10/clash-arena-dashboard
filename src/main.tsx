import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import './index.css'

const rootElement = document.getElementById('root')!

async function bootstrap() {
  try {
    // Importing these modules is what actually reads import.meta.env — if a required
    // VITE_* var is missing (e.g. not set in the Vercel project settings), this throws
    // before React ever mounts. Without this guard that's a silent white screen.
    const [{ Providers }, { router }] = await Promise.all([
      import('@/app/providers/Providers'),
      import('@/app/router'),
    ])

    createRoot(rootElement).render(
      <StrictMode>
        <Providers>
          <RouterProvider router={router} />
        </Providers>
      </StrictMode>,
    )
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    rootElement.innerHTML = `
      <div style="display:flex;min-height:100vh;align-items:center;justify-content:center;padding:24px;font-family:system-ui,sans-serif;">
        <div style="max-width:28rem;text-align:center;">
          <h1 style="font-size:1.125rem;font-weight:600;margin:0 0 8px;">Configuration error</h1>
          <p style="color:#71717a;font-size:0.875rem;margin:0;">${message}</p>
        </div>
      </div>
    `
    throw error
  }
}

void bootstrap()
