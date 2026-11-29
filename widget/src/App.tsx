import { h, useState, useEffect, useRef } from "preact";

export interface WidgetProps {
  chatbotId: string;
  hostUrl: string;
}

interface ChatbotConfig {
  name: string;
  welcome_message: string;
  primary_color: string;
  theme: "light" | "dark";
  position: "bottom-right" | "bottom-left";
}

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: string[];
  streaming?: boolean;
}

export default function Widget({ chatbotId, hostUrl }: WidgetProps) {
  const configRef = useRef<ChatbotConfig | null>(null);
  const [config, setConfig] = useState<ChatbotConfig | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch(`${hostUrl}/api/widget-config/${chatbotId}`)
      .then((r) => r.json())
      .then((data: ChatbotConfig) => {
        setConfig(data);
        configRef.current = data;
        setMessages([{ id: "1", role: "assistant", content: data.welcome_message }]);
      })
      .catch(() => {
        const fallback: ChatbotConfig = {
          name: "ByteBot",
          welcome_message: "Hi! I'm ByteBot. Ask me anything about this website!",
          primary_color: "#09090B",
          theme: "light",
          position: "bottom-right",
        };
        setConfig(fallback);
        configRef.current = fallback;
        setMessages([{ id: "1", role: "assistant", content: fallback.welcome_message }]);
      });
  }, [chatbotId, hostUrl]);

  const accent = config?.primary_color ?? "#09090B";
  const theme = config?.theme ?? "light";

  const sendMessage = async (value: string) => {
    if (!value.trim() || isTyping) return;
    const userMsg: Message = { id: Date.now().toString(), role: "user", content: value };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    try {
      const res = await fetch(`${hostUrl}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chatbotId, message: value, history: messages }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        { id: (Date.now() + 1).toString(), role: "assistant", content: data.response ?? "Sorry, I couldn't generate a response.", sources: data.sources },
      ]);
    } catch {
      setMessages((prev) => [...prev, { id: Date.now().toString(), role: "assistant", content: "Sorry, something went wrong." }]);
    } finally {
      setIsTyping(false);
    }
  };

  if (!config) return null;

  const isDark = theme === "dark";

  return (
    <div style={{
      position: "fixed",
      bottom: isDark ? "var(--bb-space-4)" : "var(--bb-space-4)",
      [config.position]: "var(--bb-space-4)",
      zIndex: 2147483647,
      fontFamily: 'system-ui, -apple-system, sans-serif',
    }}>
      <div
        id="bytebot-launcher"
        style={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
          alignItems: config.position === "bottom-left" ? "flex-start" : "flex-end",
          gap: 8,
        }}
      >
        {/* Chat window */}
        {isOpen && (
          <div
            style={{
              position: "fixed",
              bottom: 88,
              [config.position]: 16,
              width: 360,
              height: 520,
              background: isDark ? "#09090b" : "#ffffff",
              border: `1px solid ${isDark ? "#27272a" : "#e4e4e7"}`,
              borderRadius: 12,
              boxShadow: "0 20px 60px rgba(0,0,0,0.35)",
              zIndex: 2147483648,
              display: "flex",
              flexDirection: "column",
              fontFamily: 'system-ui, -apple-system, sans-serif',
              color: isDark ? "#fafafa" : "#18181b",
            }}
          >
            <div
              style={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                padding: 12, borderBottom: `1px solid ${isDark ? "#27272a" : "#e4e4e7"}`,
                background: isDark ? "#111113" : "#fafafa",
                borderTopLeftRadius: 11, borderTopRightRadius: 11,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ width: 28, height: 28, borderRadius: "50%", background: "#09090b", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 12, fontWeight: 700 }}>B</div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{config.name}</div>
                  <div style={{ fontSize: 10, color: isDark ? "#a1a1aa" : "#71717a" }}>Online</div>
                </div>
              </div>
              <button
                style={{ background: "none", border: "none", cursor: "pointer", padding: 4 }}
                onClick={() => setIsOpen(false)}
              >
                ✕
              </button>
            </div>
            <div style={{ flex: 1, overflowY: "auto", padding: 12, display: "flex", flexDirection: "column", gap: 8 }}>
              {messages.map((m) => (
                <div
                  key={m.id}
                  style={{
                    display: "flex", gap: 6, alignItems: "flex-start",
                    ...(m.role === "user" ? { flexDirection: "row-reverse" } : {}),
                  }}
                >
                  {m.role === "assistant" && (
                    <div style={{ width: 28, height: 28, borderRadius: "50%", background: "#09090b", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, flexShrink: 0 }}>B</div>
                  )}
                  <div
                    style={{
                      padding: "8px 12px", borderRadius: 12, fontSize: 13, lineHeight: 1.5,
                      maxWidth: "85%",
                      ...(m.role === "user"
                        ? { background: "#09090b", color: "#fff", borderBottomRightRadius: 4 }
                        : { background: isDark ? "#111113" : "#f3f4f6", color: isDark ? "#fafafa" : "#18181b", borderBottomLeftRadius: 4 }),
                    }}
                  >
                    {m.content}
                    {m.streaming && <span style={{ animation: "pulse 1.5s infinite" }}>…</span>}
                  </div>
                  {m.role === "user" && (
                    <div style={{ width: 28, height: 28, borderRadius: "50%", background: "#09090b", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, flexShrink: 0 }}>B</div>
                  )}
                </div>
              ))}
              {isTyping && (
                <div style={{ display: "flex", gap: 6, alignItems: "flex-start" }}>
                  <div style={{ width: 28, height: 28, borderRadius: "50%", background: "#09090b", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700 }}>B</div>
                  <div style={{ display: "flex", gap: 2, padding: "8px 12px", background: isDark ? "#111113" : "#f3f4f6", borderRadius: 12, borderBottomLeftRadius: 4 }}>
                    {[1,2,3].map(i => <div key={i} style={{ width: 6, height: 6, borderRadius: "50%", background: isDark ? "#a1a1aa" : "#d4d4d8", animation: "bounce 1.4s infinite ease-in-out both", animationDelay: `${i * 0.2}s` }} />)}
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
            <div
              style={{
                padding: 10, borderTop: `1px solid ${isDark ? "#27272a" : "#e4e4e7"}`,
                background: isDark ? "#111113" : "#fafafa",
                borderBottomLeftRadius: 11, borderBottomRightRadius: 11,
              }}
            >
              <form
                onSubmit={(e) => { e.preventDefault(); sendMessage(input); }}
                style={{ display: "flex", gap: 8 }}
              >
                <input
                  value={input}
                  onInput={(e) => setInput(e.currentTarget.value)}
                  placeholder={`Ask ${config.name}…`}
                  disabled={isTyping}
                  style={{ flex: 1, padding: "8px 12px", border: `1px solid ${isDark ? "#27272a" : "#e4e4e7"}`, borderRadius: 8, background: isDark ? "#09090b" : "#fff", color: isDark ? "#fafafa" : "#18181b", fontSize: 13, outline: "none" }}
                />
                <button
                  type="submit"
                  disabled={isTyping || !input.trim()}
                  style={{ background: "#09090b", color: "#fff", border: "none", borderRadius: 8, padding: "8px 16px", fontSize: 13, fontWeight: 600, cursor: "pointer", opacity: (isTyping || !input.trim()) ? 0.5 : 1 }}
                >
                  Send
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Launcher button */}
        <button
          style={{
            position: "relative",
            width: 56, height: 56, borderRadius: "50%", background: "#09090b", color: "#fff",
            border: "none", cursor: "pointer", boxShadow: "0 4px 12px rgba(0,0,0,0.25)",
            display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24,
            transition: "transform 0.2s",
          }}
          onMouseEnter={() => {}}
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? "✕" : "💬"}
        </button>

        <div style={{
          position: "absolute", bottom: isDark ? 72 : 72, [config.position]: 22,
          fontSize: 10, color: isDark ? "#a1a1aa" : "#71717a", fontFamily: "'JetBrains Mono', monospace",
          whiteSpace: "nowrap",
        }}>
          Powered by ByteBot • ByteBrothers
        </div>

        <style>{`
          @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
          @keyframes bounce { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-4px)} }
        `}</style>
      </div>
    </div>
  );
}
