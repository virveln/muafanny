import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { MantineProvider } from '@mantine/core'
import { DatesProvider } from '@mantine/dates'
import 'dayjs/locale/sv'
import '@mantine/core/styles.css'
import '@mantine/dates/styles.css'
import './index.css'
import App from './App'

const rootElement = document.getElementById('root')!
const app = (
  <StrictMode>
    <MantineProvider>
      <DatesProvider settings={{ locale: 'sv', firstDayOfWeek: 1, weekendDays: [0, 6] }}>
        <App />
      </DatesProvider>
    </MantineProvider>
  </StrictMode>
)

if (rootElement.dataset.prerendered === 'true' && !window.location.search) {
  hydrateRoot(rootElement, app)
} else {
  createRoot(rootElement).render(app)
}
