import { useState, useRef } from "react";

const TONES = [
  { id: "professional", label: "Professional", icon: "◈", desc: "Polished & authoritative" },
  { id: "empathetic", label: "Empathetic", icon: "♡", desc: "Warm & understanding" },
  { id: "friendly", label: "Friendly", icon: "☀", desc: "Casual & approachable" },
  { id: "apologetic", label: "Apologetic", icon: "◇", desc: "Sincere & remorseful" },
  { id: "firm", label: "Firm", icon: "▲", desc: "Direct & assertive" },
  { id: "enthusiastic", label: "Enthusiastic", icon: "★", desc: "Energetic & upbeat" },
];

const LENGTHS = [
  { id: "short", label: "Short", desc: "1–2 sentences" },
  { id: "medium", label: "Medium", desc: "3–4 sentences" },
  { id: "long", label: "Long", desc: "Full paragraph" },
];

// ─── Blue palette ────────────────────────────────────────────
const C = {
  bg:          "#060e1c",          // deep navy page background
  bgGlow:      "rgba(56,120,255,0.10)", // blue radial glow
  surface:     "rgba(255,255,255,0.045)", // card / input surface
  surfaceHov:  "rgba(255,255,255,0.08)",
  border:      "rgba(100,160,255,0.14)", // cool blue border
  borderFocus: "rgba(100,160,255,0.55)",
  borderActive:"rgba(255,195,80,0.45)",  // gold border when streaming
  accent:      "#f5c842",          // bright gold — pops on blue
  accentDim:   "rgba(245,200,66,0.18)",
  accentText:  "#fad858",          // slightly lighter gold for text
  headingPri:  "#eaf2ff",          // near-white with blue tint
  headingItal: "#f5c842",          // gold italic headline
  bodyText:    "#e8f4ff",          // high-contrast body copy — brilliant blue-white
  labelText:   "#90bfee",          // section labels — much brighter
  mutedText:   "#6fa8e0",          // descriptors / meta — vivid mid-blue
  dimText:     "#3d6a99",          // placeholder / inactive
  scrollbar:   "#142440",
  starOn:      "#f5c842",
  starOff:     "#142440",
  errorBg:     "rgba(248,113,113,0.10)",
  errorBorder: "rgba(248,113,113,0.30)",
  errorText:   "#ff8080",
  doneBadge:   "#4ade80",
  copyDone:    "#4ade80",
  cursorClr:   "#f5c842",
};

function detectSentiment(text) {
  const lower = text.toLowerCase();
  const neg = ["bad","terrible","awful","horrible","worst","disappointed","poor","broken","rude","angry","upset","useless","hate","refund","scam","waste","pathetic","failure"];
  const pos = ["great","excellent","amazing","love","best","fantastic","perfect","wonderful","brilliant","awesome","outstanding","superb","helpful","recommend","happy","satisfied","impressed"];
  let p = 0, n = 0;
  pos.forEach(w => { if (lower.includes(w)) p++; });
  neg.forEach(w => { if (lower.includes(w)) n++; });
  if (p > n + 1) return { label: "Positive", color: "#4ade80", stars: Math.min(5, 4 + p - n - 1) };
  if (n > p + 1) return { label: "Negative", color: "#ff8080", stars: Math.max(1, 2 - (n - p - 1)) };
  return { label: "Neutral / Mixed", color: "#fbbf24", stars: 3 };
}

function StarRating({ count }) {
  return (
    <div style={{ display: "flex", gap: 3 }}>
      {[1,2,3,4,5].map(i => (
        <span key={i} style={{ color: i <= count ? C.starOn : C.starOff, fontSize: 14 }}>★</span>
      ))}
    </div>
  );
}

function CopyButton({ text, disabled }) {
  const [copied, setCopied] = useState(false);
  const handle = () => {
    if (disabled || !text) return;
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };
  return (
    <button onClick={handle} style={{
      background: copied ? "rgba(74,222,128,0.15)" : C.surface,
      border: `1px solid ${copied ? C.copyDone : C.border}`,
      color: copied ? C.copyDone : disabled ? C.dimText : C.labelText,
      borderRadius: 6, padding: "5px 12px", fontSize: 11,
      cursor: disabled ? "default" : "pointer",
      fontFamily: "'DM Mono', monospace", letterSpacing: "0.05em", transition: "all 0.25s",
    }}>
      {copied ? "✓ COPIED" : "COPY"}
    </button>
  );
}

