// rollup.config.mjs
import resolve from '@rollup/plugin-node-resolve';
import commonjs from '@rollup/plugin-commonjs';
import typescript from '@rollup/plugin-typescript';
import replace from '@rollup/plugin-replace';
import html from '@rollup/plugin-html';
import postcss from 'rollup-plugin-postcss';
import serve from 'rollup-plugin-serve';
import livereload from 'rollup-plugin-livereload';

// 判断环境变量
const isProduction = process.env.NODE_ENV === 'production';

export default {
  // 入口
  input: 'src/index.tsx',

  // 输出
  output: {
    dir: 'dist/rollup',
    format: 'es', // ES Module 格式，适合现代浏览器
    entryFileNames: 'js/[name].[hash].js',
    chunkFileNames: 'js/[name].[hash].js',
    assetFileNames: 'assets/[name].[hash][extname]',
    sourcemap: !isProduction,
  },

  // 插件链 (顺序很重要！)
  plugins: [
    // 1. 替换环境变量 (React 需要 process.env.NODE_ENV)
    replace({
      'process.env.NODE_ENV': JSON.stringify(isProduction ? 'production' : 'development'),
      preventAssignment: true,
    }),

    // 2. 解析 node_modules
    resolve({
      browser: true, // 告诉 Rollup 我们在打包浏览器代码
      extensions: ['.js', '.jsx', '.ts', '.tsx'],
    }),

    // 3. 转换 CommonJS -> ESM (因为 React 目前主要还是发布 CJS 包)
    commonjs(),

    // 4. 处理 TypeScript
    typescript({
      tsconfig: './tsconfig.json',
      noEmit: false, // 强制输出
      outDir: 'dist/rollup', // 显式匹配 rollup 的输出目录
      declaration: false, // Rollup 此时不需要生成 .d.ts
      declarationMap: false,
    }),

    // 5. 处理样式 (内置了 sass 支持，前提是你装了 sass)
    postcss({
      extract: true, // 提取到单独的 css 文件
      minimize: isProduction,
      sourceMap: !isProduction,
      // 使用 use: ['sass'] 显式启用 sass
      use: ['sass'], 
    }),

    // 6. 生成 HTML
    html({
      title: 'Bundler Comparison Project (Rollup)',
      fileName: 'index.html',
      // Rollup 的 html 插件比较基础，这里需要手动构造 HTML 模板
      template: ({ attributes, files, meta, publicPath, title }) => {
        const scripts = (files.js || [])
          .map(({ fileName }) => `<script src="${publicPath}${fileName}" type="module"></script>`)
          .join('\n');
          
        const css = (files.css || [])
          .map(({ fileName }) => `<link rel="stylesheet" href="${publicPath}${fileName}">`)
          .join('\n');

        return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title}</title>
    ${css}
</head>
<body>
    <div id="root"></div>
    ${scripts}
</body>
</html>`;
      },
    }),

    // 7. 开发服务器 (仅在非生产模式下启用)
    !isProduction && serve({
      contentBase: 'dist/rollup',
      open: true,
      port: 8081, // 避免与 Webpack(8080)/Vite(3000) 冲突
      historyApiFallback: true, // 支持 SPA 路由
    }),

    // 8. 实时刷新
    !isProduction && livereload('dist/rollup'),
  ],
  
  // 生产环境优化：手动代码分割
  // Webpack 是自动做，Rollup 需要我们显式告诉它怎么分
  manualChunks: isProduction ? {
    vendor: ['react', 'react-dom'],
  } : undefined,
};

