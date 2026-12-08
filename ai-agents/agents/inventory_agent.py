import math
import os
from typing import Any, Optional

from langchain_core.messages import HumanMessage, SystemMessage
from langchain_google_genai import ChatGoogleGenerativeAI

from tools.backend_client import BackendClient


def _has_real_gemini_key() -> bool:
    key = os.getenv("GEMINI_API_KEY", "").strip()
    return bool(key and key != "your_gemini_api_key_here")


def run_inventory_agent(
    question: str = "Analyze low-stock items and suggest restocking quantities.",
    auth_token: Optional[str] = None,
) -> dict[str, Any]:
    """
    AI Inventory Agent:
    Analyzes live product stock and 30-day sales data, identifies low-stock SKUs,
    and suggests restocking quantities to the Admin (never modifies stock automatically).
    """
    client = BackendClient()
    analysis = client.get_inventory_analysis(auth_token=auth_token)
    low_stock_items: list[dict[str, Any]] = analysis.get("lowStockItems", [])

    recommendations: list[dict[str, Any]] = []
    for item in low_stock_items:
        current = int(item.get("stockQuantity", 0))
        threshold = int(item.get("lowStockThreshold", 10))
        sold_30d = int(item.get("unitsSoldLast30Days", 0))

        # Target stock = max(2.5 * threshold, 30-day sales * 1.25)
        target_stock = max(math.ceil(threshold * 2.5), math.ceil(sold_30d * 1.25), threshold + 15)
        suggested_qty = max(10, target_stock - current)

        if current <= max(2, threshold // 3):
            urgency = "CRITICAL"
        elif current <= max(5, (threshold * 2) // 3):
            urgency = "HIGH"
        else:
            urgency = "MODERATE"

        rationale = (
            f"Stock ({current} {item.get('unitLabel')}) is at or below threshold ({threshold}). "
            f"30-day demand: {sold_30d} units. Ordering +{suggested_qty} brings stock to {current + suggested_qty}."
        )
        recommendations.append(
            {
                "channel": item.get("channel"),
                "productId": item.get("productId"),
                "sku": item.get("sku"),
                "name": item.get("name"),
                "currentStock": current,
                "threshold": threshold,
                "unitsSold30d": sold_30d,
                "suggestedRestockQty": suggested_qty,
                "urgency": urgency,
                "rationale": rationale,
            }
        )

    summary = ""
    if _has_real_gemini_key() and recommendations:
        try:
            llm = ChatGoogleGenerativeAI(
                model=os.getenv("GEMINI_MODEL", "gemini-2.5-flash"),
                google_api_key=os.getenv("GEMINI_API_KEY"),
                temperature=0.2,
            )
            facts = "\n".join(
                [
                    f"- [{r['urgency']}] {r['channel']} {r['name']} ({r['sku']}): stock={r['currentStock']}, "
                    f"threshold={r['threshold']}, sold30d={r['unitsSold30d']}, suggested_restock=+{r['suggestedRestockQty']}"
                    for r in recommendations
                ]
            )
            res = llm.invoke(
                [
                    SystemMessage(
                        content=(
                            "You are the GreenBasket AI Inventory Analyst assisting the Store Admin. "
                            "Summarize the low-stock findings concisely using ONLY these live database numbers. "
                            "Remind the admin to review and approve restock quantities before applying."
                        )
                    ),
                    HumanMessage(content=f"Admin request: {question}\n\nLive Low-Stock Data:\n{facts}"),
                ]
            )
            if isinstance(res.content, str) and res.content.strip():
                summary = res.content.strip()
        except Exception:
            summary = ""

    if not summary:
        if not recommendations:
            summary = "All retail and wholesale SKUs are currently above their low-stock thresholds."
        else:
            critical_count = sum(1 for r in recommendations if r["urgency"] == "CRITICAL")
            summary = (
                f"Inventory Alert: Found {len(recommendations)} low-stock SKU(s) across Retail & Wholesale "
                f"({critical_count} critical). Review the suggested restocking quantities below and click "
                "'Approve & Add' to update inventory."
            )

    return {
        "agent": "AI Inventory Agent",
        "summary": summary,
        "totalLowStockCount": len(recommendations),
        "recommendations": recommendations,
    }
