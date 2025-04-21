import React, { useState, useEffect } from "react";
import "./App.css";
import Settings, { DEFAULT_PARAMS, DEFAULT_REVIEW_VALUES } from "./Settings";

function getInitialParams() {
  const saved = localStorage.getItem("params");
  return saved ? JSON.parse(saved) : DEFAULT_PARAMS;
}
function getInitialReviewValues() {
  const saved = localStorage.getItem("reviewValues");
  return saved ? JSON.parse(saved) : DEFAULT_REVIEW_VALUES;
}

function checkReview(params, reviewValues) {
  for (const key in reviewValues) {
    if (!params[key]) continue;
    const paramValue = params[key];
    const reviewList = (reviewValues[key] || []).map(v => v.toLowerCase());
    if (Array.isArray(paramValue)) {
      if (paramValue.some(val => reviewList.includes((val || "").toLowerCase()))) {
        return true;
      }
    } else if (reviewList.includes((paramValue || "").toLowerCase())) {
      return true;
    }
  }
  return false;
}

function isReviewValue(key, value, reviewValues) {
  if (!reviewValues[key]) return false;
  const reviewList = reviewValues[key].map(v => v.toLowerCase());
  if (Array.isArray(value)) {
    return value.some(val => reviewList.includes((val || "").toLowerCase()));
  }
  return reviewList.includes((value || "").toLowerCase());
}

