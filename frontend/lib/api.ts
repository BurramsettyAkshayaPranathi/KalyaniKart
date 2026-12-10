import {
  AiChatResponse,
  AiInventoryRecommendation,
  AiProductSuggestion,
  AuthResponse,
  CartSummary,
  Category,
  ChannelType,
  ContactInquiry,
  DashboardStats,
  LowStockItem,
  Order,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  RetailProduct,
  UserSummary,
  WholesaleApprovalStatus,
  WholesaleProduct,
} from "@/types";

export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
export const AI_URL = process.env.NEXT_PUBLIC_AI_URL || "http://localhost:8001";

export function resolveImageUrl(imageUrl?: string | null): string {
  if (!imageUrl) return "/images/products/rice.svg";
  if (imageUrl.startsWith("http://") || imageUrl.startsWith("https://")) return imageUrl;
  if (imageUrl.startsWith("/uploads/")) return `${API_URL}${imageUrl}`;
  return imageUrl;
}

export function formatCurrency(amount?: number | null): string {
  if (amount === null || amount === undefined) return "₹0.00";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);
}

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("gb_token");
}

function clearInvalidSessionAndRedirect() {
  if (typeof window === "undefined") return;
  localStorage.removeItem("gb_token");
  if (window.location.pathname !== "/login") {
    window.location.assign("/login");
  }
}

function isPublicAuthPath(path: string) {
  return [
    "/api/auth/login",
    "/api/auth/register",
    "/api/auth/forgot-password",
    "/api/auth/verify-otp",
    "/api/auth/reset-password",
  ].includes(path);
}

async function request<T>(baseUrl: string, path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers = new Headers(options.headers || {});
  if (!(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const res = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers,
    cache: "no-store",
  });

  if (res.status === 401 && token && !isPublicAuthPath(path)) {
    clearInvalidSessionAndRedirect();
  }

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const errData = await res.json();
      message = errData.message || errData.detail || errData.error || message;
    } catch {
      // Ignore parse failure
    }
    throw new Error(message);
  }

  if (res.status === 204) {
    return undefined as T;
  }
  return res.json() as Promise<T>;
}

