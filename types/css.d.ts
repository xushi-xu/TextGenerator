// types/css.d.ts
// CSS 副作用导入的类型声明（next build 的类型检查阶段需要）
// 让 `import './globals.css'` 之类的副作用导入通过 tsc 校验
declare module '*.css';
