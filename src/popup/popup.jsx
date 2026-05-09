import React from "react";
import ReactDOM from "react-dom/client";
import { useState, useEffect } from "react";

const styles = {
  container: {
    width: "340px",
    minHeight: "400px",
    background: "#ffffff",
    fontFamily:
      "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  },
  header: {
    background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
    padding: "20px 20px 16px",
    color: "white",
  },
  headerTop: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    marginBottom: "4px",
  },
  logo: { fontSize: "20px" },
  title: { fontSize: "17px", fontWeight: "600", letterSpacing: "-0.3px" },
  subtitle: { fontSize: "12px", opacity: 0.8, marginTop: "2px" },
  body: { padding: "20px" },
  section: { marginBottom: "20px" },
  label: {
    display: "block",
    fontSize: "12px",
    fontWeight: "600",
    color: "#374151",
    marginBottom: "6px",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
  input: {
    width: "100%",
    padding: "9px 12px",
    border: "1.5px solid #e5e7eb",
    borderRadius: "8px",
    fontSize: "13px",
    color: "#111827",
    outline: "none",
    background: "#f9fafb",
  },
  hint: {
    fontSize: "11px",
    color: "#9ca3af",
    marginTop: "5px",
    lineHeight: 1.4,
  },
  link: { color: "#6366f1", textDecoration: "none" },
  toneGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" },
  toneBtn: (active) => ({
    padding: "9px 12px",
    border: `1.5px solid ${active ? "#6366f1" : "#e5e7eb"}`,
    borderRadius: "8px",
    background: active ? "#eef2ff" : "#f9fafb",
    color: active ? "#4f46e5" : "#6b7280",
    fontSize: "13px",
    fontWeight: active ? "600" : "400",
    cursor: "pointer",
    transition: "all 0.15s ease",
    textAlign: "left",
  }),
  saveBtn: (saved) => ({
    width: "100%",
    padding: "11px",
    background: saved
      ? "linear-gradient(135deg, #10b981, #059669)"
      : "linear-gradient(135deg, #6366f1, #8b5cf6)",
    color: "white",
    border: "none",
    borderRadius: "8px",
    fontSize: "14px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.2s ease",
  }),
  divider: { borderTop: "1px solid #f3f4f6", margin: "4px 0 16px" },
  footer: {
    padding: "12px 20px",
    borderTop: "1px solid #f3f4f6",
    fontSize: "11px",
    color: "#d1d5db",
    textAlign: "center",
  },
};

const TONES = [
  { value: "professional", label: "Professional", emoji: "💼" },
  { value: "friendly", label: "Friendly", emoji: "😊" },
  { value: "concise", label: "Concise", emoji: "⚡" },
  { value: "empathetic", label: "Empathetic", emoji: "🤝" },
];

export default function Popup() {
  const [apiKey, setApiKey] = useState("");
  const [tone, setTone] = useState("professional");
  const [saved, setSaved] = useState(false);
  const [hasKey, setHasKey] = useState(false);
  const [showKey, setShowKey] = useState(false);

  useEffect(() => {
    chrome.storage.sync.get(["geminiApiKey", "defaultTone"], (data) => {
      if (data.geminiApiKey) {
        setApiKey(data.geminiApiKey);
        setHasKey(true);
      }
      if (data.defaultTone) setTone(data.defaultTone);
    });
  }, []);

  const handleSave = () => {
    if (!apiKey.trim()) return;
    chrome.storage.sync.set(
      { geminiApiKey: apiKey.trim(), defaultTone: tone },
      () => {
        setHasKey(true);
        setSaved(true);
        setTimeout(() => setSaved(false), 2500);
      },
    );
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div style={styles.headerTop}>
          <span style={styles.logo}>✦</span>
          <span style={styles.title}>SmartReply AI</span>
        </div>
        <div style={styles.subtitle}>
          Gemini-powered replies for Gmail & LinkedIn
        </div>
      </div>

      <div style={styles.body}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            padding: "10px 12px",
            borderRadius: "8px",
            fontSize: "12px",
            marginBottom: "16px",
            background: hasKey ? "#f0fdf4" : "#fef9ec",
            border: `1px solid ${hasKey ? "#bbf7d0" : "#fde68a"}`,
            color: hasKey ? "#065f46" : "#92400e",
          }}
        >
          <div
            style={{
              width: "7px",
              height: "7px",
              borderRadius: "50%",
              background: hasKey ? "#10b981" : "#f59e0b",
              flexShrink: 0,
            }}
          />
          {hasKey
            ? "✓ API key saved — Extension is active"
            : "⚠ Add your Gemini API key to get started"}
        </div>

        <div style={styles.section}>
          <label style={styles.label}>Gemini API Key</label>
          <div style={{ position: "relative" }}>
            <input
              style={styles.input}
              type={showKey ? "text" : "password"}
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSave()}
              placeholder="AIzaSy..."
            />
            <button
              onClick={() => setShowKey(!showKey)}
              style={{
                position: "absolute",
                right: "10px",
                top: "50%",
                transform: "translateY(-50%)",
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "#9ca3af",
                fontSize: "13px",
              }}
            >
              {showKey ? "🙈" : "👁"}
            </button>
          </div>
          <p style={styles.hint}>
            Free key at{" "}
            <a
              href="https://aistudio.google.com/app/apikey"
              target="_blank"
              rel="noreferrer"
              style={styles.link}
            >
              aistudio.google.com
            </a>{" "}
            → Create API key
          </p>
        </div>

        <div style={styles.divider} />

        <div style={styles.section}>
          <label style={styles.label}>Default Reply Tone</label>
          <div style={styles.toneGrid}>
            {TONES.map((t) => (
              <button
                key={t.value}
                style={styles.toneBtn(tone === t.value)}
                onClick={() => setTone(t.value)}
              >
                <span style={{ marginRight: "6px" }}>{t.emoji}</span>
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <button style={styles.saveBtn(saved)} onClick={handleSave}>
          {saved ? "✓ Settings Saved!" : "Save Settings"}
        </button>

        <div
          style={{
            background: "#f8fafc",
            borderRadius: "8px",
            padding: "12px",
            marginTop: "16px",
            fontSize: "12px",
            color: "#64748b",
            lineHeight: 1.6,
          }}
        >
          <strong
            style={{ color: "#374151", display: "block", marginBottom: "4px" }}
          >
            How to use:
          </strong>
          1. Open Gmail or LinkedIn
          <br />
          2. Click Reply or Start a message
          <br />
          3. Click the{" "}
          <strong style={{ color: "#6366f1" }}>✦ SmartReply</strong> button
          <br />
          4. Pick a reply and click Insert ↗
        </div>
      </div>

      <div style={styles.footer}>SmartReply AI · Powered by Google Gemini</div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Popup />
  </React.StrictMode>,
);
