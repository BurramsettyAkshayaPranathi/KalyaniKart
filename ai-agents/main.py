import os
from typing import Optional
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

load_dotenv()

from agents.shopping_assistant import run_shopping_assistant  # noqa: E402
from agents.customer_support import run_customer_support_agent  # noqa: E402
from agents.inventory_agent import run_inventory_agent  # noqa: E402
from agents.recommendation_agent import run_recommendation_agent  # noqa: E402

app = FastAPI(
    title="Kalyani Kart AI Agents Service",
    description="Python + LangChain + Gemini AI agents connected to Spring Boot REST APIs",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:8080",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ShoppingAssistantRequest(BaseModel):
    message: str
    channel: str = "RETAIL"
    auth_token: Optional[str] = None


class SupportRequest(BaseModel):
    message: str
    auth_token: Optional[str] = None


class InventoryRequest(BaseModel):
    question: str = "Analyze low-stock products and suggest restocking quantities."
    auth_token: Optional[str] = None


class RecommendationRequest(BaseModel):
    channel: str = "RETAIL"
    productId: Optional[int] = None
    query: Optional[str] = None
    auth_token: Optional[str] = None


@app.get("/health")
def health():
    return {
        "status": "ok",
        "service": "Kalyani Kart-ai-agents",
        "agents": [
            "AI Shopping Assistant",
            "AI Customer Support Agent",
            "AI Inventory Agent",
            "AI Recommendation Agent",
        ],
    }


@app.post("/api/ai/shopping-assistant")
def shopping_assistant(req: ShoppingAssistantRequest):
    try:
        return run_shopping_assistant(
            message=req.message,
            channel=req.channel,
            auth_token=req.auth_token,
        )
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


@app.post("/api/ai/support")
def customer_support(req: SupportRequest):
    try:
        return run_customer_support_agent(
            message=req.message,
            auth_token=req.auth_token,
        )
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


@app.post("/api/ai/inventory")
def inventory_analysis(req: InventoryRequest):
    try:
        return run_inventory_agent(
            question=req.question,
            auth_token=req.auth_token,
        )
    except PermissionError as exc:
        raise HTTPException(status_code=403, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


@app.post("/api/ai/recommendations")
def recommendations(req: RecommendationRequest):
    try:
        return run_recommendation_agent(
            channel=req.channel,
            product_id=req.productId,
            query=req.query,
            auth_token=req.auth_token,
        )
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc
