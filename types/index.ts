// types/index.ts
// 全项目共享的领域类型定义
// ----------------------------------------------------
// 这是 TS 项目的「数据宪法」 —— 所有模块的输入输出都要符合这里的契约
// 改字段、加字段都从这里开始 —— TS 编译器会立即在所有用到的地方报错
// ----------------------------------------------------

/** 分类 ID（联合字面量类型，避免拼错） */
export type CategoryId =
  | 'all'
  | 'phone'
  | 'laptop'
  | 'wearable'
  | 'audio'
  | 'smart-home';

/** 商品分类 */
export interface Category {
  id: CategoryId;
  name: string;
  icon: string;
  /** Tailwind 渐变片段，例如 'from-pink-400 to-rose-500' */
  color: string;
}

/** 评价 */
export interface ReviewItem {
  user: string;
  rating: number;
  content: string;
  date: string;
}

/** 规格参数行 */
export interface SpecRow {
  label: string;
  value: string;
}

/** 商品（核心领域模型） */
export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  image: string;
  categoryId: CategoryId;
  tags: string[];
  salesCount: number;
  rating: number;
  isHot: boolean;
  isFlashSale: boolean;
  // 详情页扩展字段
  images: string[];
  colors: string[];
  stock: number;
  reviews: ReviewItem[];
  specs: SpecRow[];
}

/** 购物车单项（继承 Product，加上选中态和数量） */
export interface CartItem extends Product {
  quantity: number;
  selected: boolean;
}

/** 商品列表查询参数 */
export interface ProductsQuery {
  page?: number;
  pageSize?: number;
  category?: string | null;
  keyword?: string | null;
}

/** 分页响应（泛型，可复用于其他列表接口） */
export interface PaginatedResponse<T> {
  data: T[];
  page: number;
  pageSize: number;
  total: number;
  hasMore: boolean;
}

/** 收货地址 */
export interface ShippingAddress {
  name: string;
  phone: string;
  address: string;
}

/** 订单中的商品快照（不直接关联 Product，而是冗余存一份，
 *  避免商品改名 / 涨价后影响历史订单） */
export interface OrderItem {
  productId: number;
  name: string;
  image: string;
  price: number;
  quantity: number;
}

/** 订单状态机的所有合法状态
 *  全流程闭环：浏览 → 加购 → 付款 → 发货 → 售后 → 打款
 *  happy path: pending → paid → shipped → delivered → settled
 *  售后分支:   paid/shipped/delivered → refunding → refunded
 */
export type OrderStatus =
  | 'pending'   // 待支付
  | 'paid'      // 已支付待发货
  | 'shipped'   // 已发货待收货
  | 'delivered' // 已签收（进入售后期）
  | 'settled'   // 已结算打款（终止态，平台已向商家打款）
  | 'refunding' // 售后中（退款申请待商家处理）
  | 'refunded'  // 已退款（终止态）
  | 'cancelled'; // 已取消（终止态）

/** 退款 / 售后处理状态 */
export type RefundStatus = 'pending' | 'approved' | 'rejected';

/** 售后 / 退款工单（挂在 Order 上） */
export interface OrderRefund {
  /** 买家填写的退款原因 */
  reason: string;
  /** 工单处理状态：待处理 / 已同意 / 已驳回 */
  status: RefundStatus;
  /** 申请退款前的订单状态 —— 驳回时用于回滚 */
  prevStatus: OrderStatus;
  requestedAt: string;
  resolvedAt?: string;
  /** 商家驳回理由 */
  rejectReason?: string;
}

/** 结算 / 打款记录（挂在 Order 上）
 *  平台从买家货款中扣除手续费后，把净额打款给商家 */
export interface OrderSettlement {
  /** 订单总额（货款） */
  grossAmount: number;
  /** 平台手续费率，例如 0.06 = 6% */
  feeRate: number;
  /** 手续费金额 */
  fee: number;
  /** 实际打款给商家的净额 */
  netAmount: number;
  settledAt: string;
}

/** 订单 */
export interface Order {
  id: string;
  /** 订单所属用户 ID（关联 NextAuth 的 session.user.id） */
  userId: string;
  items: OrderItem[];
  totalPrice: number;
  shippingAddress: ShippingAddress;
  status: OrderStatus;
  createdAt: string;
  /** 售后工单（申请过售后才有） */
  refund?: OrderRefund;
  /** 结算打款记录（打款后才有） */
  settlement?: OrderSettlement;
}

/** 创建订单的入参（Server Action 签名） */
export interface CreateOrderInput {
  items: OrderItem[];
  shippingAddress: ShippingAddress;
}

/** Server Action 标准返回结构 */
export type ActionResult<T = unknown> =
  | { ok: true; data: T }
  | { ok: false; error: string };

/** 支付方式 */
export type PaymentMethod = 'alipay' | 'wechat' | 'union';

/** 支付宝交易创建结果 */
export interface AlipayTrade {
  tradeNo: string;       // 支付宝交易号
  outTradeNo: string;    // 商户订单号
  qrCodeUrl: string;     // 二维码内容（手机端跳支付宝 App 的 URL Schema）
  totalAmount: number;
  subject: string;
  expireAt: number;      // 过期时间戳
}
