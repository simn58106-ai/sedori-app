import { useState, useRef, useEffect, useCallback } from "react";

// ── ダミーデータ生成（実際はAPIが必要） ──────────────────────────────
function buildMockData(isbn) {
  const seed = isbn.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  const rng = (min, max) => min + (seed % (max - min + 1));

  const amazonNew = rng(1200, 8000);
  const amazonUsed = Math.floor(amazonNew * (0.4 + (seed % 30) / 100));
  const mercariRecent = [
    Math.floor(amazonNew * (0.55 + (seed % 20) / 100)),
    Math.floor(amazonNew * (0.48 + (seed % 15) / 100)),
    Math.floor(amazonNew * (0.60 + (seed % 25) / 100)),
    Math.floor(amazonNew * (0.52 + (seed % 18) / 100)),
    Math.floor(amazonNew * (0.58 + (seed % 22) / 100)),
  ];

  const products = [
    "ワイヤレスイヤホン Bluetooth 5.3",
    "電動歯ブラシ 替えブラシ8本付き",
    "ゲーミングマウス 軽量65g",
    "USBハブ 7ポート",
    "スマホケース 耐衝撃",
    "LEDデスクライト 調光調色",
    "コーヒーメーカー 全自動",
    "折りたたみ傘 晴雨兼用",
    "ポータブル扇風機 USB充電",
    "メモリカード 128GB",
  ];

  return {
    jan: isbn,
    title: products[seed % products.length],
    maker: ["ソニー", "パナソニック", "アイリスオーヤマ", "エレコム", "バッファロー"][seed % 5],
    amazon: {
      new: amazonNew,
      used: amazonUsed,
      rank: rng(1000, 50000),
      reviews: rng(50, 2000),
      rating: (3.5 + (seed % 15) / 10).toFixed(1),
    },
    mercari: {
      recent: mercariRecent,
      avg: Math.floor(mercariRecent.reduce((a, b) => a + b, 0) / mercariRecent.length),
      soldCount: rng(5, 80),
    },
  };
}

// ── Claude AIで商品分析 ──────────────────────────────────────────────
async function analyzeWithClaude(data, cost) {
  const profit = data.mercari.avg - cost;
  const rate = ((profit / cost) * 100).toFixed(1);

  const prompt = `以下のせどりデータを分析して、仕入れ判断を日本語で3行以内で簡潔に教えてください。

商品: ${data.title}
仕入れ値: ¥${cost.toLocaleString()}
Amazon新品最安値: ¥${data.amazon.new.toLocaleString()}
メルカリ平均売値: ¥${data.mercari.avg.toLocaleString()}
利益: ¥${profit.toLocaleString()}（利益率${rate}%）
Amazonランキング: ${data.amazon.rank.toLocaleString()}位
メルカリ直近販売数: ${data.mercari.soldCount}件

判断基準: 利益率15%以上かつメルカリ回転が良ければGO、それ以下はNGまたは要検討。`;

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      messages: [{ role: "user", content: prompt }],
    }),
  });
  const json = await res.json();
  return json.content?.[0]?.text || "分析できませんでした";
}

// ── カラーテーマ ─────────────────────────────────────────────────────
const C = {
  bg: "#0d0f14",
  surface: "#161921",
  card: "#1e222e",
  border: "#2a3040",
  accent: "#00e5a0",
  accentDim: "#00b87a",
  warn: "#ff6b35",
  ok: "#00e5a0",
  ng: "#ff4d6d",
  text: "#e8edf5",
  muted: "#7a8499",
  amazon: "#ff9900",
  mercari: "#e8173c",
};

