export type Role = "CUSTOMER" | "WHOLESALE_BUYER" | "ADMIN";
export type WholesaleApprovalStatus = "NOT_APPLICABLE" | "PENDING" | "APPROVED" | "REJECTED";
export type ChannelType = "RETAIL" | "WHOLESALE";
export type OrderStatus = "PENDING" | "CONFIRMED" | "PACKED" | "DISPATCHED" | "DELIVERED" | "CANCELLED";
export type PaymentMethod = "CASH_ON_DELIVERY" | "UPI" | "CARD" | "BANK_TRANSFER" | "RAZORPAY";
export type PaymentStatus = "PENDING" | "PAID" | "FAILED" | "REFUNDED";

export interface UserSummary {
  id: number;
  fullName: string;
  email: string;
  phone?: string;
  address?: string;
  role: Role;
  wholesaleApprovalStatus: WholesaleApprovalStatus;
  businessName?: string;
  gstNumber?: string;
  businessAddress?: string;
  active: boolean;
  createdAt?: string;
}

export interface AuthResponse {
  token: string;
  tokenType: string;
  user: UserSummary;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  channel: ChannelType;
  description?: string;
  imageUrl?: string;
  active: boolean;
}

export interface RetailProduct {
  id: number;
  categoryId: number;
  categoryName: string;
  sku: string;
  name: string;
  description?: string;
  unitLabel: string;
  mrp: number;
  retailPrice: number;
  offerLabel?: string;
  stockQuantity: number;
  lowStockThreshold: number;
  lowStock: boolean;
  inStock: boolean;
  imageUrl?: string;
  featured: boolean;
  active: boolean;
}

export interface WholesaleProduct {
  id: number;
  categoryId: number;
  categoryName: string;
  sku: string;
  name: string;
  description?: string;
  bulkUnit: string;
  wholesalePrice: number | null;
  priceVisible: boolean;
  minOrderQuantity: number;
  bulkDiscountThreshold?: number;
  bulkDiscountPercent?: number | null;
  stockQuantity: number;
  lowStockThreshold: number;
  lowStock: boolean;
  inStock: boolean;
  imageUrl?: string;
  featured: boolean;
  active: boolean;
}

export interface CartItem {
  id: number;
  channel: ChannelType;
  productId: number;
  productName: string;
  unitLabel: string;
  imageUrl?: string;
  unitPrice: number;
  quantity: number;
  minOrderQuantity: number;
  stockAvailable: number;
  discountPercent: number;
  discountAmount: number;
  lineTotal: number;
}

export interface CartSummary {
  channel: ChannelType;
  items: CartItem[];
  totalItems: number;
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  totalAmount: number;
}

export interface OrderItem {
  id: number;
  productId?: number;
  productName: string;
  unitLabel: string;
  quantity: number;
  unitPrice: number;
  discountAmount: number;
  lineTotal: number;
}

export interface PaymentInfo {
  id: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  transactionReference?: string;
  amount: number;
  paidAt?: string;
}

export interface Order {
  id: number;
  orderNumber: string;
  userId: number;
  customerName: string;
  customerEmail: string;
  businessName?: string;
  orderType: ChannelType;
  status: OrderStatus;
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  totalAmount: number;
  shippingName: string;
  shippingPhone: string;
  shippingAddress: string;
  gstNumber?: string;
  notes?: string;
  stockDeducted: boolean;
  createdAt: string;
  items: OrderItem[];
  payment?: PaymentInfo;
}

export interface SalesBucket {
  label: string;
  retailRevenue: number;
  wholesaleRevenue: number;
  totalRevenue: number;
  orderCount: number;
}

export interface LowStockItem {
  channel: ChannelType;
  productId: number;
  sku: string;
  name: string;
  categoryName: string;
  unitLabel: string;
  stockQuantity: number;
  lowStockThreshold: number;
  unitsSoldLast30Days: number;
}

export interface DashboardStats {
  totalRetailProducts: number;
  totalWholesaleProducts: number;
  totalCustomers: number;
  approvedWholesaleBuyers: number;
  pendingWholesaleApprovals: number;
  totalRetailOrders: number;
  totalWholesaleOrders: number;
  pendingOrders: number;
  retailRevenue: number;
  wholesaleRevenue: number;
  totalRevenue: number;
  lowStockCount: number;
  dailySales: SalesBucket[];
  weeklySales: SalesBucket[];
  monthlySales: SalesBucket[];
  lowStockItems: LowStockItem[];
}

export interface ContactInquiry {
  id: number;
  name: string;
  email: string;
  phone?: string;
  inquiryType: string;
  subject: string;
  message: string;
  status: string;
  createdAt: string;
}

export interface AiProductSuggestion {
  channel: ChannelType;
  productId: number;
  name: string;
  unitLabel: string;
  price?: number | null;
  stockQuantity: number;
  minOrderQuantity?: number;
  recommendedQuantity?: number;
  reason?: string;
  imageUrl?: string;
}

export interface AiChatResponse {
  agent: string;
  reply: string;
  channel?: ChannelType;
  suggestions?: AiProductSuggestion[];
  requiresConfirmation?: boolean;
  pendingCartAction?: {
    channel: ChannelType;
    productId: number;
    productName: string;
    quantity: number;
    unitPrice?: number | null;
  } | null;
}

export interface AiInventoryRecommendation {
  channel: ChannelType;
  productId: number;
  sku: string;
  name: string;
  currentStock: number;
  threshold: number;
  unitsSold30d: number;
  suggestedRestockQty: number;
  urgency: "CRITICAL" | "HIGH" | "MODERATE";
  rationale: string;
}
