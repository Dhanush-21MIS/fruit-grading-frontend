import { useEffect, useState } from "react";
import axios from "axios";
import ImageUpload from "./components/ImageUpload";
import PredictionResult from "./components/PredictionResult";
import "./App.css";

const SUPPORTED_FRUITS = [
  "Apple",
  "Banana",
  "Grape",
  "Guava",
  "Lime",
  "Mango",
  "Orange",
  "Pomegranate",
];

const HISTORY_KEY = "fruitgrade_recent_scans";
const MAX_HISTORY = 5;

function loadHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.slice(0, MAX_HISTORY) : [];
  } catch {
    return [];
  }
}

function App() {
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [apiStatus, setApiStatus] = useState("checking");
  const [history, setHistory] = useState(loadHistory);

  const handlePrediction = (data, thumbnail = null) => {
    setPrediction(data);
    if (!data) return;

    const entry = {
      id: Date.now(),
      fruit: data.fruit,
      quality: data.quality,
      confidence: Number(data.fruit_confidence) || 0,
      thumbnail: thumbnail || null,
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    setHistory((prev) => {
      const next = [entry, ...prev].slice(0, MAX_HISTORY);
      try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
      } catch {
        // Ignore quota errors
      }
      return next;
    });
  };

  const handleClearHistory = () => {
    setHistory([]);
    try {
      localStorage.removeItem(HISTORY_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const API_URL =
    import.meta.env.VITE_API_URL || "http://localhost:8000";

  useEffect(() => {
    let cancelled = false;

    axios
      .get(`${API_URL}/health`, { timeout: 15000 })
      .then((res) => {
        if (!cancelled) {
          setApiStatus(res.data?.status === "ok" ? "online" : "offline");
        }
      })
      .catch(() => {
        if (!cancelled) {
          setApiStatus("offline");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [API_URL]);

  const statusLabel =
    apiStatus === "online"
      ? "System Online"
      : apiStatus === "offline"
      ? "System Offline"
      : "Checking Status...";

  const handleNewAnalysis = () => {
    setPrediction(null);
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <div className="app">
      {/* ================= HEADER ================= */}
      <header className="navbar">
        <button
          type="button"
          className="brand"
          onClick={handleNewAnalysis}
          aria-label="Go to homepage"
        >
          <img
            src="/logo.png"
            alt="FruitGrade logo"
            className="brand-icon"
          />

          <div>
            <h1>FruitGrade</h1>
            <p>Deep Learning Fruit Analysis</p>
          </div>
        </button>

        <div className="api-status">
          <span className={`status-dot ${apiStatus}`}></span>
          <span>{statusLabel}</span>
        </div>
      </header>

      {/* ================= MAIN ================= */}
      <main className={`container ${prediction || loading ? "has-results" : ""}`}>

        {/* ================= HERO ================= */}
        {!prediction && !loading && (
          <section className="hero">
            <h2>
              Know Your Fruit.
              <span> Understand Its Quality.</span>
            </h2>

            <div className="supported-fruits" aria-label="Supported fruits">
              <span className="supported-fruits-label">Supported fruits:</span>
              {SUPPORTED_FRUITS.map((fruit) => (
                <span className="fruit-pill" key={fruit}>
                  {fruit}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* ================= WORKSPACE GRID ================= */}
        <div className={`workspace-grid ${prediction || loading ? "split" : "centered"}`}>

          {/* -------- LEFT: UPLOAD SECTION -------- */}
          <section className="workspace">

            <div className="section-heading">
              <div>
                <span className="step-number">01</span>

                <div>
                  <p className="section-label">IMAGE INPUT</p>
                  <h3>{prediction ? "Uploaded Image" : "Upload a Fruit Image"}</h3>
                </div>
              </div>

              <span className="supported-format">
                JPG · PNG
              </span>
            </div>

            <ImageUpload
              onPrediction={handlePrediction}
              onLoading={setLoading}
            />

            {prediction && !loading && (
              <div className="new-analysis-wrapper">
                <button
                  className="new-analysis-button"
                  onClick={handleNewAnalysis}
                >
                  Analyze Another Image
                </button>
              </div>
            )}
          </section>

          {/* -------- RIGHT: LOADING -------- */}
          {loading && (
            <section className="result-section loading-panel">
              <div className="analysis-loading">
                <div className="loader"></div>

                <div className="loading-content">
                  <strong>Analyzing your fruit...</strong>

                  <p>
                    Running three deep learning models and combining
                    their predictions.
                  </p>

                  <div className="model-progress">
                    <span>EfficientNet</span>
                    <span>ConvNeXt</span>
                    <span>Swin Transformer</span>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* -------- RIGHT: RESULTS -------- */}
          {prediction && !loading && (
            <PredictionResult result={prediction} />
          )}

        </div>

        {/* ================= HOW IT WORKS ================= */}
        {!prediction && !loading && (
          <section className="how-it-works">

            <div className="steps">

              <div className="step-card">
                <div className="step-icon">01</div>

                <h4>Upload</h4>

                <p>
                  Select or drop a clear image of the fruit from your device.
                </p>
              </div>

              <div className="step-card">
                <div className="step-icon">02</div>

                <h4>Analyze</h4>

                <p>
                  EfficientNet, ConvNeXt and Swin Transformer analyze the
                  image independently.
                </p>
              </div>

              <div className="step-card">
                <div className="step-icon">03</div>

                <h4>Grade</h4>

                <p>
                  The ensemble combines predictions into the final fruit and
                  quality result.
                </p>
              </div>

            </div>
          </section>
        )}

        {/* ================= RECENT SCANS ================= */}
        {history.length > 0 && (
          <section className="recent-scans">
            <div className="recent-scans-header">
              <div>
                <p className="section-label">RECENT SCANS</p>
                <h3>Last {history.length} prediction{history.length === 1 ? "" : "s"}</h3>
              </div>

              <button
                type="button"
                className="clear-history-button"
                onClick={handleClearHistory}
              >
                Clear
              </button>
            </div>

            <div className="recent-scans-list">
              {history.map((item) => {
                const isUnknown = item.fruit === "Unknown Fruit";
                const qClass =
                  !isUnknown && item.quality
                    ? `badge-${item.quality.toLowerCase()}`
                    : "badge-unknown";

                return (
                  <div className="scan-item" key={item.id}>
                    {item.thumbnail ? (
                      <img
                        src={item.thumbnail}
                        alt={item.fruit}
                        className="scan-thumb"
                      />
                    ) : (
                      <div className="scan-thumb scan-thumb-fallback">FG</div>
                    )}

                    <div className="scan-meta">
                      <strong>{item.fruit}</strong>
                      <span>
                        {item.confidence.toFixed(1)}% · {item.timestamp}
                      </span>
                    </div>

                    <span className={`scan-badge ${qClass}`}>
                      {isUnknown ? "Unknown" : item.quality}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
        )}

      </main>

      {/* ================= FOOTER ================= */}
      <footer className="footer">
        <div>
          <strong>© {new Date().getFullYear()} FruitGrade.</strong>{" "}
          <span>All rights reserved.</span>
        </div>

        <div className="footer-models">
          EfficientNet · ConvNeXt · Swin Transformer
        </div>
      </footer>
    </div>
  );
}

export default App;