function ReplyCard({ text, index, isStreaming, isDone }) {
  const showCursor = isStreaming;
  return (
    <div style={{
      background: C.surface,
      border: `1px solid ${showCursor && text ? C.borderActive : C.border}`,
      borderRadius: 12, padding: "20px 22px", minHeight: 72, transition: "border-color 0.3s",
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, letterSpacing: "0.12em", color: C.labelText }}>
          VARIANT {index + 1}
        </span>
        <CopyButton text={text} disabled={!isDone || !text} />
      </div>
      <p style={{
        fontFamily: "'Lora', Georgia, serif", fontSize: 15, lineHeight: 1.8,
        color: text ? C.bodyText : C.dimText, margin: 0, minHeight: 24,
      }}>
        {text || (isStreaming ? "" : "—")}
        {showCursor && (
          <span style={{ display: "inline-block", width: 2, height: "1em", background: C.cursorClr, marginLeft: 2, verticalAlign: "text-bottom", animation: "blink 0.8s step-end infinite" }} />
        )}
      </p>
    </div>
  );
}

function HistoryItem({ item, onRestore }) {
  const preview = item.review.slice(0, 70) + (item.review.length > 70 ? "…" : "");
  return (
    <div onClick={() => onRestore(item)}
      style={{ padding: "12px 16px", borderRadius: 8, background: C.surface, border: `1px solid ${C.border}`, cursor: "pointer", transition: "background 0.2s" }}
      onMouseEnter={e => e.currentTarget.style.background = C.surfaceHov}
      onMouseLeave={e => e.currentTarget.style.background = C.surface}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
        <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, color: C.mutedText, letterSpacing: "0.08em" }}>
          {item.tone.toUpperCase()} · {item.length.toUpperCase()}
        </span>
        <StarRating count={item.sentiment.stars} />
      </div>
      <p style={{ fontFamily: "'Lora', Georgia, serif", fontSize: 13, color: C.labelText, margin: 0 }}>{preview}</p>
    </div>
  );
}

