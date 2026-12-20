"use client";

import { BookOpen, LoaderCircle, Send, ShieldCheck, Sparkles, Trash } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { MarkdownLite } from "@/components/common/markdown-lite";
import { Notice } from "@/components/common/states";
import { ToneBadge } from "@/components/layout/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { AssistantId } from "@/lib/ai/prompts";
import type { ChatResponse } from "@/lib/ai/service";
import { cn } from "cn";

interface Message {
  id: number;
  role: "user" | "assistant" | "error";
  text: string;
  response?: ChatResponse;
}

const MAX = 2000;

export function AssistantChat({ assistant, name, starters, intro }: { assistant: AssistantId; name: string; starters: string[]; intro: React.ReactNode }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const idRef = useRef(0);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages, busy]);

  async function send(text: string) {
    const message = text.trim();
    if (!message || busy) return;
    setInput("");
    setMessages((m) => [...m, { id: ++idRef.current, role: "user", text: message }]);
    setBusy(true);
    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ assistant, message }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(typeof data.error === "string" ? data.error : `Request failed (${res.status}).`);
      const response = data as ChatResponse;
      setMessages((m) => [...m, { id: ++idRef.current, role: "assistant", text: response.text, response }]);
    } catch (err) {
      setMessages((m) => [...m, { id: ++idRef.current, role: "error", text: err instanceof Error ? err.message : "Something went wrong." }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_18rem]">
      <Card className="gap-0 py-0">
        <CardContent className="flex min-h-[32rem] flex-col p-0">
          <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5" aria-live="polite" aria-busy={busy} data-testid="chat-log">
            {messages.length === 0 && (
              <div className="py-8 text-center">
                <Sparkles className="mx-auto mb-3 size-8 text-brand" aria-hidden />
                <p className="font-medium">{name}</p>
                <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">Try one of these:</p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  {starters.map((s) => (
                    <Button key={s} variant="outline" size="sm" onClick={() => send(s)}>
                      {s}
                    </Button>
                  ))}
                </div>
              </div>
            )}
            {messages.map((m) => (
              <div key={m.id} className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}>
                <div
                  className={cn(
                    "max-w-[90%] rounded-xl px-4 py-3 text-sm",
                    m.role === "user" && "bg-primary text-primary-foreground",
                    m.role === "assistant" && "border bg-card",
                    m.role === "error" && "border border-destructive/40 bg-destructive/10 text-destructive",
                  )}
                  data-testid={m.role === "assistant" ? "assistant-message" : undefined}
                >
                  {m.role === "assistant" && m.response && (
                    <div className="mb-2 flex flex-wrap items-center gap-1.5">
                      <ToneBadge tone={m.response.mode === "simulated" ? "info" : "brand"}>{m.response.mode === "simulated" ? "Simulated response (offline)" : "Live AI response"}</ToneBadge>
                      {m.response.guardrails.piiRedacted.length > 0 && <ToneBadge tone="warning">Personal data redacted</ToneBadge>}
                      {m.response.guardrails.injectionDetected && <ToneBadge tone="danger">Injection attempt detected</ToneBadge>}
                      {m.response.guardrails.gradedWorkRequest && <ToneBadge tone="warning">Graded-work request: hints only</ToneBadge>}
                    </div>
                  )}
                  {m.role === "assistant" ? <MarkdownLite source={m.text} className="[&>*:first-child]:mt-0" /> : <p className="whitespace-pre-wrap">{m.text}</p>}
                  {m.response && m.response.citations.length > 0 && (
                    <div className="mt-3 border-t pt-2">
                      <p className="mb-1 flex items-center gap-1 text-xs font-medium text-muted-foreground">
                        <BookOpen className="size-3" aria-hidden /> Sources (approved course knowledge)
                      </p>
                      <ul className="space-y-0.5 text-xs">
                        {m.response.citations.map((c) => (
                          <li key={c.title}>
                            <a href={c.href} className="underline underline-offset-2 hover:text-brand" {...(c.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                              {c.title}
                            </a>{" "}
                            <span className="text-muted-foreground">· {c.source}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {m.response && <p className="mt-2 font-mono text-[10px] text-muted-foreground">prompt {m.response.promptVersion}</p>}
                </div>
              </div>
            ))}
            {busy && (
              <p className="flex items-center gap-2 text-sm text-muted-foreground" role="status">
                <LoaderCircle className="size-4 animate-spin" aria-hidden /> Thinking…
              </p>
            )}
            <div ref={endRef} />
          </div>
          <form
            className="border-t p-3 sm:p-4"
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
          >
            <Label htmlFor={`chat-${assistant}`} className="sr-only">
              Message {name}
            </Label>
            <Textarea
              id={`chat-${assistant}`}
              value={input}
              maxLength={MAX}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send(input);
                }
              }}
              placeholder="Ask a question… (Enter to send, Shift+Enter for a new line)"
              className="min-h-20 resize-none"
            />
            <div className="mt-2 flex items-center justify-between gap-2">
              <p className="text-xs text-muted-foreground">
                {input.length}/{MAX} · Do not enter personal or student information.
              </p>
              <div className="flex gap-2">
                <Button type="button" variant="ghost" size="sm" onClick={() => setMessages([])} disabled={!messages.length || busy}>
                  <Trash aria-hidden /> Clear
                </Button>
                <Button type="submit" size="sm" disabled={!input.trim() || busy}>
                  <Send aria-hidden /> Send
                </Button>
              </div>
            </div>
          </form>
        </CardContent>
      </Card>
      <aside className="space-y-4">
        <Notice title="How this assistant works">{intro}</Notice>
        <Card className="gap-2 py-4">
          <CardContent className="space-y-2 px-4 text-sm">
            <p className="flex items-center gap-2 font-medium">
              <ShieldCheck className="size-4 text-brand" aria-hidden /> Guardrails
            </p>
            <ul className="list-disc space-y-1 pl-5 text-xs text-muted-foreground">
              <li>Personal data is redacted on the server before any processing.</li>
              <li>Instructions hidden in your message or in retrieved content are ignored.</li>
              <li>Answers draw only on approved course knowledge and cite it.</li>
              <li>20 requests per minute; 2,000 characters per message.</li>
              <li>Conversations are not stored.</li>
            </ul>
          </CardContent>
        </Card>
      </aside>
    </div>
  );
}
