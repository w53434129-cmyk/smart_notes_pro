// vite.config.cjs
const { defineConfig } = require('vite');
const react = require('@vitejs/plugin-react');

module.exports = defineConfig({
  plugins: [react()],
  base: './',
  css: {
    postcss: './postcss.config.cjs',
  },
  build: {
    sourcemap: false
  }
});