export const authApi = {
  login: (email: string, password: string) =>
    request<AuthResponse>(API_URL, "/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  logout: () => request<void>(API_URL, "/api/auth/logout", { method: "POST" }),
  forgotPassword: (email: string) =>
    request<{ message: string }>(API_URL, "/api/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),
  verifyOtp: (email: string, otp: string) =>
    request<{ resetToken: string }>(API_URL, "/api/auth/verify-otp", {
      method: "POST",
      body: JSON.stringify({ email, otp }),
    }),
  resetPassword: (resetToken: string, newPassword: string) =>
    request<{ message: string }>(API_URL, "/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({ resetToken, newPassword }),
    }),
  register: (payload: {
    fullName: string;
    email: string;
    password: string;
    phone?: string;
    address?: string;
    accountType: "CUSTOMER" | "WHOLESALE_BUYER";
    businessName?: string;
    gstNumber?: string;
    businessAddress?: string;
  }) =>
    request<AuthResponse>(API_URL, "/api/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  me: () => request<UserSummary>(API_URL, "/api/auth/me"),
};

export const catalogApi = {
  getCategories: (channel?: ChannelType) =>
    request<Category[]>(API_URL, `/api/categories${channel ? `?channel=${channel}` : ""}`),
  getRetailProducts: (params?: { categoryId?: number; search?: string }) => {
    const qs = new URLSearchParams();
    if (params?.categoryId) qs.set("categoryId", String(params.categoryId));
    if (params?.search) qs.set("search", params.search);
    const query = qs.toString();
    return request<RetailProduct[]>(API_URL, `/api/retail/products${query ? `?${query}` : ""}`);
  },
  getRetailProduct: (id: number) =>
    request<RetailProduct>(API_URL, `/api/retail/products/${id}`),
  getWholesaleProducts: (params?: { categoryId?: number; search?: string }) => {
    const qs = new URLSearchParams();
    if (params?.categoryId) qs.set("categoryId", String(params.categoryId));
    if (params?.search) qs.set("search", params.search);
    const query = qs.toString();
    return request<WholesaleProduct[]>(API_URL, `/api/wholesale/products${query ? `?${query}` : ""}`);
  },
  getWholesaleProduct: (id: number) =>
    request<WholesaleProduct>(API_URL, `/api/wholesale/products/${id}`),
};

export const cartApi = {
  getCart: (channel: ChannelType) =>
    request<CartSummary>(API_URL, `/api/cart?channel=${channel}`),
  addToCart: (channel: ChannelType, productId: number, quantity: number) =>
    request<CartSummary>(API_URL, "/api/cart/items", {
      method: "POST",
      body: JSON.stringify({ channel, productId, quantity }),
    }),
  updateItem: (itemId: number, quantity: number) =>
    request<CartSummary>(API_URL, `/api/cart/items/${itemId}`, {
      method: "PUT",
      body: JSON.stringify({ quantity }),
    }),
  removeItem: (itemId: number) =>
    request<CartSummary>(API_URL, `/api/cart/items/${itemId}`, {
      method: "DELETE",
    }),
  clearCart: (channel: ChannelType) =>
    request<void>(API_URL, `/api/cart?channel=${channel}`, { method: "DELETE" }),
};

export const orderApi = {
  placeOrder: (payload: {
    channel: ChannelType;
    shippingName: string;
    shippingPhone: string;
    shippingAddress: string;
    gstNumber?: string;
    notes?: string;
    paymentMethod: PaymentMethod;
    transactionReference?: string;
  }) =>
    request<Order>(API_URL, "/api/orders", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  getMyOrders: (channel?: ChannelType) =>
    request<Order[]>(API_URL, `/api/orders${channel ? `?channel=${channel}` : ""}`),
  getOrder: (id: number) => request<Order>(API_URL, `/api/orders/${id}`),
  downloadInvoice: async (id: number, orderNumber: string, isAdmin = false) => {
    const token = getToken();
    const endpoint = isAdmin ? `/api/admin/orders/${id}/invoice` : `/api/orders/${id}/invoice`;
    const res = await fetch(`${API_URL}${endpoint}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (res.status === 401 && token) {
      clearInvalidSessionAndRedirect();
    }
    if (!res.ok) throw new Error("Failed to download invoice PDF");
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `invoice-${orderNumber}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
  },
};

export const adminApi = {
  getDashboard: () => request<DashboardStats>(API_URL, "/api/admin/dashboard"),
  getLowStock: () => request<LowStockItem[]>(API_URL, "/api/admin/inventory/low-stock"),
  updateStock: (payload: {
    channel: ChannelType;
    productId: number;
    stockQuantity: number;
    lowStockThreshold?: number;
  }) =>
    request<{ message: string }>(API_URL, "/api/admin/inventory/stock", {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  getUsers: () => request<UserSummary[]>(API_URL, "/api/admin/users"),
  createAdminUser: (payload: {
    fullName: string;
    email: string;
    password: string;
    phone?: string;
  }) =>
    request<UserSummary>(API_URL, "/api/admin/users/admins", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  getWholesaleBuyers: () => request<UserSummary[]>(API_URL, "/api/admin/wholesale-buyers"),
  updateWholesaleApproval: (userId: number, status: WholesaleApprovalStatus) =>
    request<UserSummary>(API_URL, `/api/admin/wholesale-buyers/${userId}/approval`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    }),
  getCategories: (channel?: ChannelType) =>
    request<Category[]>(API_URL, `/api/admin/categories${channel ? `?channel=${channel}` : ""}`),
  createCategory: (payload: Partial<Category>) =>
    request<Category>(API_URL, "/api/admin/categories", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateCategory: (id: number, payload: Partial<Category>) =>
    request<Category>(API_URL, `/api/admin/categories/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  deleteCategory: (id: number) =>
    request<void>(API_URL, `/api/admin/categories/${id}`, { method: "DELETE" }),
  getRetailProducts: () => request<RetailProduct[]>(API_URL, "/api/admin/retail-products"),
  createRetailProduct: (payload: Record<string, unknown>) =>
    request<RetailProduct>(API_URL, "/api/admin/retail-products", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateRetailProduct: (id: number, payload: Record<string, unknown>) =>
    request<RetailProduct>(API_URL, `/api/admin/retail-products/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  deleteRetailProduct: (id: number) =>
    request<void>(API_URL, `/api/admin/retail-products/${id}`, { method: "DELETE" }),
  getWholesaleProducts: () => request<WholesaleProduct[]>(API_URL, "/api/admin/wholesale-products"),
  createWholesaleProduct: (payload: Record<string, unknown>) =>
    request<WholesaleProduct>(API_URL, "/api/admin/wholesale-products", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateWholesaleProduct: (id: number, payload: Record<string, unknown>) =>
    request<WholesaleProduct>(API_URL, `/api/admin/wholesale-products/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  deleteWholesaleProduct: (id: number) =>
    request<void>(API_URL, `/api/admin/wholesale-products/${id}`, { method: "DELETE" }),
  getOrders: (channel?: ChannelType) =>
    request<Order[]>(API_URL, `/api/admin/orders${channel ? `?channel=${channel}` : ""}`),
  updateOrderStatus: (orderId: number, status: OrderStatus, paymentStatus?: PaymentStatus) =>
    request<Order>(API_URL, `/api/admin/orders/${orderId}/status`, {
      method: "PUT",
      body: JSON.stringify({ status, paymentStatus }),
    }),
  uploadImage: async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append("file", file);
    const data = await request<{ imageUrl: string }>(API_URL, "/api/admin/upload", {
      method: "POST",
      body: formData,
    });
    return data.imageUrl;
  },
  getInquiries: () => request<ContactInquiry[]>(API_URL, "/api/admin/inquiries"),
};

export const adminSetupApi = {
  getStatus: () =>
    request<{ configured: boolean; initialized: boolean; available: boolean }>(
      API_URL,
      "/api/auth/admin-setup/status",
    ),
  initializeFirstAdmin: (
    payload: {
      fullName: string;
      email: string;
      password: string;
      phone?: string;
    },
    bootstrapToken: string,
  ) =>
    request<UserSummary>(API_URL, "/api/auth/admin-setup/initialize", {
      method: "POST",
      headers: { "X-Admin-Bootstrap-Token": bootstrapToken },
      body: JSON.stringify(payload),
    }),
};

export const contactApi = {
  getStoreInfo: () => request<Record<string, unknown>>(API_URL, "/api/public/store-info"),
  submitInquiry: (payload: {
    name: string;
    email: string;
    phone?: string;
    inquiryType: string;
    subject: string;
    message: string;
  }) =>
    request<ContactInquiry>(API_URL, "/api/contact", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};

export const aiApi = {
  shoppingAssistant: (payload: {
    message: string;
    channel: ChannelType;
    confirmAddToCart?: boolean;
    productId?: number;
    quantity?: number;
  }) =>
    request<AiChatResponse>(AI_URL, "/api/ai/shopping-assistant", {
      method: "POST",
      body: JSON.stringify({
        ...payload,
        auth_token: getToken(),
      }),
    }),
  customerSupport: (message: string) =>
    request<AiChatResponse>(AI_URL, "/api/ai/support", {
      method: "POST",
      body: JSON.stringify({
        message,
        auth_token: getToken(),
      }),
    }),
  inventoryAnalysis: (question?: string) =>
    request<{
      summary: string;
      recommendations: AiInventoryRecommendation[];
      totalLowStockCount: number;
    }>(AI_URL, "/api/ai/inventory", {
      method: "POST",
      body: JSON.stringify({
        question: question || "Analyze current low-stock products and recommend restocking quantities.",
        auth_token: getToken(),
      }),
    }),
  recommendations: (payload: {
    channel: ChannelType;
    productId?: number;
    query?: string;
  }) =>
    request<{
      summary: string;
      recommendations: AiProductSuggestion[];
    }>(AI_URL, "/api/ai/recommendations", {
      method: "POST",
      body: JSON.stringify({
        ...payload,
        auth_token: getToken(),
      }),
    }),
};
