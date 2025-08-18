import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { MessagesModel, MessagesOneWay } from "../chrome-api/messages";
import { SummaryType } from "../background/controllers/contextmenus";
import "../styles/globals.css";
import {
  summaryChannel,
  SummaryWindowProps,
} from "../background/controllers/messages";
import { AISummarizer } from "../ai";
import { StorageHandler } from "../background/controllers/storage";

const SummaryWindow: React.FC<SummaryWindowProps> = ({
  text,
  summaryType,
  onClose,
}) => {
  const [summary, setSummary] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const getSummaryLength = (type: SummaryType): string => {
    switch (type) {
      case "short":
        return "as short as possible";
      case "medium":
        return "medium length";
      case "long":
        return "comprehensive and detailed";
      default:
        return "medium length";
    }
  };

  const summarizeText = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const canLoadModel = await AISummarizer.canLoadModel();
      console.log("canLoadModel", canLoadModel);

      const summarizerSettings = await StorageHandler.getSummarizerSettings();

      const summarizer = new AISummarizer(
        await AISummarizer.loadModel({
          type: summarizerSettings?.type ?? "tldr",
          format: summarizerSettings?.format ?? "plain-text",
          length: summarizerSettings?.length ?? "medium",
          sharedContext: summarizerSettings?.sharedContext ?? "",
        })
      );

      // Stream the summary
      setSummary("");
      const stream = summarizer.summarizeStreaming(text, {
        context: summarizerSettings?.context,
      });

      const delay = (ms: number) =>
        new Promise((resolve) => setTimeout(resolve, ms));

      for await (const chunk of stream) {
        setSummary((prev) => prev + chunk);
        await delay(50);
      }

      // summarizer.destroy();
    } catch (err) {
      console.error("Error summarizing text:", err);
      setError(err instanceof Error ? err.message : "Failed to summarize text");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    summarizeText();
  }, [text, summaryType]);

  return (
    <div className="fixed top-0 right-0 z-[10000] max-w-md w-screen h-screen">
      <dialog
        open
        className="bg-white rounded-lg shadow-2xl border border-gray-200 p-4 max-w-lg"
        // style={{ position: "relative" }}
      >
        <div className="p-4 border-b border-gray-200 flex justify-between items-center">
          <h2 className="text-lg font-semibold text-gray-900">
            AI Summary ({summaryType})
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-xl font-bold w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 shadow-lg hover:bg-gray-300 transition-colors duration-200 p-1"
          >
            X
          </button>
        </div>

        <div className="p-4 max-h-80 overflow-y-auto">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <span className="ml-3 text-gray-600">Generating summary...</span>
            </div>
          ) : error ? (
            <div className="text-red-600 p-4 bg-red-50 rounded-lg">
              <p className="font-semibold">Error:</p>
              <p>{error}</p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="text-sm text-gray-500 border-l-4 border-blue-500 pl-3">
                <strong>Original text:</strong> {text.substring(0, 100)}...
              </div>
              <div className="text-gray-800 leading-relaxed max-h-96 overflow-y-scroll p-1">
                {summary}
              </div>
            </div>
          )}
        </div>
      </dialog>
    </div>
  );
};

class SummaryWindowManager {
  private container: HTMLDivElement | null = null;
  private root: any = null;
  static id = "summary-window-container-ai-summary-manager-extension";

  show(text: string, summaryType: SummaryType) {
    this.hide(); // Remove any existing summary window

    // if (document.getElementById(SummaryWindowManager.id)) {
    //   console.log("summary window already exists");
    //   return;
    // }

    this.container = document.createElement("div");
    this.container.id = SummaryWindowManager.id;
    this.container.style.zIndex = "10000";
    document.body.appendChild(this.container);

    this.root = createRoot(this.container);
    this.root.render(
      <SummaryWindow
        text={text}
        summaryType={summaryType}
        onClose={() => this.hide()}
      />
    );
  }

  hide() {
    if (this.root) {
      this.root.unmount();
      this.root = null;
    }
    if (this.container) {
      document.body.removeChild(this.container);
      this.container = null;
    }
  }
}

console.log("summaryWindow.tsx loaded");

const summaryManager = new SummaryWindowManager();

// Set up message listening for ping-pong
MessagesModel.receivePingFromBackground()
  .then(() => main())
  .catch((e) => {
    console.error("Error receiving ping from background:", e);
  });

async function main() {
  console.log("in main");

  // Add global message listener for debugging
  // chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  //   console.log("Global message received in content script:", message);

  //   // Handle summary messages directly
  //   if (message.type === "SUMMARIZE_TEXT") {
  //     console.log("Handling SUMMARIZE_TEXT message directly");
  //     summaryManager.show(message.text, message.summaryType);
  //   }

  //   return false; // Don't consume the message
  // });

  // Set up message listener AFTER ping-pong connection is established
  summaryChannel.listen((message) => {
    console.log("message in summary channel", message);
    // if (message.type === "SUMMARIZE_TEXT") {
    summaryManager.show(message.text, message.summaryType);
    // }
  });

  // Global cleanup
  window.addEventListener("beforeunload", () => {
    summaryManager.hide();
  });
}
