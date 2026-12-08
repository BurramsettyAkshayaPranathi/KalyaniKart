import os
import re
from typing import Any, Optional

from langchain_core.messages import HumanMessage, SystemMessage
from langchain_core.tools import tool
from langchain_google_genai import ChatGoogleGenerativeAI

from tools.backend_client import BackendClient

STOP_WORDS = {
    "i", "want", "need", "find", "show", "me", "the", "a", "an", "for", "with",
    "under", "below", "please", "can", "you", "recommend", "buy", "add", "to",
    "cart", "some", "best", "good", "cheap", "bulk", "wholesale", "retail", "and", "or",
}


def _has_real_gemini_key() -> bool:
    key = os.getenv("GEMINI_API_KEY", "").strip()
    return bool(key and key != "your_gemini_api_key_here")


def _extract_keywords(message: str) -> list[str]:
    tokens = re.findall(r"[a-zA-Z0-9]+", message.lower())
    return [t for t in tokens if t not in STOP_WORDS and len(t) > 1]


def _extract_max_price(message: str) -> Optional[float]:
    m = re.search(r"(?:under|below|less than|<=|max)\s*(?:rs\.?|inr|₹)?\s*(\d+(?:\.\d+)?)", message.lower())
    return float(m.group(1)) if m else None


def _extract_requested_qty(message: str) -> Optional[int]:
    m = re.search(r"(\d+)\s*(?:x|units?|packs?|bags?|tins?|boxes?|cartons?|cases?|kg)?", message.lower())
    return int(m.group(1)) if m else None


def _match_products(
    products: list[dict[str, Any]],
    message: str,
    channel: str,
) -> list[dict[str, Any]]:
    keywords = _extract_keywords(message)
    max_price = _extract_max_price(message)

    scored: list[tuple[int, dict[str, Any]]] = []
    for p in products:
        if not p.get("active", True):
            continue
        price = p.get("retailPrice") if channel == "RETAIL" else p.get("wholesalePrice")
        if max_price is not None and price is not None and float(price) > max_price:
            continue

        haystack = f"{p.get('name', '')} {p.get('description', '')} {p.get('categoryName', '')}".lower()
        score = sum(3 if kw in p.get("name", "").lower() else 1 for kw in keywords if kw in haystack)
        if not keywords or score > 0:
            if p.get("inStock"):
                score += 1
            scored.append((score, p))

    scored.sort(key=lambda pair: pair[0], reverse=True)
    return [item for _, item in scored[:5]]


