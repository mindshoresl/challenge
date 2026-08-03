import { defineConfig } from 'vite'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'

export default defineConfig({
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] })
  ],
  // @ts-expect-error: Vite's test configuration is not yet typed in the version of TypeScript we are using
  test: {
    globals: true,
    environment: 'jsdom',
  },
})