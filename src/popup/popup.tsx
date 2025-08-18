import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "../styles/globals.css";
import "./popup.css";
import { Button } from "@/components/ui/button";
import { ModelConfig } from "./ModelConfig";
import { AISummarizer } from "../ai";
import { TranslatorModel } from "./TranslatorModel";

const App: React.FC<{}> = () => {
  const [aiAvailable, setAiAvailable] = useState<boolean | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [currentTab, setCurrentTab] = useState<"summarizer" | "translator">(
    "summarizer"
  );

  const checkAiAvailability = async () => {
    setIsChecking(true);
    const { canLoad, failureReasons } = await AISummarizer.canLoadModel();
    console.log("canLoad", canLoad);
    console.log("failureReasons", failureReasons);
    console.log("ismODELavailable", await AISummarizer.isModelAvailable());
    try {
      // TODO: Check if AI summarizer is available in the current context
      setAiAvailable(canLoad);
    } catch (error) {
      console.error("Error checking AI availability:", error);
      setAiAvailable(false);
    } finally {
      setErrorMessage(failureReasons.join(", "));
      setIsChecking(false);
    }
  };

  // useEffect(() => {
  //   checkAiAvailability();
  // }, []);

  return (
    <>
      <section className="p-4 bg-gray-900 text-white">
        <h1 className="text-xl font-bold mb-4">AI Text Summarizer</h1>

        <div className="space-y-4">
          <div className="bg-gray-800 p-3 rounded-lg">
            <h2 className="font-semibold mb-2">AI Availability Status</h2>
            {isChecking ? (
              <p className="text-yellow-400">Checking AI availability...</p>
            ) : aiAvailable === null ? (
              <p className="text-gray-400">Unknown</p>
            ) : aiAvailable ? (
              <p className="text-green-400">✅ AI Summarizer is available</p>
            ) : (
              <p className="text-red-400">❌ AI Summarizer is not available</p>
            )}
          </div>

          <div className="bg-gray-800 p-3 rounded-lg">
            <h2 className="font-semibold mb-2">How to use:</h2>
            <ol className="text-sm space-y-1">
              <li>1. Select text on any webpage</li>
              <li>2. Right-click and choose "Summarize with AI"</li>
              <li>3. Pick your preferred summary length</li>
              <li>4. View the AI-generated summary</li>
            </ol>
          </div>

          {errorMessage && (
            <div className="bg-gray-800 p-3 rounded-lg">
              <h2 className="font-semibold mb-2">Error Message</h2>
              <p className="text-red-400">{errorMessage}</p>
            </div>
          )}

          <Button
            onClick={checkAiAvailability}
            disabled={isChecking}
            className="w-full bg-blue-600 hover:bg-blue-700"
          >
            {isChecking ? "Checking..." : "Refresh AI Status"}
          </Button>
        </div>
      </section>
      <section className="border-b border-gray-700">
        <div className="flex">
          <button
            onClick={() => setCurrentTab("summarizer")}
            className={`flex-1 py-3 px-4 text-center font-medium transition-colors ${
              currentTab === "summarizer"
                ? "bg-blue-600 text-white border-b-2 border-blue-400"
                : "bg-gray-800 text-gray-300 hover:bg-gray-700"
            }`}
          >
            Summarizer
          </button>
          <button
            onClick={() => setCurrentTab("translator")}
            className={`flex-1 py-3 px-4 text-center font-medium transition-colors ${
              currentTab === "translator"
                ? "bg-blue-600 text-white border-b-2 border-blue-400"
                : "bg-gray-800 text-gray-300 hover:bg-gray-700"
            }`}
          >
            Translator
          </button>
        </div>
      </section>
      {currentTab === "summarizer" ? <ModelConfig /> : <TranslatorModel />}
    </>
  );
};

const container = document.createElement("div");
document.body.appendChild(container);
const root = createRoot(container);
root.render(<App />);
