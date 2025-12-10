# Rollup 配置详解

## 核心概念

Rollup 是一个专注于 **ESM (ES Modules)** 的打包工具，以“小而美”和高效的 Tree-shaking 著称。与 Webpack 的“大而全”不同，Rollup 的核心非常精简，大部分功能（如 CJS 兼容、Node 模块解析、TS 支持）都需要通过插件来实现。

## 配置项解析 (`rollup.config.mjs`)

### 1. 入口 (Input)
```javascript
input: 'src/index.tsx'
```
依赖图构建的起点。Rollup 原生支持 ESM，因此可以直接处理 `import/export` 语法。

### 2. 输出 (Output)
```javascript
output: {
  dir: 'dist/rollup',
  format: 'es', // 关键：输出为现代浏览器原生支持的 ES Module 格式
  entryFileNames: 'js/[name].[hash].js',
  // ...
}
```
*   `format: 'es'`: Rollup 最擅长的格式。相比 Webpack 产生的包含大量运行时代码的 bundle，Rollup 的产物非常干净，几乎就是你源码的拼接。

### 3. 插件链 (Plugins) - 组装构建能力

由于 Rollup 只懂 ESM，我们需要一系列插件来支持现代前端工程化。

#### 3.1 环境变量注入 (`@rollup/plugin-replace`)
```javascript
replace({
  'process.env.NODE_ENV': JSON.stringify(...),
})
```
*   **作用**：React 源码中包含大量 `if (process.env.NODE_ENV === 'production')` 的判断。浏览器中没有 `process` 变量，如果不替换，React 会报错。

#### 3.2 模块解析 (`@rollup/plugin-node-resolve`)
```javascript
resolve({ browser: true, extensions: [...] })
```
*   **作用**：Rollup 默认只解析相对路径（`./foo.js`）。该插件让 Rollup 能去 `node_modules` 里查找第三方包（如 `import React from 'react'`）。

#### 3.3 CommonJS 兼容 (`@rollup/plugin-commonjs`)
```javascript
commonjs()
```
*   **核心痛点**：npm 上很多包（包括 React）依然是 CommonJS (`require/module.exports`) 格式。Rollup 无法直接理解 CJS。
*   **作用**：将 CJS 模块自动转换为 ESM，让 Rollup 能够处理。**这是 Rollup 打包 React 应用必不可少的插件。**

#### 3.4 TypeScript 支持 (`@rollup/plugin-typescript`)
```javascript
typescript({ tsconfig: './tsconfig.json' })
```
*   **作用**：调用 `tsc` 编译 TS 代码。Rollup 的 TS 插件通常比 Webpack 的 `ts-loader` 配置更简单。

#### 3.5 样式处理 (`rollup-plugin-postcss`)
```javascript
postcss({ extract: true, use: ['sass'] })
```
*   **作用**：处理 CSS/SCSS。`extract: true` 表示将样式提取为单独的 `.css` 文件，而不是注入到 JS 中。

#### 3.6 HTML 生成 (`@rollup/plugin-html`)
*   **作用**：自动生成引入了 JS/CSS 的 `index.html`。
*   **差异**：相比 Webpack 的 HtmlWebpackPlugin，这个插件功能较基础，通常需要手写 `template` 函数。

### 4. 代码分割 (Manual Chunks)
```javascript
manualChunks: {
  vendor: ['react', 'react-dom'],
}
```
*   **作用**：显式告诉 Rollup 将 React 相关库分离到单独的 `vendor.js` 中，利用浏览器缓存。
*   **对比**：Webpack 有智能的 `splitChunks: 'all'` 自动策略，而 Rollup 通常需要手动指定或编写函数策略。

## 总结：Rollup vs Webpack
*   **Rollup**: 适合打包 **Library（库）**。产物干净、ESM 支持好、配置逻辑直观但手动挡较多。
*   **Webpack**: 适合打包 **Application（应用）**。HMR 体验极佳、静态资源处理成熟、插件生态极其丰富（如 Federation）。
*   **Vite**: 开发用 esbuild，生产用 Rollup。集大成者，屏蔽了 Rollup 的繁琐配置。

