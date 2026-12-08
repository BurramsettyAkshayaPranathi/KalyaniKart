import sys
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from agents.shopping_assistant import run_shopping_assistant  # noqa: E402


SAMPLE_RETAIL = [
    {
        "id": 1,
        "categoryName": "Rice & Grains",
        "name": "Royal Sona Masoori Rice",
        "description": "Aged steamed Sona Masoori rice",
        "unitLabel": "5 kg",
        "retailPrice": 315.0,
        "offerLabel": "12% OFF",
        "stockQuantity": 48,
        "inStock": True,
        "active": True,
        "imageUrl": "/images/products/rice.svg",
    },
    {
        "id": 2,
        "categoryName": "Cooking Oils",
        "name": "PurePress Cold-Pressed Groundnut Oil",
        "description": "Wood-pressed groundnut oil",
        "unitLabel": "1 L",
        "retailPrice": 210.0,
        "offerLabel": "12% OFF",
        "stockQuantity": 36,
        "inStock": True,
        "active": True,
        "imageUrl": "/images/products/oil.svg",
    },
]

SAMPLE_WHOLESALE = [
    {
        "id": 10,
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
        "imageUrl": "/images/products/rice.svg",
    }
]


def test_retail_shopping_assistant_never_mixes_wholesale_and_requires_confirmation():
    with patch("agents.shopping_assistant.BackendClient.search_retail_products", return_value=SAMPLE_RETAIL):
        res = run_shopping_assistant("Add 2 bags of basmati or sona masoori rice", channel="RETAIL")
        assert res["channel"] == "RETAIL"
        assert len(res["suggestions"]) >= 1
        assert res["suggestions"][0]["price"] == 315.0
        assert res["requiresConfirmation"] is True
        assert res["pendingCartAction"]["productId"] == 1
        assert res["pendingCartAction"]["quantity"] == 2


def test_wholesale_shopping_assistant_respects_moq():
    with patch("agents.shopping_assistant.BackendClient.search_wholesale_products", return_value=SAMPLE_WHOLESALE):
        res = run_shopping_assistant("Find 2 bags of sona masoori rice", channel="WHOLESALE")
        assert res["channel"] == "WHOLESALE"
        assert res["suggestions"][0]["minOrderQuantity"] == 5
        assert res["suggestions"][0]["recommendedQuantity"] == 5
        assert res["suggestions"][0]["price"] == 1320.0


if __name__ == "__main__":
    test_retail_shopping_assistant_never_mixes_wholesale_and_requires_confirmation()
    test_wholesale_shopping_assistant_respects_moq()
    print("AI Shopping Assistant tests passed!")
