import os
from typing import Any, Optional

from langchain_core.messages import HumanMessage, SystemMessage
from langchain_google_genai import ChatGoogleGenerativeAI

from tools.backend_client import BackendClient


def _has_real_gemini_key() -> bool:
    key = os.getenv("GEMINI_API_KEY", "").strip()
    return bool(key and key != "your_gemini_api_key_here")


def run_customer_support_agent(
    message: str,
    auth_token: Optional[str] = None,
) -> dict[str, Any]:
    """
    AI Customer Support Agent:
    Answers questions about products, orders, delivery, payments, and store info
    using live Spring Boot REST APIs & PostgreSQL-backed data.
    """
    client = BackendClient()
    store_info = client.get_store_info()
    retail_products = client.search_retail_products()
    orders: list[dict[str, Any]] = []
    user_info: Optional[dict[str, Any]] = None

    if auth_token:
        user_info = client.get_current_user(auth_token)
        if user_info:
            try:
                orders = client.get_my_orders(auth_token)
            except Exception:
                orders = []

    orders_summary = (
        "\n".join(
            [
                f"- {o['orderNumber']} ({o['orderType']}) | Status: {o['status']} | "
                f"Total: INR {o['totalAmount']} | Payment: {o.get('payment', {}).get('paymentMethod', 'N/A')} "
                f"({o.get('payment', {}).get('paymentStatus', 'N/A')})"
                for o in orders[:5]
            ]
        )
        if orders
        else "No orders found or user not signed in."
    )

    sample_products = "\n".join(
        [
            f"- {p['name']} ({p['unitLabel']}): INR {p['retailPrice']} | Stock: {p['stockQuantity']}"
            for p in retail_products[:10]
        ]
    )

    context_block = (
        f"Store Info:\n"
        f"- Name: {store_info.get('storeName')}\n"
        f"- Address: {store_info.get('address')}\n"
        f"- Retail Hours: {store_info.get('retailHours')}\n"
        f"- Wholesale Hours: {store_info.get('wholesaleHours')}\n"
        f"- Retail Delivery: {store_info.get('deliveryInfo', {}).get('retail')}\n"
        f"- Wholesale Delivery: {store_info.get('deliveryInfo', {}).get('wholesale')}\n"
        f"- Payment Methods: {', '.join(store_info.get('paymentMethods', []))}\n"
        f"- Contact: {store_info.get('phone')} / {store_info.get('email')}\n\n"
        f"Customer Profile: {user_info.get('fullName') + ' (' + user_info.get('role') + ')' if user_info else 'Guest'}\n"
        f"Recent Customer Orders:\n{orders_summary}\n\n"
        f"Sample Active Retail Catalogue:\n{sample_products}"
    )

    reply = ""
    if _has_real_gemini_key():
        try:
            llm = ChatGoogleGenerativeAI(
                model=os.getenv("GEMINI_MODEL", "gemini-2.5-flash"),
                google_api_key=os.getenv("GEMINI_API_KEY"),
                temperature=0.2,
            )
            system = SystemMessage(
                content=(
                    "You are the GreenBasket AI Customer Support Agent. "
                    "Answer strictly using the live store, product, and order facts provided below. "
                    "Never invent prices, stock, delivery promises, or order statuses.\n\n"
                    f"{context_block}"
                )
            )
            res = llm.invoke([system, HumanMessage(content=message)])
            if isinstance(res.content, str) and res.content.strip():
                reply = res.content.strip()
        except Exception:
            reply = ""

    if not reply:
        lower = message.lower()
        if any(k in lower for k in ["order", "track", "status", "invoice"]):
            if not auth_token or not user_info:
                reply = "Please sign in first so I can look up your live order statuses and invoices."
            elif not orders:
                reply = f"Hi {user_info.get('fullName')}, you do not have any orders in your account yet."
            else:
                reply = "Here are your recent orders from our database:\n" + orders_summary
        elif any(k in lower for k in ["deliver", "hour", "time", "open", "address", "location"]):
            reply = (
                f"{store_info.get('storeName')} is located at {store_info.get('address')}.\n"
                f"• Retail Hours: {store_info.get('retailHours')}\n"
                f"• Wholesale Hours: {store_info.get('wholesaleHours')}\n"
                f"• Retail Delivery: {store_info.get('deliveryInfo', {}).get('retail')}\n"
                f"• Wholesale Dispatch: {store_info.get('deliveryInfo', {}).get('wholesale')}"
            )
        elif any(k in lower for k in ["pay", "upi", "cod", "cash", "razorpay", "bank"]):
            methods = ", ".join(store_info.get("paymentMethods", []))
            reply = f"We accept the following payment methods: {methods}."
        else:
            reply = (
                f"Welcome to {store_info.get('storeName')}! "
                f"Retail hours are {store_info.get('retailHours')} and wholesale dispatch runs {store_info.get('wholesaleHours')}. "
                f"Contact us at {store_info.get('phone')} or {store_info.get('email')}. "
                "Ask me about delivery, payment methods, wholesale account approval, or your order status!"
            )

    return {
        "agent": "AI Customer Support Agent",
        "reply": reply,
    }
