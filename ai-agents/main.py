import os
from typing import Optional
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel
import redis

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
        "https://kalyani-kart.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

AI_RATE_LIMIT_PATHS = {
    "/api/ai/shopping-assistant",
    "/api/ai/support",
    "/api/ai/inventory",
    "/api/ai/recommendations",
}
AI_RATE_LIMIT_MAX_REQUESTS = 10
AI_RATE_LIMIT_WINDOW_SECONDS = 60
TRUST_FORWARD_HEADERS = os.getenv("RATE_LIMIT_TRUST_FORWARD_HEADERS", "false").lower() == "true"
REDIS_URL = os.getenv("REDIS_URL")
if not REDIS_URL:
    raise RuntimeError("REDIS_URL must be configured for Redis Cloud.")

redis_client = redis.from_url(REDIS_URL, decode_responses=True)
INCREMENT_WITH_EXPIRY_SCRIPT = """
local count = redis.call('INCR', KEYS[1])
if count == 1 then
    redis.call('EXPIRE', KEYS[1], ARGV[1])
end
return {count, redis.call('TTL', KEYS[1])}
"""


def get_client_ip(request: Request) -> str:
    if TRUST_FORWARD_HEADERS:
        forwarded_for = request.headers.get("X-Forwarded-For")
        if forwarded_for:
            return forwarded_for.split(",", 1)[0].strip()
    return request.client.host if request.client else "unknown"


@app.middleware("http")
async def rate_limit_ai_requests(request: Request, call_next):
    if request.method == "POST" and request.url.path in AI_RATE_LIMIT_PATHS:
        key = f"rate-limit:ai:{get_client_ip(request)}"
        count, ttl = redis_client.eval(
            INCREMENT_WITH_EXPIRY_SCRIPT,
            1,
            key,
            AI_RATE_LIMIT_WINDOW_SECONDS,
        )
        retry_after_seconds = max(1, ttl)
        if count > AI_RATE_LIMIT_MAX_REQUESTS:
            return JSONResponse(
                status_code=429,
                content={
                    "status": 429,
                    "error": "Too Many Requests",
                    "message": "AI rate limit exceeded. Please try again later.",
                    "retryAfterSeconds": retry_after_seconds,
                },
                headers={"Retry-After": str(retry_after_seconds)},
            )
    return await call_next(request)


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
