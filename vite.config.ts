import path from 'path';
import react from '@vitejs/plugin-react';
import stylex from '@stylexjs/unplugin';
import {defineConfig} from 'vite';

export default defineConfig({
  base: '/',
  plugins: [stylex.vite({devMode: 'full'}), react()],
  resolve: {
    alias: {'@': path.resolve(__dirname, './src')},
  },
});
