# 商场 H5 Demo

基于 **Next.js 14 + Tailwind CSS + Zustand + Lucide React** 的响应式商城示例项目。

## 快速开始

在项目根目录执行：

```bash
# 1. 安装依赖
npm install

# 2. 启动开发服务器
npm run dev

# 3. 浏览器打开
# http://localhost:3000
```

> 💡 如果 npm 安装慢，可以用 pnpm 或 cnpm：`pnpm install` / `cnpm install`

## 项目结构

```
store/
├── app/                          # Next.js 14 App Router 页面
│   ├── layout.jsx                # 根布局
│   ├── page.jsx                  # 首页（商品列表）
│   └── globals.css               # 全局样式 + Tailwind
├── components/                   # 可复用组件
│   ├── ProductCard.jsx           # 商品卡片（响应式）
│   └── CartBar.jsx               # 底部购物车悬浮栏
├── stores/                       # Zustand 全局状态
│   └── useCartStore.js           # 购物车 Store
├── tailwind.config.js            # Tailwind 配置
├── next.config.js                # Next 配置
├── jsconfig.json                 # 路径别名 @/
└── package.json
```

## 核心功能演示

- ✅ 商品卡片：响应式布局（移动端竖排，PC 横排）
- ✅ 购物车：添加 / 减少 / 删除 / 清空
- ✅ 数据持久化：刷新页面购物车不丢失（localStorage）
- ✅ 底部悬浮栏：实时显示总数 + 总价

## 技术栈说明

| 库 | 作用 | 为什么选它 |
|---|---|---|
| Next.js 14 | React 框架 + SSR | App Router 性能强、SEO 友好 |
| Tailwind CSS | 原子化 CSS | 不用写一行 CSS，响应式一把梭 |
| Zustand | 状态管理 | 比 Redux 简单 10 倍 |
| Lucide React | 图标库 | 比 FontAwesome 轻、Tree-shaking 友好 |

## 下一步可扩展

- [ ] 商品详情页（动态路由 `/product/[id]`）
- [ ] 购物车独立页面 `/cart`
- [ ] 接入真实后端接口（lib/api/）
- [ ] 微信支付 / 支付宝 SDK 集成
- [ ] 用户登录态（再加一个 useUserStore）

---

> Generated for Marvel · Built with ❤️
