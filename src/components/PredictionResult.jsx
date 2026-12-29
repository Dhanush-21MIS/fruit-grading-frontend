import ModelResults from "./ModelResults";

function PredictionResult({ result }) {
  if (!result) return null;

  const isUnknown = result.fruit === "Unknown Fruit";

  const fruitConfidence = Math.min(
    Math.max(Number(result.fruit_confidence) || 0, 0),
    100
  );

  const qualityConfidence = Math.min(
    Math.max(Number(result.quality_confidence) || 0, 0),
    100
  );

  const qualityKey = result.quality
    ? result.quality.toLowerCase()
    : "";

  const qualityClass =
    qualityKey === "good" || qualityKey === "mixed" || qualityKey === "bad"
      ? `quality-${qualityKey}`
      : "";

  const agreementText = result.model_disagreement
    ? "Models have different predictions"
    : "All models agree on the fruit";

  return (
    <section className="result-section">

      {/* ================================
          RESULT HEADER
      ================================= */}

      <div className="result-header">
        <div>
          <p className="section-label">02 ANALYSIS RESULT</p>
          <h2>Prediction Complete</h2>
        </div>

        <div className="result-status">
          {isUnknown
            ? "Unable to identify fruit"
            : result.model_disagreement
            ? "Model disagreement"
            : "Models agree"}
        </div>
      </div>


      {/* ================================
          TOP SUMMARY ROW: FRUIT + QUALITY
      ================================= */}

      <div className={`summary-grid ${isUnknown ? "single" : ""}`}>

        <div className="main-result-card">

          <div className="result-main-info">
            <span className="result-label">
              DETECTED FRUIT
            </span>

            <h1>{result.fruit}</h1>

            <p>
              {isUnknown
                ? "The image could not be confidently identified as one of the supported fruits."
                : agreementText}
            </p>
          </div>

          <div className="confidence-block">
            <div className="confidence-row">
              <span>Confidence</span>
              <strong>{fruitConfidence.toFixed(1)}%</strong>
            </div>

            <div className="confidence-bar">
              <div
                className="confidence-fill"
                style={{
                  width: `${fruitConfidence}%`,
                }}
              />
            </div>
          </div>

        </div>


        {!isUnknown && (
          <div className={`quality-result ${qualityClass}`}>

            <div className="quality-main-info">
              <span className="result-label">
                QUALITY GRADE
              </span>

              <h3>
                {result.quality
                  ? result.quality.charAt(0).toUpperCase() +
                    result.quality.slice(1)
                  : "—"}
              </h3>
            </div>

            <div className="confidence-block">
              <div className="confidence-row">
                <span>Confidence</span>
                <strong>{qualityConfidence.toFixed(1)}%</strong>
              </div>

              <div className="confidence-bar">
                <div
                  className="confidence-fill"
                  style={{
                    width: `${qualityConfidence}%`,
                  }}
                />
              </div>
            </div>

          </div>
        )}

      </div>


      {/* =====================================
          UNKNOWN FRUIT MESSAGE
      ====================================== */}

      {isUnknown && (
        <div className="unknown-result">

          <div className="unknown-result-icon">!</div>

          <div>
            <strong>
              No supported fruit identified
            </strong>

            <p>
              Please upload a clear image of one of the
              supported fruits:
              <strong>
                {" "}
                Apple, Banana, Grape, Guava, Lime, Mango,
                Orange or Pomegranate.
              </strong>
            </p>
          </div>

        </div>
      )}


      {/* =====================================
          MODEL BREAKDOWN
          ONLY FOR VALID FRUIT
      ====================================== */}

      {!isUnknown && (
        <ModelResults
          predictions={result.individual_predictions}
        />
      )}


      {/* =====================================
          ADVANCED ANALYSIS
          ONLY FOR VALID FRUIT
      ====================================== */}

      {!isUnknown && (
        <div className="advanced-analysis">

          <p className="section-label">
            ADVANCED ANALYSIS
          </p>

          <div className="advanced-grid">

            <div>
              <span>Best Model</span>
              <strong>
                {result.best_model || "—"}
              </strong>
            </div>

            <div>
              <span>Entropy</span>
              <strong>
                {result.entropy ?? "—"}
              </strong>
            </div>

            <div>
              <span>Model Agreement</span>
              <strong>
                {result.model_disagreement
                  ? "Disagreement"
                  : "Agreement"}
              </strong>
            </div>

            <div>
              <span>Processing Time</span>
              <strong>
                {result.time_taken_seconds
                  ? `${result.time_taken_seconds}s`
                  : "—"}
              </strong>
            </div>

          </div>

        </div>
      )}

    </section>
  );
}

export default PredictionResult;