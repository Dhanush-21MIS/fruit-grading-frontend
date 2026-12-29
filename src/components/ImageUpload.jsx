import { useRef, useState } from "react";
import axios from "axios";

const SAMPLE_IMAGES = [
  { name: "Apple", src: "/samples/apple.jpg" },
  { name: "Banana", src: "/samples/banana.jpg" },
  { name: "Mango", src: "/samples/mango.jpg" },
  { name: "Orange", src: "/samples/orange.jpg" },
];

function createThumbnail(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 96;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        const scale = Math.max(size / img.width, size / img.height);
        const w = img.width * scale;
        const h = img.height * scale;
        ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
        resolve(canvas.toDataURL("image/jpeg", 0.72));
      };
      img.onerror = () => resolve(null);
      img.src = reader.result;
    };
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(file);
  });
}

function ImageUpload({ onPrediction, onLoading }) {
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState("");
  const [isPredicting, setIsPredicting] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef(null);

  // Production backend URL from Vite environment variable.
  // Falls back to localhost when running the frontend locally.
  const API_URL =
    import.meta.env.VITE_API_URL ||
    "http://localhost:8000";

  const validateAndSetFile = (file) => {
    if (!file) return;

    // Validate image type
    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      return;
    }

    // Maximum file size: 10 MB
    const maxSize = 10 * 1024 * 1024;

    if (file.size > maxSize) {
      setError("Image size must be less than 10 MB.");
      return;
    }

    // Release previous preview URL
    if (preview) {
      URL.revokeObjectURL(preview);
    }

    setError("");
    setImage(file);
    setPreview(URL.createObjectURL(file));

    onPrediction(null);
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    validateAndSetFile(file);
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (!isPredicting && !isDragging) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setIsDragging(false);
    }
  };

  const handleDrop = (event) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);

    if (isPredicting) return;

    const file = event.dataTransfer?.files?.[0];
    validateAndSetFile(file);
  };

  const handlePredict = async (fileOverride) => {
    const targetFile = fileOverride || image;

    if (!targetFile) {
      setError("Please select an image first.");
      return;
    }

    if (isPredicting) return;

    setError("");
    setIsPredicting(true);
    onLoading(true);

    const formData = new FormData();

    // FastAPI expects the field name "file"
    formData.append("file", targetFile);

    try {
      const thumbnailPromise = createThumbnail(targetFile);

      const response = await axios.post(
        `${API_URL}/predict`,
        formData,
        {
          headers: {
            Accept: "application/json",
          },

          // Render may take some time because the three models
          // are loaded sequentially on CPU.
          timeout: 120000,
        }
      );

      if (!response.data) {
        throw new Error(
          "Backend returned an empty response."
        );
      }

      const thumbnail = await thumbnailPromise;
      onPrediction(response.data, thumbnail);

    } catch (err) {
      console.error("Prediction error:", err);

      if (err.response) {
        const detail =
          err.response.data?.detail;

        setError(
          detail ||
          `Prediction failed. Server returned ${err.response.status}.`
        );

      } else if (err.code === "ECONNABORTED") {
        setError(
          "Prediction is taking too long. Please try again."
        );

      } else if (err.request) {
        setError(
          "No response received from the backend. Please check the backend and try again."
        );

      } else {
        setError(
          `Request error: ${err.message}`
        );
      }

      onPrediction(null);

    } finally {
      setIsPredicting(false);
      onLoading(false);
    }
  };

  const handleRemove = () => {
    if (preview) {
      URL.revokeObjectURL(preview);
    }

    setImage(null);
    setPreview(null);
    setError("");

    onPrediction(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSampleSelect = async (sample) => {
    if (isPredicting) return;

    try {
      setError("");
      const res = await fetch(sample.src);
      if (!res.ok) throw new Error("Unable to load sample image.");
      const blob = await res.blob();
      const file = new File(
        [blob],
        `${sample.name.toLowerCase()}.jpg`,
        { type: blob.type || "image/jpeg" }
      );
      validateAndSetFile(file);
      await handlePredict(file);
    } catch (err) {
      setError(err.message || "Unable to load sample image.");
    }
  };

  const openFileSelector = () => {
    if (!isPredicting) {
      fileInputRef.current?.click();
    }
  };

  return (
    <div className="upload-section">

      {/* ================================
          IMAGE UPLOAD BOX
      ================================= */}

      <div
        className={`upload-box ${
          preview ? "has-preview" : ""
        } ${isDragging ? "dragging" : ""}`}
        onClick={openFileSelector}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >

        {preview ? (
          <div className="image-preview-container">

            <img
              src={preview}
              alt="Selected fruit"
              className="image-preview"
            />

            <div className="preview-overlay">
              <span>
                Click to change image
              </span>
            </div>

          </div>
        ) : (
          <div className="upload-content">

            <div className="upload-icon">
              ↑
            </div>

            <h3>
              Drop your fruit image here
            </h3>

            <p>
              Or click to browse your device
            </p>

            <span>
              Supports JPG, JPEG and PNG · Maximum 10 MB
            </span>

          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/jpg"
          onChange={handleFileChange}
          hidden
        />

      </div>

      {/* ================================
          ERROR MESSAGE
      ================================= */}

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {/* ================================
          ACTION BUTTONS
      ================================= */}

      {image && (
        <div className="upload-actions">

          <button
            type="button"
            className="predict-button"
            onClick={(event) => {
              event.stopPropagation();
              handlePredict();
            }}
            disabled={isPredicting}
          >
            {isPredicting
              ? "Analyzing..."
              : "Analyze Fruit"}
          </button>

          <button
            type="button"
            className="remove-button"
            onClick={(event) => {
              event.stopPropagation();
              handleRemove();
            }}
            disabled={isPredicting}
          >
            Remove
          </button>

        </div>
      )}

      {/* ================================
          ONE-CLICK SAMPLE IMAGES
      ================================= */}

      <div className="sample-strip">
        <span className="sample-strip-label">Or try a sample</span>
        <div className="sample-list">
          {SAMPLE_IMAGES.map((sample) => (
            <button
              type="button"
              key={sample.name}
              className="sample-item"
              onClick={() => handleSampleSelect(sample)}
              disabled={isPredicting}
              title={`Test with ${sample.name}`}
            >
              <img src={sample.src} alt={sample.name} />
              <span>{sample.name}</span>
            </button>
          ))}
        </div>
      </div>

    </div>
  );
}

export default ImageUpload;