function App() {
  const [file, setFile] = useState(null);
  const [params, setParams] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showSettings, setShowSettings] = useState(false);
  const [paramKeys, setParamKeys] = useState(getInitialParams());
  const [reviewValues, setReviewValues] = useState(getInitialReviewValues());

  useEffect(() => {
    localStorage.setItem("params", JSON.stringify(paramKeys));
  }, [paramKeys]);
  useEffect(() => {
    localStorage.setItem("reviewValues", JSON.stringify(reviewValues));
  }, [reviewValues]);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setParams(null);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return;
    setLoading(true);
    setError("");
    setParams(null);
    const toBase64 = file => new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        // Remove data URL prefix
        const base64 = reader.result.split(',')[1];
        resolve(base64);
      };
      reader.onerror = error => reject(error);
    });
    const imageBase64 = await toBase64(file);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: imageBase64 }),
      });
      if (!res.ok) {
        const err = await res.json();
        setError(err.error || "Analysis failed.");
      } else {
        const data = await res.json();
        setParams(data);
      }
    } catch (err) {
      setError("Network error.");
    } finally {
      setLoading(false);
    }
  };

  let status = null;
  let statusColor = "";
  if (params) {
    if (checkReview(params, reviewValues)) {
      status = "Review suggested";
      statusColor = "#d32f2f";
    } else {
      status = "Looks good";
      statusColor = "#388e3c";
    }
  }

  // Settings Modal Popup
  const settingsModal = showSettings && (
    <div
      style={{
        position: "fixed",
        left: 0, top: 0, width: "100vw", height: "100vh", zIndex: 2000,
        background: "rgba(10,20,40,0.75)",
        display: "flex", alignItems: "center", justifyContent: "center"
      }}
      onClick={e => {
        if (e.target === e.currentTarget) setShowSettings(false);
      }}
    >
      <div style={{ minWidth: 0, width: "90vw", maxWidth: 700, maxHeight: "92vh", overflowY: "auto", borderRadius: 22, boxShadow: "0 8px 40px #0ff4, 0 2px 18px #000b", background: "linear-gradient(120deg, rgba(20,24,40,0.97) 80%, rgba(40,60,120,0.97) 100%)", border: "1.5px solid rgba(0,255,255,0.12)", padding: 0, position: "relative" }}>
        <Settings
          params={paramKeys}
          setParams={setParamKeys}
          reviewValues={reviewValues}
          setReviewValues={setReviewValues}
          onBack={() => setShowSettings(false)}
        />
      </div>
    </div>
  );

  return (
    <div style={{
      minHeight: "100vh",
      background: "#f4f6fa",
      fontFamily: "'Inter', 'Segoe UI', 'Roboto', 'Arial', sans-serif",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "flex-start"
    }}>
      {/* Settings button at top right of page */}
      <button
        style={{
          position: 'fixed',
          top: 28,
          right: 40,
          background: '#e4f7e7',
          color: '#1a2236',
          border: 'none',
          borderRadius: '50%',
          width: 44,
          height: 44,
          fontSize: 24,
          fontWeight: 700,
          cursor: 'pointer',
          boxShadow: '0 2px 8px #b8f8, 0 1px 2px #0002',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}
        aria-label="Settings"
        onClick={() => setShowSettings(true)}
      >
        ⚙️
      </button>
      <main style={{
        width: "100%",
        maxWidth: 540,
        margin: "40px auto 0 auto",
        background: "#fff",
        borderRadius: 18,
        boxShadow: "0 2px 24px #0001",
        padding: 36,
        color: "#232a36",
        display: "flex",
        flexDirection: "column",
        alignItems: "center"
      }}>
        <div style={{ marginBottom: 30 }}>
          <div className="logo-4sight" style={{
            fontFamily: 'Montserrat, Inter, Segoe UI, Arial, sans-serif',
            fontWeight: 900,
            fontSize: 44,
            letterSpacing: 3,
            background: 'linear-gradient(90deg, #4f8cff 30%, #38e8a5 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            color: '#4f8cff',
            margin: 0,
            marginBottom: 0,
            textShadow: '0 2px 8px #b8f8, 0 1px 2px #0002'
          }}>
            4Sight
          </div>
        </div>
        <form onSubmit={handleSubmit} className="upload-form" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 24 }}>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            required
            style={{
              margin: "30px 0 16px 0",
              padding: "12px 18px",
              borderRadius: 12,
              background: "#f4f6fa",
              color: "#232a36",
              border: "1.5px solid #dbeafe",
              fontSize: 16,
              boxShadow: "0 2px 8px #e4f7e7"
            }}
          />
          <button type="submit" disabled={loading} style={{
            background: loading ? "#e4f7e7" : "linear-gradient(90deg, #e4f7e7 60%, #b8c0cc 100%)",
            color: "#1a2236",
            border: "none",
            borderRadius: 9,
            padding: "12px 32px",
            fontSize: 18,
            fontWeight: 700,
            cursor: loading ? "not-allowed" : "pointer",
            boxShadow: "0 2px 8px #b8f8, 0 1px 2px #0002"
          }}>
            {loading ? "Analyzing..." : "Upload & Analyze"}
          </button>
        </form>
        {error && <div className="error" style={{ color: "#ff3b5c", background: "#fbe9ea", borderRadius: 8, padding: 12, margin: "22px 0 0 0", fontWeight: 600, fontSize: 16, textAlign: "center", boxShadow: "0 1px 6px #fbe9ea" }}>{error}</div>}
        {status && (
          <div className="status" style={{ color: statusColor, fontWeight: 700, fontSize: 18, margin: "22px 0 0 0" }}>
            {status}
          </div>
        )}
        {params && (
          <div className="results-container">
            <h4>Analysis Results</h4>
            <table>
              <tbody>
                {paramKeys.map((key) => {
                  const value = params[key] || "";
                  const highlight = isReviewValue(key, value, reviewValues);
                  return (
                    <tr key={key}>
                      <td className="param-key" style={{ color: highlight ? "#d32f2f" : "#1a2236", fontWeight: 600, padding: "8px 16px", letterSpacing: 0.5 }}>{key}</td>
                      <td className={highlight ? "highlight-review" : ""} style={{ padding: "8px 16px" }}>{value || "-"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <footer style={{ marginTop: 48, textAlign: "center", color: "#b8c0cc", fontSize: 15, letterSpacing: 0.3, fontWeight: 600 }}>
          <small>
            <span style={{ color: "#232a36", fontWeight: 400 }}>Your image is only used for analysis and not stored.<br /></span>
            Powered by a multimodal LLM.
          </small>
        </footer>
        {settingsModal}
      </main>
    </div>
  );
}

export default App;