def run_shopping_assistant(
    message: str,
    channel: str = "RETAIL",
    auth_token: Optional[str] = None,
) -> dict[str, Any]:
    """
    AI Shopping Assistant using LangChain + Gemini API + live Spring Boot REST APIs.
    - Enforces strict separation between RETAIL and WHOLESALE catalogues.
    - Never invents prices or stock.
    - Never adds to cart or places an order without explicit user confirmation.
    """
    client = BackendClient()
    channel_upper = "WHOLESALE" if channel.upper() == "WHOLESALE" else "RETAIL"

    if channel_upper == "RETAIL":
        all_products = client.search_retail_products()
    else:
        all_products = client.search_wholesale_products(auth_token=auth_token)

    matched = _match_products(all_products, message, channel_upper)
    if not matched:
        matched = [p for p in all_products if p.get("inStock")][:4]

    req_qty = _extract_requested_qty(message)
    suggestions: list[dict[str, Any]] = []
    for p in matched:
        if channel_upper == "RETAIL":
            price = p.get("retailPrice")
            unit_label = p.get("unitLabel", "")
            moq = 1
            rec_qty = max(1, min(req_qty or 1, p.get("stockQuantity", 1) or 1))
        else:
            price = p.get("wholesalePrice")
            unit_label = p.get("bulkUnit", "")
            moq = p.get("minOrderQuantity", 1)
            rec_qty = max(moq, req_qty or moq)

        suggestions.append(
            {
                "channel": channel_upper,
                "productId": p["id"],
                "name": p["name"],
                "unitLabel": unit_label,
                "price": price,
                "stockQuantity": p.get("stockQuantity", 0),
                "minOrderQuantity": moq,
                "recommendedQuantity": rec_qty,
                "reason": (
                    f"{p.get('categoryName')} • "
                    + (
                        f"Bulk {p.get('bulkDiscountPercent')}% off on {p.get('bulkDiscountThreshold')}+ units"
                        if channel_upper == "WHOLESALE" and p.get("bulkDiscountPercent")
                        else (p.get("offerLabel") or "In stock from live catalogue")
                    )
                ),
                "imageUrl": p.get("imageUrl"),
            }
        )

    pending_cart_action = None
    wants_add = any(w in message.lower() for w in ["add", "buy", "cart", "order"])
    if wants_add and suggestions:
        top = suggestions[0]
        if top["stockQuantity"] > 0 and (channel_upper == "RETAIL" or top["price"] is not None):
            pending_cart_action = {
                "channel": channel_upper,
                "productId": top["productId"],
                "productName": top["name"],
                "quantity": top["recommendedQuantity"],
                "unitPrice": top["price"],
            }

    # Build grounded reply with Gemini via LangChain if API key is configured
    catalog_context = "\n".join(
        [
            f"- ID {s['productId']} | {s['name']} ({s['unitLabel']}) | "
            f"Price: {('INR ' + str(s['price'])) if s['price'] is not None else 'Locked (Approved Wholesale Account Required)'} | "
            f"Stock: {s['stockQuantity']} | MOQ: {s['minOrderQuantity']}"
            for s in suggestions
        ]
    )

    reply_text = ""
    if _has_real_gemini_key():
        try:
            @tool
            def get_matched_catalog_items() -> str:
                """Returns verified live products from the active channel database."""
                return catalog_context or "No matching products found."

            llm = ChatGoogleGenerativeAI(
                model=os.getenv("GEMINI_MODEL", "gemini-2.5-flash"),
                google_api_key=os.getenv("GEMINI_API_KEY"),
                temperature=0.2,
            )
            llm_with_tools = llm.bind_tools([get_matched_catalog_items])
            system = SystemMessage(
                content=(
                    f"You are the GreenBasket AI Shopping Assistant for the {channel_upper} channel ONLY. "
                    "Use ONLY the verified live database facts below. NEVER invent prices, discounts, or stock counts. "
                    "Never place orders or add to cart without asking the customer to confirm.\n\n"
                    f"Verified Live {channel_upper} Products:\n{catalog_context}"
                )
            )
            ai_msg = llm_with_tools.invoke([system, HumanMessage(content=message)])
            if isinstance(ai_msg.content, str) and ai_msg.content.strip():
                reply_text = ai_msg.content.strip()
        except Exception:
            reply_text = ""

    if not reply_text:
        if not suggestions:
            reply_text = (
                f"I searched our live {channel_upper.lower()} catalogue for \"{message}\", "
                "but did not find an active matching product right now."
            )
        else:
            lines = [
                f"Here are the matching live {channel_upper.lower()} products from our store database:"
            ]
            for s in suggestions:
                price_str = (
                    f"₹{s['price']}"
                    if s["price"] is not None
                    else "Wholesale rate locked (approved wholesale buyer login required)"
                )
                lines.append(
                    f"• {s['name']} ({s['unitLabel']}) — {price_str} | Stock: {s['stockQuantity']}"
                    + (f" | MOQ: {s['minOrderQuantity']}" if channel_upper == "WHOLESALE" else "")
                )
            if pending_cart_action:
                lines.append(
                    f"\nPlease confirm using the button below to add {pending_cart_action['quantity']}x "
                    f"{pending_cart_action['productName']} to your {channel_upper.lower()} cart."
                )
            else:
                lines.append("\nClick 'Confirm & Add' on any card below to add it to your cart.")
            reply_text = "\n".join(lines)

    return {
        "agent": "AI Shopping Assistant",
        "reply": reply_text,
        "channel": channel_upper,
        "suggestions": suggestions,
        "requiresConfirmation": pending_cart_action is not None,
        "pendingCartAction": pending_cart_action,
    }
