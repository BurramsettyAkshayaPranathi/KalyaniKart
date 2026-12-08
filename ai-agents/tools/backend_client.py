import os
from typing import Any, Optional
import httpx

SPRING_BOOT_API_URL = os.getenv("SPRING_BOOT_API_URL", "http://localhost:8080").rstrip("/")
AI_SERVICE_KEY = os.getenv("AI_SERVICE_KEY", "")


class BackendClient:
    """REST API client connecting Python LangChain agents to the Spring Boot backend."""

    def __init__(self, base_url: str = SPRING_BOOT_API_URL, timeout: float = 10.0):
        self.base_url = base_url
        self.timeout = timeout

    def _headers(self, auth_token: Optional[str] = None, internal: bool = False) -> dict[str, str]:
        headers: dict[str, str] = {"Accept": "application/json"}
        if auth_token:
            headers["Authorization"] = f"Bearer {auth_token}"
        if internal:
            headers["X-AI-Service-Key"] = AI_SERVICE_KEY
        return headers

    def search_retail_products(self, query: Optional[str] = None) -> list[dict[str, Any]]:
        params = {"search": query} if query else {}
        with httpx.Client(timeout=self.timeout) as client:
            res = client.get(f"{self.base_url}/api/retail/products", params=params)
            res.raise_for_status()
            return res.json()

    def search_wholesale_products(
        self, query: Optional[str] = None, auth_token: Optional[str] = None
    ) -> list[dict[str, Any]]:
        params = {"search": query} if query else {}
        with httpx.Client(timeout=self.timeout) as client:
            res = client.get(
                f"{self.base_url}/api/wholesale/products",
                params=params,
                headers=self._headers(auth_token=auth_token),
            )
            res.raise_for_status()
            return res.json()

    def get_my_orders(self, auth_token: str) -> list[dict[str, Any]]:
        with httpx.Client(timeout=self.timeout) as client:
            res = client.get(
                f"{self.base_url}/api/orders",
                headers=self._headers(auth_token=auth_token),
            )
            res.raise_for_status()
            return res.json()

    def get_current_user(self, auth_token: str) -> Optional[dict[str, Any]]:
        try:
            with httpx.Client(timeout=self.timeout) as client:
                res = client.get(
                    f"{self.base_url}/api/auth/me",
                    headers=self._headers(auth_token=auth_token),
                )
                if res.status_code == 200:
                    return res.json()
        except Exception:
            return None
        return None

    def get_store_info(self) -> dict[str, Any]:
        with httpx.Client(timeout=self.timeout) as client:
            res = client.get(f"{self.base_url}/api/public/store-info")
            res.raise_for_status()
            return res.json()

    def get_inventory_analysis(self, auth_token: Optional[str] = None) -> dict[str, Any]:
        # Verify caller is ADMIN when auth_token is supplied, then read inventory bridge
        if auth_token:
            user = self.get_current_user(auth_token)
            if not user or user.get("role") != "ADMIN":
                raise PermissionError("Admin authorization required for inventory analysis.")
        with httpx.Client(timeout=self.timeout) as client:
            res = client.get(
                f"{self.base_url}/api/ai-bridge/inventory/analysis",
                headers=self._headers(internal=True),
            )
            res.raise_for_status()
            return res.json()

    def get_co_purchase_signals(self, channel: str = "RETAIL") -> dict[str, Any]:
        with httpx.Client(timeout=self.timeout) as client:
            res = client.get(
                f"{self.base_url}/api/ai-bridge/recommendations/co-purchase",
                params={"channel": channel},
                headers=self._headers(internal=True),
            )
            res.raise_for_status()
            return res.json()
