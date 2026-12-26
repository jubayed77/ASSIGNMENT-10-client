"use client";

import { useEffect, useState } from "react";
import { Sparkles, X, Send, Bot, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type Message = { id: string; role: "user" | "assistant"; text: string };

const SUGGESTIONS = [
  "Find a used laptop under ৳30,000",
  "How do I sell an item?",
  "Show verified sellers in Dhaka",
];

const INITIAL: Message[] = [
  {
    id: "m1",
    role: "assistant",
    text: "Hi! I’m the Bechedaw Assistant. I can help you find listings, understand pricing, or guide you through buying and selling.",
  },
];

/**
 * Floating AI shopping assistant widget.
 * Wire `handleSend` to your AI/chat endpoint (e.g. /api/ai/chat) to make it live.
 */
export function AiAssistant() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>(INITIAL);

  // Allow other pages (e.g. listing details) to open the assistant with a prefilled prompt.
  useEffect(() => {
    const handler = (event: Event) => {
      const detail = (event as CustomEvent<{ message?: string }>).detail;
      if (detail?.message) setInput(detail.message);
      setOpen(true);
    };
    window.addEventListener("bechedaw:ai-prefill", handler as EventListener);
    return () => window.removeEventListener("bechedaw:ai-prefill", handler as EventListener);
  }, []);

  const handleSend = async (text: string) => {
    const value = text.trim();
    if (!value || loading) return;
    const userMsg: Message = { id: crypto.randomUUID(), role: "user", text: value };
    setMessages((m) => [...m, userMsg]);
    setInput("");
    setLoading(true);

    // TODO: Replace with real API call.
    // const res = await fetch("/api/ai/chat", { method: "POST", body: JSON.stringify({ message: value }) });
    // const data = await res.json();
    await new Promise((r) => setTimeout(r, 900));
    const reply: Message = {
      id: crypto.randomUUID(),
      role: "assistant",
      text: "Thanks! I can help with that. Connect me to the AI endpoint to get real answers based on live listings and your preferences.",
    };
    setMessages((m) => [...m, reply]);
    setLoading(false);
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open && (
        <div className="mb-4 flex h-[520px] w-[min(380px,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_20px_50px_rgba(15,23,42,0.18)]">
          <div className="flex items-center justify-between bg-[#0F766E] px-4 py-3 text-white">
            <div className="flex items-center gap-3">
              <div className="grid h-9 w-9 place-items-center rounded-xl bg-white/15">
                <Sparkles className="h-[18px] w-[18px]" />
              </div>
              <div>
                <p className="font-heading text-sm font-semibold">Bechedaw Assistant</p>
                <p className="text-xs text-teal-100/90">Here to help you buy & sell</p>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="rounded-lg p-1.5 text-white/80 hover:bg-white/10 hover:text-white"
              aria-label="Close assistant"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto bg-[#F8FAFC] p-4">
            {messages.map((m) => (
              <div key={m.id} className={cn("flex gap-2.5", m.role === "user" ? "justify-end" : "justify-start")}>
                {m.role === "assistant" && (
                  <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-teal-50 text-[#0F766E] ring-1 ring-teal-100">
                    <Bot className="h-4 w-4" />
                  </div>
                )}
                <div
                  className={cn(
                    "max-w-[80%] rounded-2xl px-3.5 py-2.5 text-sm leading-6",
                    m.role === "user"
                      ? "rounded-br-md bg-[#0F766E] text-white"
                      : "rounded-bl-md border border-slate-200 bg-white text-slate-700 shadow-sm"
                  )}
                >
                  {m.text}
                </div>
                {m.role === "user" && (
                  <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-slate-200 text-slate-600">
                    <User className="h-4 w-4" />
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="flex gap-2.5">
                <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-teal-50 text-[#0F766E] ring-1 ring-teal-100">
                  <Bot className="h-4 w-4" />
                </div>
                <div className="rounded-2xl rounded-bl-md border border-slate-200 bg-white px-4 py-3 shadow-sm">
                  <div className="flex gap-1">
                    <span className="h-2 w-2 animate-bounce rounded-full bg-slate-300 [animation-delay:0ms]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-slate-300 [animation-delay:120ms]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-slate-300 [animation-delay:240ms]" />
                  </div>
                </div>
              </div>
            )}
          </div>

          {messages.length <= 2 && (
            <div className="border-t border-slate-100 bg-white px-4 py-3">
              <p className="mb-2 text-xs font-medium text-slate-500">Suggested</p>
              <div className="flex flex-wrap gap-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => handleSend(s)}
                    className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-700 hover:border-teal-200 hover:bg-teal-50 hover:text-[#0F766E]"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          <form
            className="flex items-center gap-2 border-t border-slate-200 bg-white p-3"
            onSubmit={(e) => {
              e.preventDefault();
              handleSend(input);
            }}
          >
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about listings, prices..."
              className="h-10 rounded-xl"
              aria-label="Message"
            />
            <Button type="submit" size="icon" className="h-10 w-10 shrink-0 rounded-xl bg-[#0F766E] hover:bg-[#115E59]" disabled={loading || !input.trim()}>
              <Send className="h-4 w-4" />
              <span className="sr-only">Send</span>
            </Button>
          </form>
        </div>
      )}

      <button
        onClick={() => setOpen((v) => !v)}
        className="ml-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#0F766E] text-white shadow-lg shadow-teal-900/20 transition hover:-translate-y-0.5 hover:bg-[#115E59] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] focus-visible:ring-offset-2"
        aria-label={open ? "Close assistant" : "Open AI assistant"}
        aria-expanded={open}
      >
        {open ? <X className="h-6 w-6" /> : <Sparkles className="h-6 w-6" />}
      </button>
    </div>
  );
}
