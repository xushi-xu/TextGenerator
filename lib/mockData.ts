// lib/mockData.ts
// 模拟数据 - 全部带类型
// ----------------------------------------------------
// 因为 PRODUCTS 被声明为 Product[]，
// 任何缺字段、字段拼写错误，TS 会立即报错
// ----------------------------------------------------

import type { Category, Product, ReviewItem, SpecRow } from '@/types';

export const CATEGORIES: Category[] = [
  { id: 'all', name: '全部', icon: '🛍️', color: 'from-pink-400 to-rose-500' },
  { id: 'phone', name: '数码', icon: '📱', color: 'from-blue-400 to-indigo-500' },
  { id: 'laptop', name: '电脑', icon: '💻', color: 'from-purple-400 to-violet-500' },
  { id: 'wearable', name: '穿戴', icon: '⌚', color: 'from-emerald-400 to-teal-500' },
  { id: 'audio', name: '影音', icon: '🎧', color: 'from-amber-400 to-orange-500' },
  { id: 'smart-home', name: '家居', icon: '🏠', color: 'from-rose-400 to-red-500' },
];

interface BuildExtrasOptions {
  brand?: string;
  colors?: string[];
  stock?: number;
  specs?: SpecRow[];
}

interface ProductExtras {
  images: string[];
  colors: string[];
  stock: number;
  reviews: ReviewItem[];
  specs: SpecRow[];
}

const buildExtras = (seed: string, options: BuildExtrasOptions = {}): ProductExtras => ({
  images: [
    `https://picsum.photos/seed/${seed}/600/600`,
    `https://picsum.photos/seed/${seed}-2/600/600`,
    `https://picsum.photos/seed/${seed}-3/600/600`,
    `https://picsum.photos/seed/${seed}-4/600/600`,
  ],
  colors: options.colors || ['官方标配', '套装版', '尊享版'],
  stock: options.stock ?? 87,
  reviews: [
    { user: '王**', rating: 5, content: '物流非常快，包装很完好，品质一如既往的好，强烈推荐！', date: '2 天前' },
    { user: '李**', rating: 5, content: '性价比超高，做工精致，颜值在线。客服也很贴心。', date: '5 天前' },
    { user: '张**', rating: 4, content: '使用了一周，整体满意，唯一不足是续航略短。', date: '1 周前' },
  ],
  specs: options.specs || [
    { label: '品牌', value: options.brand || '官方品牌' },
    { label: '产地', value: '中国大陆' },
    { label: '保修', value: '官方一年质保' },
    { label: '发货', value: '24 小时内' },
  ],
});

