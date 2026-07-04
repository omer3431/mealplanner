"use client";

import { useRef, useState } from "react";

// Model is loaded lazily and cached across scans within the same page visit.
let cachedModel = null;

async function getModel() {
  if (cachedModel) return cachedModel;
  const tf = await import("@tensorflow/tfjs");
  const mobilenet = await import("@tensorflow-models/mobilenet");
  await tf.ready();
  cachedModel = await mobilenet.load();
  return cachedModel;
}

// ImageNet labels are sometimes verbose ("cheeseburger, hamburger") —
// take the first, cleaner alternative.
function cleanLabel(label) {
  return label.split(",")[0].trim();
}

export default function FoodScanner({ onIdentified }) {
  const fileInputRef = useRef(null);
  const imgRef = useRef(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [status, setStatus] = useState("idle"); // idle | loading-model | classifying | done | error
  const [guesses, setGuesses] = useState([]);

  async function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    setGuesses([]);
    setStatus("loading-model");

    try {
      const model = await getModel();
      setStatus("classifying");

      // Wait for the <img> to actually paint the new src before classifying.
      await new Promise((resolve) => {
        const img = imgRef.current;
        if (img.complete && img.src === url) {
          resolve();
        } else {
          img.onload = resolve;
        }
      });

      const predictions = await model.classify(imgRef.current, 5);
      setGuesses(predictions.map((p) => cleanLabel(p.className)));
      setStatus("done");
    } catch (err) {
      console.error(err);
      setStatus("error");
    }
  }

  function reset() {
    setPreviewUrl(null);
    setGuesses([]);
    setStatus("idle");
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  return (
    <div className="bg-white border border-sage-light/60 rounded-xl p-5 mb-8">
      <div className="flex justify-between items-start mb-3">
        <div>
          <h3 className="font-medium">Scan food</h3>
          <p className="text-xs text-ink/50">
            Identifies the food from a photo. Calories still need to be
            entered — this only guesses the name.
          </p>
        </div>
        {previewUrl && (
          <button onClick={reset} className="text-sm text-ink/50">
            Reset
          </button>
        )}
      </div>

      {!previewUrl ? (
        <label className="inline-block px-4 py-2 bg-sage text-white rounded-plate text-sm font-medium hover:bg-sage-dark transition-colors cursor-pointer">
          Open camera
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFileChange}
            className="hidden"
          />
        </label>
      ) : (
        <div className="flex gap-4 items-start">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            ref={imgRef}
            src={previewUrl}
            alt="Scanned food"
            className="w-24 h-24 object-cover rounded-lg border border-sage-light"
          />
          <div className="flex-1">
            {status === "loading-model" && (
              <p className="text-sm text-ink/50">Loading model...</p>
            )}
            {status === "classifying" && (
              <p className="text-sm text-ink/50">Identifying...</p>
            )}
            {status === "error" && (
              <p className="text-sm text-berry">
                Couldn't identify that photo. Try again.
              </p>
            )}
            {status === "done" && guesses.length > 0 && (
              <>
                <p className="text-sm text-ink/60 mb-2">
                  Does this look right? Pick one:
                </p>
                <div className="flex flex-wrap gap-2">
                  {guesses.map((guess) => (
                    <button
                      key={guess}
                      onClick={() => {
                        onIdentified(guess);
                        reset();
                      }}
                      className="px-3 py-1.5 bg-mango-light text-mango-dark rounded-plate text-sm font-medium hover:bg-mango hover:text-white transition-colors capitalize"
                    >
                      {guess}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
