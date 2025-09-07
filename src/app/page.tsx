"use client";

import { useState } from "react";

interface Prediction {
  x: number;
  y: number;
  width: number;
  height: number;
  confidence: number;
  class: string;
}

export default function Page() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setPreview(URL.createObjectURL(e.target.files[0]));
      setPredictions([]);
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setLoading(true);
    setPredictions([]);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/roboflow", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      console.log("Roboflow response:", data);

      if (data.predictions) {
        setPredictions(data.predictions);
      }
    } catch (err) {
      console.error("Upload error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-100 flex flex-col items-center py-10 px-4">
      <div className="w-full max-w-6xl bg-white rounded-2xl shadow-lg p-8">
        <h1 className="text-3xl font-bold text-center text-blue-700 mb-6">
          🩺 Retina Detection
        </h1>

        {/* Upload Area */}
        <div className="flex flex-col items-center gap-4 border-2 border-dashed border-gray-300 rounded-xl p-6 bg-gray-50">
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="text-sm text-gray-600"
          />
          <button
            onClick={handleUpload}
            disabled={!file || loading}
            className="px-6 py-2 bg-blue-600 text-white font-semibold rounded-lg shadow hover:bg-blue-700 transition disabled:opacity-50"
          >
            {loading ? "🔄 Mendeteksi..." : "🚀 Mulai Deteksi"}
          </button>
        </div>

        {/* Preview + Hasil */}
        {preview && (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Image + Bounding Box */}
            <div className="relative max-h-[500px] overflow-hidden rounded-lg border bg-gray-100">
              <img
                src={preview}
                alt="uploaded retina"
                className="w-full h-auto object-contain"
              />

              {predictions.length > 0 ? (
                predictions.map((pred, idx) => (
                  <div
                    key={idx}
                    className="absolute border-2 border-red-500 rounded bg-red-500/20"
                    style={{
                      left: pred.x - pred.width / 2,
                      top: pred.y - pred.height / 2,
                      width: pred.width,
                      height: pred.height,
                    }}
                  >
                    <span className="absolute -top-6 left-0 bg-red-600 text-white text-xs px-2 py-0.5 rounded shadow">
                      {pred.class} ({(pred.confidence * 100).toFixed(1)}%)
                    </span>
                  </div>
                ))
              ) : (
                <p className="absolute bottom-4 left-4 bg-gray-800 text-white text-sm px-3 py-1 rounded shadow">
                  ⚠️ Tidak ada deteksi pada gambar ini
                </p>
              )}
            </div>

            {/* Prediction List */}
            <div className="bg-gray-50 rounded-lg shadow-inner p-4">
              <h2 className="text-lg font-semibold text-gray-700 mb-3">
                📋 Hasil Deteksi
              </h2>
              {predictions.length > 0 ? (
                <ul className="space-y-3">
                  {predictions.map((pred, idx) => (
                    <li
                      key={idx}
                      className="p-3 bg-white border rounded-lg shadow-sm flex justify-between items-center"
                    >
                      <span className="font-medium text-gray-700 capitalize">
                        {pred.class}
                      </span>
                      <span className="text-sm font-semibold text-red-600">
                        {(pred.confidence * 100).toFixed(1)}%
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-gray-500 italic">
                  Belum ada hasil terdeteksi.
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
