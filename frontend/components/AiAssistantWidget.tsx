"use client";

import React, { useState } from "react";
import {
  Bot,
  X,
  Send,
  ShoppingBag,
  Headphones,
  Sparkles,
  CheckCircle2,
  Loader2,
  MessageSquare,
} from "lucide-react";
import { aiApi, cartApi, formatCurrency } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { AiChatResponse, AiProductSuggestion, ChannelType } from "@/types";

type AgentTab = "SHOPPING" | "SUPPORT" | "RECOMMENDATIONS";

interface ChatMessage {
  id: string;
  sender: "user" | "assistant";
  text: string;
  suggestions?: AiProductSuggestion[];
  pendingCartAction?: AiChatResponse["pendingCartAction"];
  confirmedAdded?: boolean;
}

export default function AiAssistantWidget() {
  const { user, isApprovedWholesale, refreshCartCounts } = useAuth();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<AgentTab>("SHOPPING");
  const [channel, setChannel] = useState<ChannelType>("RETAIL");
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      sender: "assistant",
      text: "Hello! I am your GreenBasket AI Assistant. Ask me to find retail groceries or wholesale bulk packs, answer order/delivery questions, or suggest deals!",
    },
  ]);

  const handleSend = async (customPrompt?: string) => {
    const prompt = (customPrompt ?? input).trim();
    if (!prompt || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: "user",
      text: prompt,
    };
    setMessages((prev) => [...prev, userMsg]);
    if (!customPrompt) setInput("");
    setLoading(true);

    try {
      if (tab === "SHOPPING") {
        const res = await aiApi.shoppingAssistant({
          message: prompt,
          channel,
        });
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            sender: "assistant",
            text: res.reply,
            suggestions: res.suggestions || [],
            pendingCartAction: res.pendingCartAction || null,
          },
        ]);
      } else if (tab === "SUPPORT") {
        const res = await aiApi.customerSupport(prompt);
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            sender: "assistant",
            text: res.reply,
          },
        ]);
      } else {
        const res = await aiApi.recommendations({
          channel,
          query: prompt,
        });
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            sender: "assistant",
            text: res.summary,
            suggestions: res.recommendations || [],
          },
        ]);
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          sender: "assistant",
          text:
            err instanceof Error
              ? `AI service notice: ${err.message}. Please ensure the Python AI service is running on port 8001.`
              : "Unable to reach AI assistant right now.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmAddToCart = async (
    msgId: string,
    itemChannel: ChannelType,
    productId: number,
    quantity: number
  ) => {
    if (!user) {
      setMessages((prev) => [
        ...prev,
        {
          id: `auth-${Date.now()}`,
          sender: "assistant",
          text: "Please log in first before adding items to your cart.",
        },
      ]);
      return;
    }
    try {
      await cartApi.addToCart(itemChannel, productId, quantity);
      await refreshCartCounts();
      setMessages((prev) =>
        prev.map((m) => (m.id === msgId ? { ...m, confirmedAdded: true } : m))
      );
      setMessages((prev) => [
        ...prev,
        {
          id: `added-${Date.now()}`,
          sender: "assistant",
          text: `Confirmed and added ${quantity} unit(s) to your ${itemChannel.toLowerCase()} cart!`,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: "assistant",
          text: err instanceof Error ? err.message : "Could not add item to cart.",
        },
      ]);
    }
  };

  return (
    <>
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-24 right-5 z-50 flex items-center gap-2 rounded-full bg-emerald-700 px-5 py-3.5 text-sm font-semibold text-white shadow-xl transition hover:bg-emerald-800 sm:bottom-20"
        >
          <Bot className="h-5 w-5" />
          <span>AI Store Assistant</span>
        </button>
      )}

      {open && (
        <div className="fixed bottom-5 right-5 z-50 flex h-[560px] w-[380px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-emerald-200 bg-white shadow-2xl">
          {/* Header */}
          <div className="bg-emerald-800 px-4 py-3 text-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bot className="h-5 w-5 text-emerald-200" />
                <div>
                  <h3 className="text-sm font-bold">GreenBasket AI Agents</h3>
                  <p className="text-[11px] text-emerald-200">
                    Powered by LangChain &amp; Gemini + Live DB
                  </p>
                </div>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="rounded-lg p-1 text-emerald-100 hover:bg-emerald-700"
                aria-label="Close AI Assistant"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Agent Mode Tabs */}
            <div className="mt-3 grid grid-cols-3 gap-1 rounded-xl bg-emerald-900/60 p-1 text-[11px] font-semibold">
              <button
                onClick={() => setTab("SHOPPING")}
                className={`flex items-center justify-center gap-1 rounded-lg py-1.5 transition ${
                  tab === "SHOPPING" ? "bg-white text-emerald-900" : "text-emerald-100"
                }`}
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                Shop AI
              </button>
              <button
                onClick={() => setTab("SUPPORT")}
                className={`flex items-center justify-center gap-1 rounded-lg py-1.5 transition ${
                  tab === "SUPPORT" ? "bg-white text-emerald-900" : "text-emerald-100"
                }`}
              >
                <Headphones className="h-3.5 w-3.5" />
                Support
              </button>
              <button
                onClick={() => setTab("RECOMMENDATIONS")}
                className={`flex items-center justify-center gap-1 rounded-lg py-1.5 transition ${
                  tab === "RECOMMENDATIONS" ? "bg-white text-emerald-900" : "text-emerald-100"
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                Deals AI
              </button>
            </div>

            {tab !== "SUPPORT" && (
              <div className="mt-2 flex items-center justify-between text-xs">
                <span className="text-emerald-200">Catalogue Scope:</span>
                <div className="flex gap-1">
                  <button
                    onClick={() => setChannel("RETAIL")}
                    className={`rounded-md px-2.5 py-0.5 font-semibold ${
                      channel === "RETAIL"
                        ? "bg-emerald-500 text-white"
                        : "bg-emerald-900/50 text-emerald-200"
                    }`}
                  >
                    Retail
                  </button>
                  <button
                    onClick={() => setChannel("WHOLESALE")}
                    className={`rounded-md px-2.5 py-0.5 font-semibold ${
                      channel === "WHOLESALE"
                        ? "bg-emerald-500 text-white"
                        : "bg-emerald-900/50 text-emerald-200"
                    }`}
                  >
                    Wholesale
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50 p-3">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${
                  m.sender === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line ${
                    m.sender === "user"
                      ? "bg-emerald-700 text-white"
                      : "border border-emerald-100 bg-white text-slate-800 shadow-xs"
                  }`}
                >
                  {m.text}
                </div>

                {/* Product Suggestions */}
                {m.suggestions && m.suggestions.length > 0 && (
                  <div className="mt-2 w-full space-y-2">
                    {m.suggestions.map((s) => {
                      const canAddWholesale =
                        s.channel === "RETAIL" || isApprovedWholesale;
                      const qty =
                        s.recommendedQuantity ||
                        (s.channel === "WHOLESALE" ? s.minOrderQuantity || 5 : 1);
                      return (
                        <div
                          key={`${s.channel}-${s.productId}`}
                          className="rounded-xl border border-emerald-100 bg-white p-2.5 shadow-xs"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <span className="inline-block rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                                {s.channel}
                              </span>
                              <p className="mt-0.5 text-xs font-bold text-slate-900">
                                {s.name}
                              </p>
                              <p className="text-[11px] text-slate-500">
                                {s.unitLabel} • Stock: {s.stockQuantity}
                                {s.minOrderQuantity && s.channel === "WHOLESALE"
                                  ? ` • MOQ: ${s.minOrderQuantity}`
                                  : ""}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-xs font-bold text-emerald-800">
                                {s.price !== null && s.price !== undefined
                                  ? formatCurrency(s.price)
                                  : "Approval Req."}
                              </p>
                            </div>
                          </div>
                          {s.reason && (
                            <p className="mt-1 text-[11px] text-slate-600">{s.reason}</p>
                          )}
                          {canAddWholesale && s.stockQuantity > 0 && (
                            <button
                              onClick={() =>
                                handleConfirmAddToCart(
                                  m.id,
                                  s.channel,
                                  s.productId,
                                  qty
                                )
                              }
                              className="mt-2 w-full rounded-lg bg-emerald-700 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-emerald-800"
                            >
                              Confirm &amp; Add {qty} to {s.channel === "RETAIL" ? "Retail" : "Wholesale"} Cart
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {m.pendingCartAction && !m.confirmedAdded && (
                  <button
                    onClick={() =>
                      handleConfirmAddToCart(
                        m.id,
                        m.pendingCartAction!.channel,
                        m.pendingCartAction!.productId,
                        m.pendingCartAction!.quantity
                      )
                    }
                    className="mt-2 flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3 py-2 text-xs font-semibold text-white shadow hover:bg-emerald-800"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Confirm Add {m.pendingCartAction.quantity}x{" "}
                    {m.pendingCartAction.productName}
                  </button>
                )}
              </div>
            ))}
            {loading && (
              <div className="flex items-center gap-2 text-xs text-emerald-700">
                <Loader2 className="h-4 w-4 animate-spin" />
                Checking live inventory &amp; prices...
              </div>
            )}
          </div>

          {/* Quick Prompts */}
          <div className="flex gap-1.5 overflow-x-auto border-t border-slate-100 bg-white px-3 py-1.5">
            {tab === "SHOPPING" && (
              <>
                <button
                  onClick={() =>
                    handleSend(
                      channel === "RETAIL"
                        ? "Find basmati rice and cooking oil"
                        : "Show bulk rice bags and oil tins"
                    )
                  }
                  className="shrink-0 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-medium text-emerald-800"
                >
                  {channel === "RETAIL" ? "Rice & Oil" : "Bulk Rice & Oil"}
                </button>
                <button
                  onClick={() =>
                    handleSend(
                      channel === "RETAIL"
                        ? "Recommend tea, coffee and biscuits under ₹250"
                        : "Show snacks cases with bulk discount"
                    )
                  }
                  className="shrink-0 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-medium text-emerald-800"
                >
                  {channel === "RETAIL" ? "Tea & Snacks" : "Bulk Discounts"}
                </button>
              </>
            )}
            {tab === "SUPPORT" && (
              <>
                <button
                  onClick={() => handleSend("What are your retail and wholesale delivery hours?")}
                  className="shrink-0 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-medium text-emerald-800"
                >
                  Delivery &amp; Hours
                </button>
                <button
                  onClick={() => handleSend("What is the status of my recent orders?")}
                  className="shrink-0 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-medium text-emerald-800"
                >
                  My Order Status
                </button>
              </>
            )}
            {tab === "RECOMMENDATIONS" && (
              <button
                onClick={() =>
                  handleSend(
                    channel === "RETAIL"
                      ? "Top frequently purchased retail essentials"
                      : "Best wholesale bulk deals right now"
                  )
                }
                className="shrink-0 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-medium text-emerald-800"
              >
                Top Picks &amp; Deals
              </button>
            )}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2 border-t border-slate-200 bg-white p-2.5"
          >
            <MessageSquare className="h-4 w-4 shrink-0 text-emerald-600" />
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                tab === "SHOPPING"
                  ? `Ask for ${channel.toLowerCase()} groceries...`
                  : tab === "SUPPORT"
                  ? "Ask about orders, delivery, payments..."
                  : "Ask for related products or deals..."
              }
              className="flex-1 text-xs text-slate-800 outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="rounded-xl bg-emerald-700 p-2 text-white transition hover:bg-emerald-800 disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
