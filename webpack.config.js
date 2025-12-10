// webpack.config.mjs (使用 ESM 语法)
import path from 'path';
import { fileURLToPath } from 'url';
import HtmlWebpackPlugin from 'html-webpack-plugin';
import MiniCssExtractPlugin from 'mini-css-extract-plugin';

// 在 ESM 模块中，需要这样来获取等同于 __dirname 的路径
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default (env, argv) => {
  const isProduction = argv.mode === 'production';
  // ... 其他配置逻辑不变 ...
  const outputPath = path.resolve(__dirname, 'dist/webpack');

  return {
    mode: argv.mode || 'development',
    
    // 核心概念一：入口
    entry: './src/index.tsx', // 现在使用 TSX 入口

    // Source Map 配置，便于调试
    devtool: isProduction ? 'source-map' : 'eval-source-map',

    // Webpack 查找文件的规则
    resolve: {
      extensions: ['.tsx', '.ts', '.js', '.jsx', '.json'],
    },
    
    // 核心概念三：Loader (如何处理非 JS/JSON 文件)
    module: {
      rules: [
        // 1. TS/TSX 文件处理
        {
          test: /\.(ts|tsx)$/,
          exclude: /node_modules/,
          use: 'ts-loader', // 将 TypeScript 转换为 JavaScript
        },
        
        // 2. SCSS/CSS 文件处理
        {
          test: /\.scss$/,
          // Loader 执行顺序：从右到左 (sass-loader -> css-loader -> style/extract-loader)
          use: [
            // 生产环境使用 MiniCssExtractPlugin.loader 提取 CSS 文件，
            // 开发环境使用 style-loader 将 CSS 注入到 <style> 标签中实现 HMR。
            isProduction ? MiniCssExtractPlugin.loader : 'style-loader',
            'css-loader',     // 处理 CSS 文件中的 @import 和 url()
            'sass-loader',    // 将 SCSS 编译成 CSS
          ],
        },

        // 3. 资源文件处理 (Webpack 5 内置 Asset Modules)
        {
          test: /\.(png|jpe?g|gif|svg|ico)$/i,
          type: 'asset/resource', // 将文件作为单独的资源输出
          generator: {
            filename: 'assets/[name].[hash][ext]',
          },
        },
      ],
    },
    
    // 核心概念四：插件 (执行更广泛的任务)
    plugins: [
      new HtmlWebpackPlugin({
        template: './public/index.html', // 使用我们定义的 HTML 模板
        filename: 'index.html',
      }),
      // 生产环境才启用 CSS 提取插件
      isProduction && new MiniCssExtractPlugin({
        filename: 'css/[name].[contenthash].css',
      }),
    ].filter(Boolean),

    // 核心概念二：输出
    output: {
      filename: isProduction ? 'js/[name].[contenthash].js' : 'js/[name].bundle.js',
      path: outputPath, // 输出到 dist/webpack 目录
      clean: true,      // Webpack 5 特性：构建前清理输出目录
      publicPath: '/',
    },

    // 优化配置 (生产环境)
    optimization: {
      splitChunks: {
        chunks: 'all', // 开启代码分割，优化缓存
      },
    },

    // DevServer 配置
    devServer: {
      static: outputPath,
      compress: true,
      port: 8080,
      open: true,
      hot: true, // 启用热模块替换 (HMR)
      historyApiFallback: true,
    },
    stats: {
      all: false,       // 禁用所有默认输出
      errors: true,     // 显示错误
      warnings: true,   // 显示警告
      timings: true,    // 显示构建时间
      version: true,    // 显示 Webpack 版本
      builtAt: true,    // 显示构建日期
      assets: true,     // 显示生成的资源（建议保留，方便看文件大小）
      assetsSort: '!size', // 按大小降序排列资源
    },
  };
};