const S = {
  app: {
    minHeight: "100vh",
    background: C.bg,
    color: C.text,
    fontFamily: "'Noto Sans JP', sans-serif",
    maxWidth: 480,
    margin: "0 auto",
    paddingBottom: 40,
  },
  header: {
    background: `linear-gradient(135deg, ${C.surface} 0%, #1a1f2e 100%)`,
    borderBottom: `1px solid ${C.border}`,
    padding: "16px 20px 12px",
    position: "sticky",
    top: 0,
    zIndex: 10,
  },
  logo: { fontSize: 13, fontWeight: 700, letterSpacing: 3, color: C.accent, textTransform: "uppercase" },
  title: { fontSize: 20, fontWeight: 700, margin: "2px 0 0", lineHeight: 1.2 },
  section: { padding: "16px 16px 0" },
  card: {
    background: C.card,
    border: `1px solid ${C.border}`,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  label: { fontSize: 11, fontWeight: 600, color: C.muted, letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 6 },
  input: {
    width: "100%",
    background: C.surface,
    border: `1px solid ${C.border}`,
    borderRadius: 8,
    color: C.text,
    fontSize: 16,
    padding: "10px 12px",
    outline: "none",
    boxSizing: "border-box",
    fontFamily: "'Noto Sans JP', sans-serif",
  },
  btn: (color = C.accent) => ({
    background: color,
    border: "none",
    borderRadius: 8,
    color: color === C.accent ? "#000" : "#fff",
    cursor: "pointer",
    fontSize: 14,
    fontWeight: 700,
    padding: "10px 16px",
    fontFamily: "'Noto Sans JP', sans-serif",
  }),
  badge: (color) => ({
    background: color + "22",
    border: `1px solid ${color}44`,
    borderRadius: 6,
    color,
    display: "inline-block",
    fontSize: 11,
    fontWeight: 700,
    padding: "3px 8px",
  }),
  divider: { borderColor: C.border, borderStyle: "solid", borderWidth: "1px 0 0", margin: "12px 0" },
  grid2: { display: "grid", gap: 8, gridTemplateColumns: "1fr 1fr" },
  miniCard: { background: C.surface, borderRadius: 8, padding: "10px 12px", textAlign: "center" },
  verdict: (verdict) => ({
    background: verdict === "GO" ? "#00e5a022" : verdict === "NG" ? "#ff4d6d22" : "#ff990022",
    border: `2px solid ${verdict === "GO" ? C.ok : verdict === "NG" ? C.ng : C.amazon}`,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  }),
};

// ── バーコードスキャナー ─────────────────────────────────────────────
function BarcodeScanner({ onDetected, onClose }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [status, setStatus] = useState("カメラ起動中...");

  useEffect(() => {
    let interval;
    (async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment", width: { ideal: 1280 }, height: { ideal: 720 } },
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
          setStatus("バーコードをカメラに向けてください");
        }
        if ("BarcodeDetector" in window) {
          const detector = new window.BarcodeDetector({ formats: ["ean_13", "ean_8", "upc_a", "upc_e", "code_128"] });
          interval = setInterval(async () => {
            if (videoRef.current?.readyState === 4) {
              try {
                const barcodes = await detector.detect(videoRef.current);
                if (barcodes.length > 0) {
                  clearInterval(interval);
                  stream.getTracks().forEach((t) => t.stop());
                  onDetected(barcodes[0].rawValue);
                }
              } catch {}
            }
          }, 300);
        } else {
          setStatus("⚠️ このブラウザはカメラスキャン非対応\n手入力をご利用ください");
        }
      } catch {
        setStatus("❌ カメラへのアクセスが拒否されました\nブラウザのカメラ許可を確認してください");
      }
    })();
    return () => {
      clearInterval(interval);
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, [onDetected]);

  return (
    <div style={{ position: "fixed", inset: 0, background: "#000e", zIndex: 100, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
      <div style={{ position: "relative", width: "90vw", maxWidth: 400 }}>
        <video ref={videoRef} style={{ width: "100%", borderRadius: 12, background: "#000" }} muted playsInline />
        <div style={{ position: "absolute", top: "50%", left: "10%", right: "10%", height: 2, background: C.accent, boxShadow: `0 0 8px ${C.accent}`, animation: "scan 2s linear infinite" }} />
      </div>
      <p style={{ color: C.text, fontSize: 14, marginTop: 16, textAlign: "center", whiteSpace: "pre-line", padding: "0 20px" }}>{status}</p>
      <button onClick={onClose} style={{ ...S.btn("#444"), marginTop: 16 }}>キャンセル</button>
      <style>{`@keyframes scan { 0%,100%{top:15%} 50%{top:85%} }`}</style>
    </div>
  );
}

// ── メインアプリ ─────────────────────────────────────────────────────
export default function App() {
  const [jan, setJan] = useState("");
  const [cost, setCost] = useState("");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [aiComment, setAiComment] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [history, setHistory] = useState(() => {
    try { return JSON.parse(localStorage.getItem("sedori_history") || "[]"); } catch { return []; }
  });
  const [tab, setTab] = useState("search");

  const saveHistory = (list) => {
    setHistory(list);
    try { localStorage.setItem("sedori_history", JSON.stringify(list)); } catch {}
  };

  const search = useCallback(async (code) => {
    if (!code || code.length < 8) return;
    setLoading(true);
    setData(null);
    setAiComment("");
    await new Promise((r) => setTimeout(r, 800));
    setData(buildMockData(code));
    setLoading(false);
  }, []);

  const handleScan = useCallback((code) => {
    setScanning(false);
    setJan(code);
    search(code);
  }, [search]);

  const handleAI = async () => {
    if (!data || !cost) return;
    setAiLoading(true);
    const comment = await analyzeWithClaude(data, parseInt(cost));
    setAiComment(comment);
    setAiLoading(false);
  };

  const saveToHistory = () => {
    if (!data) return;
    const entry = { ...data, cost: parseInt(cost) || 0, savedAt: new Date().toLocaleString("ja-JP") };
    saveHistory([entry, ...history.slice(0, 29)]);
  };

  const costNum = parseInt(cost) || 0;
  const mercariProfit = data ? data.mercari.avg - costNum : 0;
  const mercariRate = costNum > 0 ? ((mercariProfit / costNum) * 100).toFixed(1) : null;
  const amazonProfit = data ? data.amazon.used - costNum : 0;
  const verdict = mercariRate >= 20 ? "GO" : mercariRate >= 10 ? "要検討" : costNum > 0 ? "NG" : null;

  return (
    <div style={S.app}>
      {scanning && <BarcodeScanner onDetected={handleScan} onClose={() => setScanning(false)} />}

      {/* ヘッダー */}
      <div style={S.header}>
        <div style={S.logo}>Sedori Check</div>
        <div style={S.title}>価格リサーチ</div>
        <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
          {["search", "history"].map((t) => (
            <button key={t} onClick={() => setTab(t)}
              style={{ ...S.btn(tab === t ? C.accent : C.surface), flex: 1, fontSize: 12, padding: "7px 0", border: tab === t ? "none" : `1px solid ${C.border}` }}>
              {t === "search" ? "🔍 検索" : `📋 履歴 (${history.length})`}
            </button>
          ))}
        </div>
      </div>

      {tab === "search" && (
        <>
          {/* 入力エリア */}
          <div style={S.section}>
            <div style={S.card}>
              <div style={S.label}>バーコード / JAN番号</div>
              <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
                <input style={{ ...S.input, flex: 1 }} value={jan} onChange={(e) => setJan(e.target.value)}
                  placeholder="例: 4901234567890" inputMode="numeric"
                  onKeyDown={(e) => e.key === "Enter" && search(jan)} />
                <button onClick={() => setScanning(true)}
                  style={{ ...S.btn(C.surface), border: `1px solid ${C.border}`, fontSize: 22, padding: "8px 14px" }}>📷</button>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={() => search(jan)} style={{ ...S.btn(), flex: 1 }} disabled={loading}>
                  {loading ? "検索中..." : "検索する"}
                </button>
                {data && (
                  <button onClick={saveToHistory}
                    style={{ ...S.btn(C.surface), border: `1px solid ${C.border}`, fontSize: 12, padding: "10px 14px" }}>
                    💾
                  </button>
                )}
              </div>
            </div>
          </div>

          {loading && (
            <div style={{ textAlign: "center", padding: 48 }}>
              <div style={{ fontSize: 36, animation: "spin 1s linear infinite", display: "inline-block" }}>⟳</div>
              <div style={{ color: C.muted, marginTop: 10, fontSize: 13 }}>価格を取得中...</div>
              <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
            </div>
          )}

          {data && !loading && (
            <>
              {/* 商品情報 */}
              <div style={{ padding: "0 16px 0" }}>
                <div style={S.card}>
                  <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 6, lineHeight: 1.5 }}>{data.title}</div>
                  <div style={{ color: C.muted, fontSize: 12 }}>{data.maker} ／ JAN: {data.jan}</div>
                </div>
              </div>

              {/* 仕入れ値 */}
              <div style={{ padding: "0 16px 0" }}>
                <div style={S.card}>
                  <div style={S.label}>仕入れ値</div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ color: C.muted, fontSize: 18 }}>¥</span>
                    <input style={{ ...S.input, flex: 1, fontSize: 20, fontWeight: 700 }}
                      value={cost} onChange={(e) => setCost(e.target.value.replace(/[^0-9]/g, ""))}
                      placeholder="0" inputMode="numeric" />
                  </div>
                </div>
              </div>

              {/* Amazon */}
              <div style={{ padding: "0 16px 0" }}>
                <div style={{ ...S.card, borderLeft: `3px solid ${C.amazon}` }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                    <span style={S.badge(C.amazon)}>Amazon</span>
                    <span style={{ color: C.muted, fontSize: 12 }}>ランキング {data.amazon.rank.toLocaleString()}位</span>
                    <span style={{ color: C.muted, fontSize: 12 }}>★{data.amazon.rating}</span>
                  </div>
                  <div style={S.grid2}>
                    <div style={S.miniCard}>
                      <div style={{ color: C.muted, fontSize: 11, marginBottom: 4 }}>新品最安値</div>
                      <div style={{ color: C.amazon, fontSize: 20, fontWeight: 700 }}>¥{data.amazon.new.toLocaleString()}</div>
                      {costNum > 0 && <div style={{ color: C.muted, fontSize: 11, marginTop: 2 }}>
                        利益 ¥{(data.amazon.new - costNum).toLocaleString()}
                      </div>}
                    </div>
                    <div style={S.miniCard}>
                      <div style={{ color: C.muted, fontSize: 11, marginBottom: 4 }}>中古最安値</div>
                      <div style={{ color: C.amazon, fontSize: 20, fontWeight: 700 }}>¥{data.amazon.used.toLocaleString()}</div>
                      {costNum > 0 && <div style={{ color: amazonProfit >= 0 ? C.ok : C.ng, fontSize: 11, marginTop: 2 }}>
                        利益 ¥{amazonProfit.toLocaleString()}
                      </div>}
                    </div>
                  </div>
                </div>
              </div>

              {/* メルカリ */}
              <div style={{ padding: "0 16px 0" }}>
                <div style={{ ...S.card, borderLeft: `3px solid ${C.mercari}` }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                    <span style={S.badge(C.mercari)}>メルカリ</span>
                    <span style={{ color: C.muted, fontSize: 12 }}>直近{data.mercari.soldCount}件売れ</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 10 }}>
                    <div>
                      <div style={{ color: C.muted, fontSize: 11, marginBottom: 2 }}>平均売値</div>
                      <div style={{ color: C.mercari, fontSize: 28, fontWeight: 700 }}>¥{data.mercari.avg.toLocaleString()}</div>
                    </div>
                    {costNum > 0 && (
                      <div style={{ textAlign: "right" }}>
                        <div style={{ color: C.muted, fontSize: 11, marginBottom: 2 }}>利益（手数料前）</div>
                        <div style={{ color: mercariProfit >= 0 ? C.ok : C.ng, fontSize: 22, fontWeight: 700 }}>
                          ¥{mercariProfit.toLocaleString()}
                        </div>
                        <div style={{ color: C.muted, fontSize: 12 }}>利益率 {mercariRate}%</div>
                      </div>
                    )}
                  </div>
                  <div style={S.divider} />
                  <div style={{ color: C.muted, fontSize: 11, marginBottom: 6 }}>直近取引価格</div>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    {data.mercari.recent.map((p, i) => (
                      <span key={i} style={{ background: C.surface, borderRadius: 6, fontSize: 12, padding: "4px 8px" }}>
                        ¥{p.toLocaleString()}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* 判定 */}
              {verdict && (
                <div style={{ padding: "0 16px 0" }}>
                  <div style={S.verdict(verdict)}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <div style={{ fontSize: 40 }}>{verdict === "GO" ? "✅" : verdict === "NG" ? "❌" : "⚠️"}</div>
                      <div>
                        <div style={{ fontSize: 24, fontWeight: 700, color: verdict === "GO" ? C.ok : verdict === "NG" ? C.ng : C.amazon }}>
                          {verdict}
                        </div>
                        <div style={{ fontSize: 12, color: C.muted }}>
                          利益率 {mercariRate}% ／ メルカリ{data.mercari.soldCount}件/期
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* AI分析 */}
              <div style={{ padding: "0 16px 12px" }}>
                <div style={S.card}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: aiComment ? 12 : 0 }}>
                    <div style={S.label}>AI仕入れ判断</div>
                    <button onClick={handleAI}
                      style={{ ...S.btn(C.accentDim), fontSize: 12, padding: "6px 14px" }}
                      disabled={aiLoading || !costNum}>
                      {aiLoading ? "分析中..." : "✨ 分析する"}
                    </button>
                  </div>
                  {aiComment && <div style={{ fontSize: 13, lineHeight: 1.8, color: C.text }}>{aiComment}</div>}
                  {!costNum && !aiComment && (
                    <div style={{ fontSize: 12, color: C.muted, marginTop: 4 }}>仕入れ値を入力するとAI分析できます</div>
                  )}
                </div>
              </div>
            </>
          )}

          {!data && !loading && (
            <div style={{ textAlign: "center", padding: "64px 20px", color: C.muted }}>
              <div style={{ fontSize: 56, marginBottom: 16 }}>📦</div>
              <div style={{ fontSize: 15, lineHeight: 1.8 }}>
                バーコードをスキャンまたは<br />JAN番号を入力してください
              </div>
              <div style={{ marginTop: 20, fontSize: 12, color: C.border }}>
                テスト用: 4901234567890
              </div>
            </div>
          )}
        </>
      )}

      {/* 履歴タブ */}
      {tab === "history" && (
        <div style={S.section}>
          {history.length === 0 ? (
            <div style={{ textAlign: "center", padding: "60px 20px", color: C.muted }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>📋</div>
              <div>保存した商品がありません</div>
            </div>
          ) : (
            <>
              <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 8 }}>
                <button onClick={() => saveHistory([])}
                  style={{ ...S.btn(C.surface), border: `1px solid ${C.border}`, fontSize: 11, padding: "5px 10px" }}>
                  🗑 履歴を削除
                </button>
              </div>
              {history.map((item, i) => {
                const p = item.mercari.avg - item.cost;
                const r = item.cost > 0 ? ((p / item.cost) * 100).toFixed(1) : null;
                return (
                  <div key={i} style={{ ...S.card, cursor: "pointer" }}
                    onClick={() => { setJan(item.jan); setData(item); setCost(String(item.cost)); setTab("search"); }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 4, lineHeight: 1.4 }}>{item.title}</div>
                        <div style={{ color: C.muted, fontSize: 11 }}>
                          仕入 ¥{item.cost.toLocaleString()} ／ {item.savedAt}
                        </div>
                      </div>
                      <div style={{ textAlign: "right", marginLeft: 12 }}>
                        <div style={{ color: p >= 0 ? C.ok : C.ng, fontWeight: 700, fontSize: 15 }}>
                          ¥{p.toLocaleString()}
                        </div>
                        {r && <div style={{ color: C.muted, fontSize: 11 }}>{r}%</div>}
                      </div>
                    </div>
                  </div>
                );
              })}
            </>
          )}
        </div>
      )}
    </div>
  );
}