export default function App() {
  const [review, setReview]       = useState("");
  const [tone, setTone]           = useState("professional");
  const [length, setLength]       = useState("medium");
  const [replies, setReplies]     = useState(["", "", ""]);
  const [phase, setPhase]         = useState("idle");
  const [error, setError]         = useState("");
  const [history, setHistory]     = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const repliesRef = useRef(null);

  const sentiment     = review.trim().length > 10 ? detectSentiment(review) : null;
  const isGenerating  = phase === "connecting" || phase === "streaming";
  const showReplies   = phase !== "idle";

  const generate = async () => {
    if (!review.trim() || review.trim().length < 10) {
      setError("Please paste a customer review (at least 10 characters).");
      return;
    }
    setError("");
    setPhase("connecting");
    setReplies(["", "", ""]);

    const lengthGuide = {
      short:  "1–2 sentences",
      medium: "3–4 sentences",
      long:   "a full paragraph (5–7 sentences)",
    };

    const prompt = `You are an expert at writing business review responses.

Customer review: "${review}"

Write exactly 3 distinct reply variants in a ${tone} tone. Each should be ${lengthGuide[length]} long.

Rules:
- Separate each variant with exactly: ===END===
- Do NOT number or label the variants
- Do NOT include any intro, preamble, or trailing text
- Output only the 3 variants with ===END=== between them`;

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-haiku-4-5-20251001",
          max_tokens: 700,
          stream: true,
          messages: [{ role: "user", content: prompt }],
        }),
      });

      if (!res.ok) throw new Error("API error");

      setPhase("streaming");
      setTimeout(() => repliesRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let lineBuffer = "";
      let fullText   = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        lineBuffer += decoder.decode(value, { stream: true });
        const lines = lineBuffer.split("\n");
        lineBuffer  = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const raw = line.slice(6).trim();
          if (raw === "[DONE]") continue;
          try {
            const evt = JSON.parse(raw);
            if (evt.type === "content_block_delta" && evt.delta?.type === "text_delta") {
              fullText += evt.delta.text;
              const parts = fullText.split("===END===");
              setReplies([parts[0]?.trim() ?? "", parts[1]?.trim() ?? "", parts[2]?.trim() ?? ""]);
            }
          } catch {}
        }
      }

      const finalParts   = fullText.split("===END===").map(s => s.trim()).filter(Boolean);
      const finalReplies = [finalParts[0] ?? "", finalParts[1] ?? "", finalParts[2] ?? ""];
      setReplies(finalReplies);
      setPhase("done");

      const entry = { review, tone, length, sentiment: detectSentiment(review), replies: finalReplies };
      setHistory(prev => [entry, ...prev].slice(0, 10));

    } catch {
      setError("Something went wrong. Please try again.");
      setPhase("idle");
    }
  };

  const restore = (item) => {
    setReview(item.review);
    setTone(item.tone);
    setLength(item.length);
    setReplies(item.replies);
    setPhase("done");
    setShowHistory(false);
  };

  // ─── Tone button colours ──────────────────────────────────
  const toneBg     = (id) => tone === id ? "rgba(245,200,66,0.10)" : C.surface;
  const toneBorder = (id) => tone === id ? "rgba(245,200,66,0.50)" : C.border;
  const toneIcon   = (id) => tone === id ? C.accentText : C.mutedText;
  const toneLabel  = (id) => tone === id ? C.headingPri : C.labelText;

  const lenBg     = (id) => length === id ? "rgba(245,200,66,0.10)" : C.surface;
  const lenBorder = (id) => length === id ? "rgba(245,200,66,0.50)" : C.border;
  const lenLabel  = (id) => length === id ? C.headingPri : C.labelText;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,400;0,600;1,400&family=DM+Mono:wght@400;500&family=Playfair+Display:wght@700;900&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: ${C.bg}; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-thumb { background: ${C.scrollbar}; border-radius: 4px; }
        textarea { outline: none; }
        textarea::placeholder { color: ${C.dimText}; }
        @keyframes spin    { to { transform: rotate(360deg); } }
        @keyframes fadeIn  { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes blink   { 0%,100% { opacity: 1; } 50% { opacity: 0; } }
      `}</style>

      <div style={{
        minHeight: "100vh",
        background: C.bg,
        backgroundImage: `radial-gradient(ellipse 70% 50% at 50% -10%, ${C.bgGlow} 0%, transparent 70%)`,
        color: C.bodyText,
        fontFamily: "'Lora', Georgia, serif",
        padding: "0 16px 80px",
      }}>
        <div style={{ maxWidth: 680, margin: "0 auto", padding: "48px 0 0" }}>

          {/* ── Header ── */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, letterSpacing: "0.18em", color: C.accentText, marginBottom: 10 }}>
                ◈ REVIEW INTELLIGENCE
              </div>
              <h1 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "clamp(28px, 6vw, 46px)", fontWeight: 900, lineHeight: 1.1, color: C.headingPri, letterSpacing: "-0.01em" }}>
                Craft the Perfect<br />
                <em style={{ color: C.headingItal, fontStyle: "italic" }}>Review Response</em>
              </h1>
              <p style={{ marginTop: 12, color: C.labelText, fontSize: 14, lineHeight: 1.65 }}>
                Paste any customer review. Get 3 tailored replies, instantly.
              </p>
            </div>
            {history.length > 0 && (
              <button onClick={() => setShowHistory(!showHistory)} style={{
                background: "transparent", border: `1px solid rgba(245,200,66,0.30)`, color: C.accentText,
                borderRadius: 8, padding: "8px 14px", fontFamily: "'DM Mono', monospace",
                fontSize: 10, letterSpacing: "0.1em", cursor: "pointer", whiteSpace: "nowrap", marginTop: 8,
              }}>
                HISTORY ({history.length})
              </button>
            )}
          </div>

          {/* ── History panel ── */}
          {showHistory && (
            <div style={{ marginTop: 20, background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, padding: 16, animation: "fadeIn 0.3s ease" }}>
              <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, letterSpacing: "0.12em", color: C.mutedText, marginBottom: 12 }}>
                RECENT SESSIONS
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {history.map((item, i) => <HistoryItem key={i} item={item} onRestore={restore} />)}
              </div>
            </div>
          )}

          {/* ── Divider ── */}
          <div style={{ height: 1, background: `linear-gradient(90deg, transparent, rgba(100,160,255,0.20), transparent)`, margin: "28px 0" }} />

          {/* ── Review textarea ── */}
          <div style={{ marginBottom: 24 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <label style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, letterSpacing: "0.12em", color: C.labelText }}>
                CUSTOMER REVIEW
              </label>
              {sentiment && (
                <div style={{ display: "flex", alignItems: "center", gap: 8, animation: "fadeIn 0.3s ease" }}>
                  <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, letterSpacing: "0.1em", color: sentiment.color, background: `${sentiment.color}1a`, padding: "3px 8px", borderRadius: 4 }}>
                    {sentiment.label.toUpperCase()}
                  </span>
                  <StarRating count={sentiment.stars} />
                </div>
              )}
            </div>
            <textarea
              value={review}
              onChange={e => setReview(e.target.value.slice(0, 2000))}
              placeholder="Paste a customer review here — positive, negative, or mixed…"
              rows={6}
              style={{
                width: "100%", background: C.surface, border: `1px solid ${C.border}`,
                borderRadius: 12, padding: "16px 18px", color: C.bodyText,
                fontFamily: "'Lora', Georgia, serif", fontSize: 15, lineHeight: 1.75,
                resize: "vertical", transition: "border-color 0.2s",
              }}
              onFocus={e => e.target.style.borderColor = C.borderFocus}
              onBlur={e  => e.target.style.borderColor = C.border}
            />
            <div style={{ textAlign: "right", fontFamily: "'DM Mono', monospace", fontSize: 10, color: review.length > 1800 ? C.errorText : C.dimText, marginTop: 5 }}>
              {review.length}/2000
            </div>
          </div>

          {/* ── Tone selector ── */}
          <div style={{ marginBottom: 24 }}>
            <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, letterSpacing: "0.12em", color: C.labelText, marginBottom: 10 }}>
              RESPONSE TONE
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
              {TONES.map(t => (
                <button key={t.id} onClick={() => setTone(t.id)} style={{
                  background: toneBg(t.id), border: `1px solid ${toneBorder(t.id)}`,
                  borderRadius: 10, padding: "12px 10px", cursor: "pointer", textAlign: "left", transition: "all 0.2s",
                }}>
                  <div style={{ fontSize: 16, marginBottom: 4, color: toneIcon(t.id) }}>{t.icon}</div>
                  <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, color: toneLabel(t.id), letterSpacing: "0.05em" }}>{t.label}</div>
                  <div style={{ fontFamily: "'Lora', serif", fontSize: 11, color: C.mutedText, marginTop: 2, fontStyle: "italic" }}>{t.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* ── Length selector ── */}
          <div style={{ marginBottom: 28 }}>
            <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, letterSpacing: "0.12em", color: C.labelText, marginBottom: 10 }}>
              REPLY LENGTH
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              {LENGTHS.map(l => (
                <button key={l.id} onClick={() => setLength(l.id)} style={{
                  flex: 1, background: lenBg(l.id), border: `1px solid ${lenBorder(l.id)}`,
                  borderRadius: 10, padding: "12px 8px", cursor: "pointer", transition: "all 0.2s",
                }}>
                  <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, color: lenLabel(l.id), letterSpacing: "0.05em" }}>{l.label}</div>
                  <div style={{ fontFamily: "'Lora', serif", fontStyle: "italic", fontSize: 11, color: C.mutedText, marginTop: 2 }}>{l.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* ── Error ── */}
          {error && (
            <div style={{ background: C.errorBg, border: `1px solid ${C.errorBorder}`, borderRadius: 8, padding: "10px 14px", color: C.errorText, fontFamily: "'DM Mono', monospace", fontSize: 12, marginBottom: 16, letterSpacing: "0.03em" }}>
              {error}
            </div>
          )}

          {/* ── Generate button ── */}
          <button onClick={generate} disabled={isGenerating} style={{
            width: "100%", padding: "18px",
            background: isGenerating
              ? "rgba(245,200,66,0.06)"
              : "linear-gradient(135deg, #d4a820 0%, #f5c842 50%, #d4a820 100%)",
            border: isGenerating ? `1px solid rgba(245,200,66,0.25)` : "none",
            borderRadius: 12,
            color: isGenerating ? C.accentText : "#0d0800",
            fontFamily: "'DM Mono', monospace", fontSize: 13, fontWeight: 500, letterSpacing: "0.12em",
            cursor: isGenerating ? "not-allowed" : "pointer", transition: "all 0.3s",
            display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
          }}>
            {isGenerating && (
              <div style={{ width: 14, height: 14, border: `2px solid rgba(245,200,66,0.30)`, borderTopColor: C.accentText, borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />
            )}
            {phase === "connecting" && "CONNECTING…"}
            {phase === "streaming" && "WRITING REPLIES…"}
            {!isGenerating && "GENERATE 3 REPLIES →"}
          </button>

          {/* ── Reply cards ── */}
          {showReplies && (
            <div ref={repliesRef} style={{ marginTop: 40, animation: "fadeIn 0.3s ease" }}>
              <div style={{ height: 1, background: `linear-gradient(90deg, transparent, rgba(100,160,255,0.22), transparent)`, marginBottom: 28 }} />
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, letterSpacing: "0.14em", color: C.labelText }}>
                  SUGGESTED REPLIES — {TONES.find(t => t.id === tone)?.label.toUpperCase()} · {length.toUpperCase()}
                </span>
                {phase === "done" && (
                  <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, color: C.doneBadge, letterSpacing: "0.08em" }}>✓ DONE</span>
                )}
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {replies.map((r, i) => (
                  <ReplyCard key={i} text={r} index={i} isStreaming={phase === "streaming"} isDone={phase === "done"} />
                ))}
              </div>
              {phase === "done" && (
                <p style={{ marginTop: 20, fontFamily: "'Lora', Georgia, serif", fontStyle: "italic", fontSize: 12, color: C.mutedText, textAlign: "center" }}>
                  Replies are AI-generated suggestions — review before publishing.
                </p>
              )}
            </div>
          )}

        </div>
      </div>
    </>
  );
}
