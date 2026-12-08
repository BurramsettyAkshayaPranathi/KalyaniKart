import sys
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from agents.shopping_assistant import run_shopping_assistant  # noqa: E402
from agents.customer_support import run_customer_support_agent  # noqa: E402
from agents.inventory_agent import run_inventory_agent  # noqa: E402
from agents.recommendation_agent import run_recommendation_agent  # noqa: E402


SAMPLE_RETAIL = [
    {
        "id": 1,
        "categoryId": 1,
        "categoryName": "Rice & Grains",
        "name": "Royal Sona Masoori Rice",
        "description": "Aged steamed rice",
        "unitLabel": "5 kg",
        "retailPrice": 315.0,
        "offerLabel": "12% OFF",
        "stockQuantity": 48,
        "inStock": True,
        "active": True,
    },
    {
        "id": 2,
        "categoryId": 3,
        "categoryName": "Cooking Oils",
        "name": "PurePress Cold-Pressed Groundnut Oil",
        "description": "Wood-pressed groundnut oil",
        "unitLabel": "1 L",
        "retailPrice": 210.0,
        "offerLabel": "12% OFF",
        "stockQuantity": 36,
        "inStock": True,
        "active": True,
    },
]

SAMPLE_WHOLESALE = [
    {
        "id": 10,
        "categoryId": 10,
        "categoryName": "Bulk Rice & Grain Bags",
        "name": "Sona Masoori Commercial Rice Bag",
        "description": "25 kg commercial sack",
        "bulkUnit": "25 kg Bag",
        "wholesalePrice": 1320.0,
        "minOrderQuantity": 5,
        "bulkDiscountThreshold": 20,
        "bulkDiscountPercent": 4.5,
        "stockQuantity": 85,
        "inStock": True,
        "active": True,
    }
]


def test_all_four_agents():
    # 1. Shopping Assistant
    with patch("agents.shopping_assistant.BackendClient.search_retail_products", return_value=SAMPLE_RETAIL):
        shop_res = run_shopping_assistant("Add 2 bags of rice", channel="RETAIL")
        assert shop_res["agent"] == "AI Shopping Assistant"
        assert shop_res["requiresConfirmation"] is True

    # 2. Customer Support Agent
    store_info = {
        "storeName": "GreenBasket Provisions & Wholesale Agency",
        "address": "42 Market Yard Main Road",
        "retailHours": "7:00 AM - 9:30 PM",
        "wholesaleHours": "6:00 AM - 7:00 PM",
        "deliveryInfo": {"retail": "Same-day", "wholesale": "Next morning"},
        "paymentMethods": ["UPI", "Cash on Delivery (COD)"],
        "phone": "+91 98765 43210",
        "email": "support@greenbasketprovisions.com",
    }
    with (
        patch("agents.customer_support.BackendClient.get_store_info", return_value=store_info),
        patch("agents.customer_support.BackendClient.search_retail_products", return_value=SAMPLE_RETAIL),
    ):
        sup_res = run_customer_support_agent("What are your delivery hours?")
        assert sup_res["agent"] == "AI Customer Support Agent"
        assert "7:00 AM" in sup_res["reply"]

    # 3. Inventory Agent
    inv_payload = {
        "lowStockItems": [
            {
                "channel": "RETAIL",
                "productId": 6,
                "sku": "RTL-OIL-002",
                "name": "SunDrop Refined Sunflower Oil",
                "unitLabel": "1 L",
                "stockQuantity": 4,
                "lowStockThreshold": 15,
                "unitsSoldLast30Days": 40,
            }
        ]
    }
    with patch("agents.inventory_agent.BackendClient.get_inventory_analysis", return_value=inv_payload):
        inv_res = run_inventory_agent()
        assert inv_res["agent"] == "AI Inventory Agent"
        assert inv_res["totalLowStockCount"] == 1
        assert inv_res["recommendations"][0]["urgency"] == "CRITICAL"
        assert inv_res["recommendations"][0]["suggestedRestockQty"] >= 40

    # 4. Recommendation Agent
    with (
        patch("agents.recommendation_agent.BackendClient.search_retail_products", return_value=SAMPLE_RETAIL),
        patch(
            "agents.recommendation_agent.BackendClient.get_co_purchase_signals",
            return_value={"productPopularity": {"1": 10, "2": 8}, "coPurchasePairs": {"1:2": 5}},
        ),
    ):
        rec_retail = run_recommendation_agent(channel="RETAIL", product_id=1)
        assert rec_retail["channel"] == "RETAIL"
        assert rec_retail["recommendations"][0]["productId"] == 2

    with (
        patch("agents.recommendation_agent.BackendClient.search_wholesale_products", return_value=SAMPLE_WHOLESALE),
        patch(
            "agents.recommendation_agent.BackendClient.get_co_purchase_signals",
            return_value={"productPopularity": {"10": 12}, "coPurchasePairs": {}},
        ),
    ):
        rec_wh = run_recommendation_agent(channel="WHOLESALE")
        assert rec_wh["channel"] == "WHOLESALE"
        assert rec_wh["recommendations"][0]["recommendedQuantity"] == 20


if __name__ == "__main__":
    test_all_four_agents()
    print("All 4 AI agent tests passed!")
