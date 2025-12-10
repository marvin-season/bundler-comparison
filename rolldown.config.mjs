// rolldown.config.mjs
import { defineConfig } from 'rolldown';
import html from '@rollup/plugin-html';
import postcss from 'rollup-plugin-postcss';
import serve from 'rollup-plugin-serve';
import livereload from 'rollup-plugin-livereload';
import deleteDist from 'rollup-plugin-delete';

const isProduction = process.env.NODE_ENV === 'production';

export default defineConfig({
  input: 'src/index.tsx',
  
  output: {
    dir: 'dist/rolldown',
    format: 'es',
    // Rolldown 的输出文件名配置与 Rollup 略有不同，但大体兼容
    entryFileNames: 'js/[name]-[hash].js',
    chunkFileNames: 'js/[name]-[hash].js',
  },

  // 核心优势：内置 define 功能，替代 @rollup/plugin-replace
  define: {
    'process.env.NODE_ENV': JSON.stringify(isProduction ? 'production' : 'development'),
  },

  // 核心优势：内置 resolve 和 commonjs 支持，无需插件即可解析 React

  plugins: [
    // 0. 清理输出目录
    deleteDist({ targets: 'dist/rolldown/*' }),

    // 依然使用 Rollup 生态的 Sass 处理插件
    postcss({
      extract: true,
      minimize: isProduction,
      use: ['sass'],
    }),

    // 复用 Rollup 的 HTML 插件
    html({
      title: 'Bundler Comparison Project (Rolldown)',
      fileName: 'index.html',
      template: ({ attributes, files, meta, publicPath, title }) => {
        // 注意：Rolldown 的 files 结构可能与 Rollup 略有微差，但通常兼容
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

    // 开发服务器 (Rolldown 复用 Rollup 生态)
    !isProduction && serve({
      contentBase: 'dist/rolldown',
      open: true,
      port: 8082, // Webpack(8080), Rollup(8081), Vite(3000), Rolldown(8082)
      historyApiFallback: true,
    }),

    // 实时刷新
    !isProduction && livereload('dist/rolldown'),
  ],
});
