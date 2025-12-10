// src/index.tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App'; // 导入 App 组件
import './styles.scss'; // 导入 SCSS 样式

const rootElement = document.getElementById('root');

if (rootElement) {
  const root = ReactDOM.createRoot(rootElement);
  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}