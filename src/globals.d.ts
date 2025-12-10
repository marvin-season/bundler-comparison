// src/globals.d.ts

// 声明所有以 .scss 结尾的导入都是一个有效的模块。
// 这告诉 TypeScript 编译器，当看到 import ... from '*.scss' 时，
// 它可以安全地忽略它，并将其视为一个合法的导入。
declare module '*.scss' {
    const content: any;
    export default content;
  }
  
  // 建议也为 CSS 文件添加声明
  declare module '*.css' {
    const content: any;
    export default content;
  }
  
  // 如果您导入图片，也需要添加
  declare module '*.png' {
    const content: string; // 或 any
    export default content;
  }