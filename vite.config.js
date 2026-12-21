import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const PROD_CSP =
  "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; media-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self';"

const prodCspPlugin = {
  name: 'inject-prod-csp',
  apply: 'build',
  transformIndexHtml(html) {
    return html.replace(
      '<meta name="referrer" content="no-referrer" />',
      `<meta name="referrer" content="no-referrer" />\n    <meta http-equiv="Content-Security-Policy" content="${PROD_CSP}" />`
    )
  },
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    tailwindcss(),
    react(),
    prodCspPlugin,
  ],
  server: {
    host: '0.0.0.0',
  },
})

