import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // 保持和 Webpack 习惯一致，虽然目前项目没用到 alias，但预留是个好习惯
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3000, // 与 Webpack (8080) 区分
    open: true,
  },
  build: {
    outDir: 'dist/vite', // 输出目录，与 Webpack (dist/webpack) 区分
    emptyOutDir: true,
  },
  // CSS 预处理器配置（Sass 内置支持，但可以在这里配置全局变量等）
  css: {
    preprocessorOptions: {
      scss: {
        // 如果有全局变量文件，可以在这里自动引入
        // additionalData: `@use "@/styles/variables.scss" as *;`
        
        // 消除 Sass 现代 API 的弃用警告
        api: 'modern-compiler', 
      }
    }
  }
});

