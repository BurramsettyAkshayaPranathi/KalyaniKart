import os
from typing import Any, Optional

from langchain_core.messages import HumanMessage, SystemMessage
from langchain_google_genai import ChatGoogleGenerativeAI

from tools.backend_client import BackendClient


def _has_real_gemini_key() -> bool:
    key = os.getenv("GEMINI_API_KEY", "").strip()
    return bool(key and key != "your_gemini_api_key_here")


def run_recommendation_agent(
    channel: str = "RETAIL",
    product_id: Optional[int] = None,
    query: Optional[str] = None,
    auth_token: Optional[str] = None,
) -> dict[str, Any]:
    """
    AI Recommendation Agent:
    Recommends related products, frequently purchased items, and wholesale bulk deals
    using actual order co-purchase signals and live PostgreSQL-backed catalog data.
    Keeps Retail and Wholesale catalogues strictly separate.
    """
    client = BackendClient()
    channel_upper = "WHOLESALE" if channel.upper() == "WHOLESALE" else "RETAIL"

    if channel_upper == "RETAIL":
        products = client.search_retail_products()
    else:
        products = client.search_wholesale_products(auth_token=auth_token)

    co_signals = client.get_co_purchase_signals(channel=channel_upper)
    popularity: dict[str, int] = co_signals.get("productPopularity", {})
    pair_counts: dict[str, int] = co_signals.get("coPurchasePairs", {})

    active_products = [p for p in products if p.get("active", True) and p.get("inStock", True)]
    scored: list[tuple[float, dict[str, Any], str]] = []

    target_cat = None
    if product_id is not None:
        for p in active_products:
            if p["id"] == product_id:
                target_cat = p.get("categoryId")
                break

    for p in active_products:
        pid = p["id"]
        if product_id is not None and pid == product_id:
            continue

        score = float(popularity.get(str(pid), 0))
        reason_parts: list[str] = []

        if product_id is not None:
            pair_key = f"{min(product_id, pid)}:{max(product_id, pid)}"
            co_count = pair_counts.get(pair_key, 0)
            if co_count > 0:
                score += co_count * 15
                reason_parts.append(f"Frequently bought together ({co_count} orders)")
            if target_cat and p.get("categoryId") == target_cat:
                score += 4
                reason_parts.append("Related category item")

        if channel_upper == "WHOLESALE":
            disc = float(p.get("bulkDiscountPercent") or 0)
            if disc > 0:
                score += disc * 2
                reason_parts.append(
                    f"Bulk deal: {disc}% off on {p.get('bulkDiscountThreshold')}+ {p.get('bulkUnit')}"
                )
        else:
            if p.get("offerLabel"):
                score += 3
                reason_parts.append(f"Offer: {p.get('offerLabel')}")

        if score > 0 and not reason_parts:
            reason_parts.append("Frequently purchased customer favorite")
        elif not reason_parts:
            reason_parts.append("In-stock store recommendation")

        scored.append((score, p, " • ".join(reason_parts)))

    scored.sort(key=lambda tup: tup[0], reverse=True)
    top_items = scored[:4]

    recommendations: list[dict[str, Any]] = []
    for _, p, reason in top_items:
        is_retail = channel_upper == "RETAIL"
        recommendations.append(
            {
                "channel": channel_upper,
                "productId": p["id"],
                "name": p["name"],
                "unitLabel": p.get("unitLabel") if is_retail else p.get("bulkUnit"),
                "price": p.get("retailPrice") if is_retail else p.get("wholesalePrice"),
                "stockQuantity": p.get("stockQuantity", 0),
                "minOrderQuantity": 1 if is_retail else p.get("minOrderQuantity", 1),
                "recommendedQuantity": (
                    1
                    if is_retail
                    else (p.get("bulkDiscountThreshold") or p.get("minOrderQuantity", 1))
                ),
                "reason": reason,
                "imageUrl": p.get("imageUrl"),
            }
        )

    summary = ""
    if _has_real_gemini_key() and recommendations:
        try:
            llm = ChatGoogleGenerativeAI(
                model=os.getenv("GEMINI_MODEL", "gemini-2.5-flash"),
                google_api_key=os.getenv("GEMINI_API_KEY"),
                temperature=0.25,
            )
            facts = "\n".join(
                [
                    f"- {r['name']} ({r['unitLabel']}): Price={r['price']} | Stock={r['stockQuantity']} | {r['reason']}"
                    for r in recommendations
                ]
            )
            res = llm.invoke(
                [
                    SystemMessage(
                        content=(
                            f"You are the GreenBasket AI Recommendation Agent for {channel_upper}. "
                            "Present these verified live recommendations concisely without inventing prices or stock."
                        )
                    ),
                    HumanMessage(content=f"Request: {query or 'Recommend best items'}\n\n{facts}"),
                ]
            )
            if isinstance(res.content, str) and res.content.strip():
                summary = res.content.strip()
        except Exception:
            summary = ""

    if not summary:
        if channel_upper == "WHOLESALE":
            summary = "Top wholesale bulk deals and high-margin retailer picks from live warehouse stock:"
        else:
            summary = "Frequently purchased essentials and related retail recommendations for you:"

    return {
        "agent": "AI Recommendation Agent",
        "channel": channel_upper,
        "summary": summary,
        "recommendations": recommendations,
    }
