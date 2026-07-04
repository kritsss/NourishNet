import { Button } from "@ai-starter/ui/components/button";
import { useAgentChat } from "@cloudflare/ai-chat/react";
import { useAgent } from "agents/react";
import { Bot, Mic, MicOff, Send, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";

// Check browser support for Web Speech API
const hasSpeechSupport =
  typeof window !== "undefined" &&
  ("SpeechRecognition" in window || "webkitSpeechRecognition" in window);

interface AiAgentChatProps {
  foodBankId: string;
}

export function AiAgentChat({ foodBankId }: AiAgentChatProps) {
  const [input, setInput] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [speechError, setSpeechError] = useState(false);

  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<unknown>(null);

  // Connect to the InventoryAgent Durable Object scoped to this food bank.
  const agent = useAgent({ agent: "InventoryAgent", name: foodBankId });
  const { messages, sendMessage, status } = useAgentChat({ agent });

  const isThinking = status === "streaming" || status === "submitted";

  // Auto-scroll to bottom on new messages or while streaming.
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isThinking]);

  const handleSend = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isThinking) {
      return;
    }
    setInput("");
    sendMessage({ text: trimmed });
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend(input);
    }
  };

  const toggleListening = () => {
    if (!hasSpeechSupport) {
      setSpeechError(true);
      return;
    }

    if (isListening) {
      // oxlint-disable-next-line typescript/no-explicit-any
      (recognitionRef.current as any)?.stop();
      setIsListening(false);
      return;
    }

    // oxlint-disable-next-line typescript/no-explicit-any
    const win = window as any;
    const SpeechRecognitionImpl = win.SpeechRecognition ?? win.webkitSpeechRecognition;
    if (!SpeechRecognitionImpl) {
      return;
    }

    // oxlint-disable-next-line typescript/no-explicit-any
    const recognition = new SpeechRecognitionImpl();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (e: {
      results: { [key: number]: Record<number, { transcript: string }> };
    }) => {
      const transcript = [...Object.values(e.results) as {
	[key: number]: {
		transcript: string;
	};
}[]]
        .map((r) => r[0].transcript)
        .join("");
      setInput(transcript);
    };

    recognition.onend = () => {
      setIsListening(false);
    };
    recognition.onerror = () => {
      setIsListening(false);
      setSpeechError(true);
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  // Extract plain text from a UIMessage's parts array.
  const getMessageText = (msg: { parts: { type: string; text?: string }[] }) =>
    msg.parts
      .filter((p) => p.type === "text")
      .map((p) => p.text ?? "")
      .join("");

  return (
    <div
      className="border-border flex flex-col overflow-hidden rounded-3xl border bg-white shadow-sm"
      style={{ height: "calc(100vh - 220px)", minHeight: "500px" }}
    >
      {/* Chat header */}
      <div
        className="border-border flex shrink-0 items-center gap-3 border-b px-6 py-4"
        style={{ backgroundColor: "#f7fbf0" }}
      >
        <div
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
          style={{ backgroundColor: "#d4e8b0" }}
        >
          <Bot className="h-5 w-5" style={{ color: "#3d6b1a" }} />
        </div>
        <div>
          <p className="font-sora text-foreground text-sm font-bold">Nutrensa AI Agent</p>
          <div className="mt-0.5 flex items-center gap-1.5">
            <span
              className="h-2 w-2 animate-pulse rounded-full"
              style={{ backgroundColor: "#8cc63f" }}
            />
            <span className="font-manrope text-muted-foreground text-xs">Online</span>
          </div>
        </div>
        <div
          className="font-manrope ml-auto flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold"
          style={{ backgroundColor: "#d4e8b0", color: "#3d6b1a" }}
        >
          <Sparkles className="h-3 w-3" />
          Powered by Cloudflare AI
        </div>
      </div>

      {/* Messages area */}
      <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
        {messages.map((msg) => {
          const text = getMessageText(msg);
          if (!text) {
            return null;
          }
          return (
            <div
              key={msg.id}
              className={`flex items-end gap-2 ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}
            >
              {/* Avatar */}
              {msg.role === "assistant" && (
                <div
                  className="mb-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
                  style={{ backgroundColor: "#d4e8b0" }}
                >
                  <Bot className="h-3.5 w-3.5" style={{ color: "#3d6b1a" }} />
                </div>
              )}

              {/* Bubble */}
              <div
                className={`font-manrope max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  msg.role === "user"
                    ? "rounded-br-sm text-white"
                    : "text-foreground border-border rounded-bl-sm border"
                }`}
                style={
                  msg.role === "user"
                    ? { backgroundColor: "#8cc63f" }
                    : { backgroundColor: "#f7fbf0" }
                }
              >
                {text}
              </div>
            </div>
          );
        })}

        {/* Typing indicator while agent is responding */}
        {isThinking && (
          <div className="flex items-end gap-2">
            <div
              className="mb-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
              style={{ backgroundColor: "#d4e8b0" }}
            >
              <Bot className="h-3.5 w-3.5" style={{ color: "#3d6b1a" }} />
            </div>
            <div
              className="border-border flex items-center gap-1 rounded-2xl rounded-bl-sm border px-4 py-3"
              style={{ backgroundColor: "#f7fbf0" }}
            >
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="h-2 w-2 animate-bounce rounded-full"
                  style={{
                    backgroundColor: "#8cc63f",
                    animationDelay: `${i * 0.15}s`,
                  }}
                />
              ))}
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input bar */}
      <div className="border-border shrink-0 border-t px-4 py-4">
        {speechError && (
          <p className="font-manrope text-muted-foreground mb-2 text-center text-xs">
            Voice input isn't supported in this browser. Try Chrome or Edge.
          </p>
        )}

        <div className="flex items-center gap-2">
          {/* Mic button */}
          {hasSpeechSupport && (
            <button
              onClick={toggleListening}
              title={isListening ? "Stop listening" : "Start voice input"}
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 transition-all ${
                isListening
                  ? "animate-pulse border-red-400 bg-red-50"
                  : "border-border hover:bg-muted hover:border-green-300"
              }`}
            >
              {isListening ? (
                <MicOff className="h-4 w-4 text-red-500" />
              ) : (
                <Mic className="text-muted-foreground h-4 w-4" />
              )}
            </button>
          )}

          {/* Text input */}
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>{  setInput(e.target.value); }}
            onKeyDown={handleKeyDown}
            placeholder={isListening ? "Listening..." : "Ask me anything about your inventory..."}
            disabled={isThinking}
            className="font-manrope border-border bg-muted/40 flex-1 rounded-xl border px-4 py-2.5 text-sm transition-colors outline-none focus:border-green-400 focus:bg-white disabled:opacity-50"
            style={isListening ? { borderColor: "#f87171", backgroundColor: "#fff5f5" } : {}}
          />

          {/* Send button */}
          <Button
            onClick={() => {
              handleSend(input);
            }}
            disabled={!input.trim() || isThinking}
            className="h-10 w-10 shrink-0 rounded-xl p-0 text-white"
            style={{ backgroundColor: input.trim() && !isThinking ? "#8cc63f" : undefined }}
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>

        <p className="font-manrope text-muted-foreground mt-3 text-center text-xs">
          Press <kbd className="border-border rounded border px-1 py-0.5 text-xs">Enter</kbd> to
          send
          {hasSpeechSupport && (
            <>
              {" "}
              · <span>🎤 tap mic to speak</span>
            </>
          )}
        </p>
      </div>
    </div>
  );
}