export const PRODUCTS: Product[] = [
  {
    id: 1,
    name: 'Apple iPhone 15 Pro Max 钛金属',
    description: 'A17 Pro 芯片，钛金属机身，专业级摄像系统',
    price: 9999.0,
    originalPrice: 10999.0,
    image: 'https://picsum.photos/seed/iphone/400/400',
    categoryId: 'phone',
    tags: ['苹果', 'A17', '钛金属'],
    salesCount: 3421,
    rating: 4.9,
    isHot: true,
    isFlashSale: true,
    ...buildExtras('iphone', {
      brand: 'Apple',
      colors: ['钛金属原色', '深空黑色', '白色钛金属', '蓝色钛金属'],
      stock: 23,
    }),
  },
  {
    id: 2,
    name: '小米 14 Ultra 徕卡光学',
    description: '骁龙 8 Gen 3 + 徕卡四摄，专业影像旗舰',
    price: 6499.0,
    originalPrice: 6999.0,
    image: 'https://picsum.photos/seed/xiaomi/400/400',
    categoryId: 'phone',
    tags: ['小米', '徕卡', '影像'],
    salesCount: 1820,
    rating: 4.8,
    isHot: true,
    isFlashSale: false,
    ...buildExtras('xiaomi', { brand: '小米', colors: ['黑色', '白色', '钛金属版'], stock: 56 }),
  },
  {
    id: 3,
    name: 'AirPods Pro 第二代',
    description: '主动降噪，空间音频，自适应通透模式',
    price: 1899.0,
    originalPrice: 2199.0,
    image: 'https://picsum.photos/seed/airpods/400/400',
    categoryId: 'audio',
    tags: ['苹果', '降噪', '无线'],
    salesCount: 5632,
    rating: 4.9,
    isHot: true,
    isFlashSale: true,
    ...buildExtras('airpods', { brand: 'Apple', colors: ['白色'], stock: 142 }),
  },
  {
    id: 4,
    name: 'Sony WH-1000XM5 头戴耳机',
    description: '索尼旗舰降噪，30 小时续航，高解析度音频',
    price: 2499.0,
    originalPrice: 2899.0,
    image: 'https://picsum.photos/seed/sony/400/400',
    categoryId: 'audio',
    tags: ['索尼', '头戴', '降噪'],
    salesCount: 982,
    rating: 4.7,
    isHot: false,
    isFlashSale: false,
    ...buildExtras('sony', { brand: 'Sony', colors: ['黑色', '银色', '午夜蓝'], stock: 38 }),
  },
  {
    id: 5,
    name: 'MacBook Pro 14 英寸 M3',
    description: '搭载 M3 芯片，专业性能，全天候续航',
    price: 14999.0,
    originalPrice: 15999.0,
    image: 'https://picsum.photos/seed/macbook/400/400',
    categoryId: 'laptop',
    tags: ['苹果', 'M3', '笔记本'],
    salesCount: 412,
    rating: 4.9,
    isHot: false,
    isFlashSale: true,
    ...buildExtras('macbook', { brand: 'Apple', colors: ['深空灰', '银色', '深空黑'], stock: 12 }),
  },
  {
    id: 6,
    name: 'iPad Air 11 英寸 M2',
    description: '强大的 M2 芯片，超薄轻巧设计',
    price: 4799.0,
    originalPrice: 5199.0,
    image: 'https://picsum.photos/seed/ipad/400/400',
    categoryId: 'laptop',
    tags: ['苹果', 'M2', '平板'],
    salesCount: 1340,
    rating: 4.8,
    isHot: true,
    isFlashSale: false,
    ...buildExtras('ipad', { brand: 'Apple', colors: ['深空灰', '银色', '蓝色', '紫色', '星光色'], stock: 65 }),
  },
  {
    id: 7,
    name: 'Apple Watch Series 9',
    description: '健康监测，运动追踪，时尚设计',
    price: 2999.0,
    originalPrice: 3299.0,
    image: 'https://picsum.photos/seed/watch/400/400',
    categoryId: 'wearable',
    tags: ['苹果', '手表', '健康'],
    salesCount: 2103,
    rating: 4.8,
    isHot: false,
    isFlashSale: true,
    ...buildExtras('watch', { brand: 'Apple', colors: ['午夜色', '星光色', '红色', '银色'], stock: 78 }),
  },
  {
    id: 8,
    name: '华为 Watch GT 4',
    description: '14 天超长续航，专业运动模式',
    price: 1488.0,
    originalPrice: 1688.0,
    image: 'https://picsum.photos/seed/huaweiwatch/400/400',
    categoryId: 'wearable',
    tags: ['华为', '续航', '运动'],
    salesCount: 1567,
    rating: 4.7,
    isHot: true,
    isFlashSale: false,
    ...buildExtras('huaweiwatch', { brand: '华为', colors: ['雅致黑', '皓月银', '幻夜黑'], stock: 92 }),
  },
  {
    id: 9,
    name: 'HomePod mini 智能音箱',
    description: '360° 沉浸音效，Siri 语音助手',
    price: 749.0,
    originalPrice: 849.0,
    image: 'https://picsum.photos/seed/homepod/400/400',
    categoryId: 'smart-home',
    tags: ['苹果', 'Siri', '音箱'],
    salesCount: 891,
    rating: 4.6,
    isHot: false,
    isFlashSale: false,
    ...buildExtras('homepod', { brand: 'Apple', colors: ['白色', '深空灰', '黄色', '橙色', '蓝色'], stock: 215 }),
  },
  {
    id: 10,
    name: '小米米家扫地机器人 Pro',
    description: 'LDS 激光导航，自动集尘，APP 控制',
    price: 2999.0,
    originalPrice: 3499.0,
    image: 'https://picsum.photos/seed/robot/400/400',
    categoryId: 'smart-home',
    tags: ['小米', '扫地机', '智能'],
    salesCount: 723,
    rating: 4.7,
    isHot: false,
    isFlashSale: true,
    ...buildExtras('robot', { brand: '小米', colors: ['标准版', '尘盒版', '基站版'], stock: 41 }),
  },
  {
    id: 11,
    name: 'Bose QuietComfort Ultra',
    description: '沉浸式空间音效，旗舰主动降噪',
    price: 2999.0,
    originalPrice: 3399.0,
    image: 'https://picsum.photos/seed/bose/400/400',
    categoryId: 'audio',
    tags: ['Bose', '降噪', '高端'],
    salesCount: 654,
    rating: 4.8,
    isHot: false,
    isFlashSale: false,
    ...buildExtras('bose', { brand: 'Bose', colors: ['黑色', '白色烟熏'], stock: 33 }),
  },
  {
    id: 12,
    name: 'DJI Osmo Pocket 3',
    description: '一英寸 CMOS，4K/120fps，云台稳定',
    price: 3499.0,
    originalPrice: 3799.0,
    image: 'https://picsum.photos/seed/dji/400/400',
    categoryId: 'phone',
    tags: ['大疆', '云台', '相机'],
    salesCount: 1102,
    rating: 4.9,
    isHot: true,
    isFlashSale: false,
    ...buildExtras('dji', { brand: '大疆 DJI', colors: ['标准版', '全能套装'], stock: 18 }),
  },
];
