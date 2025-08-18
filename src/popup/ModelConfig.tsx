import React, {
  useActionState,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { useObjectState } from "../utils/ReactUtils";
import {
  StorageHandler,
  SummarizerSettings,
} from "../background/controllers/storage";
import { AISummarizer } from "../ai";

export const ModelConfig = () => {
  const modelOptionsRef = useRef<SummarizerSettings>({
    sharedContext: "",
    type: "tldr",
    format: "plain-text",
    length: "medium",
    context: "",
  });
  const [shouldRerender, setShouldRerender] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [inputText, setInputText] = useState("");
  const [summary, setSummary] = useState("");
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [summaryError, setSummaryError] = useState<string | null>(null);
  const summarizerModelRef = useRef<AISummarizer | null>(null);

  async function saveModel() {
    setIsSaving(true);
    await StorageHandler.setSummarizerSettings(modelOptionsRef.current);
    summarizerModelRef.current = new AISummarizer(
      await AISummarizer.loadModel({
        type: modelOptionsRef.current.type,
        format: modelOptionsRef.current.format,
        length: modelOptionsRef.current.length,
        sharedContext: modelOptionsRef.current.sharedContext,
      })
    );
    setIsSaving(false);
  }

  async function summarizeText() {
    if (!inputText.trim()) {
      setSummaryError("Please enter some text to summarize");
      return;
    }

    setIsSummarizing(true);
    setSummaryError(null);
    setSummary("");

    try {
      const canLoadModel = await AISummarizer.canLoadModel();
      if (!canLoadModel) {
        throw new Error("AI Summarizer is not available in this browser");
      }

      const settings = modelOptionsRef.current;
      const summarizer = new AISummarizer(
        await AISummarizer.loadModel({
          type: settings.type,
          format: settings.format,
          length: settings.length,
          sharedContext: settings.sharedContext,
        })
      );

      const textIsLong = inputText.length > 3000;
      if (textIsLong) {
        const summary = await summarizer.summarizeInChunks(inputText, {
          context: settings.context,
        });
        setSummary(summary);
      } else {
        const summary = await summarizer.summarize(inputText, {
          context: settings.context,
        });

        setSummary(summary);
      }
    } catch (error) {
      console.error("Error summarizing text:", error);
      setSummaryError(
        error instanceof Error ? error.message : "Failed to summarize text"
      );
    } finally {
      setIsSummarizing(false);
    }
  }

  useLayoutEffect(() => {
    async function initModelOptionsFromStorage() {
      const settings = await StorageHandler.getSummarizerSettings();
      if (settings) {
        modelOptionsRef.current = settings;
      }
    }

    initModelOptionsFromStorage().then(() => {
      setShouldRerender(true);
    });
  }, []);
  return (
    <div className="space-y-4 p-4 border-2 border-gray-300 rounded-md">
      <h2 className="text-xl font-semibold text-center">Model Configuration</h2>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="format"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Format:
          </label>
          <select
            id="format"
            className="w-full border-2 border-gray-300 rounded-md p-2"
            defaultValue={modelOptionsRef.current.format}
            onChange={(e) => {
              modelOptionsRef.current.format = e.target.value as any;
            }}
          >
            <option value="markdown">Markdown</option>
            <option value="plain-text">Plain Text</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="type"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Type:
          </label>
          <select
            id="type"
            className="w-full border-2 border-gray-300 rounded-md p-2"
            defaultValue={modelOptionsRef.current.type}
            onChange={(e) => {
              modelOptionsRef.current.type = e.target.value as any;
            }}
          >
            <option value="key-points">Key Points</option>
            <option value="tldr">TL;DR</option>
            <option value="teaser">Teaser</option>
            <option value="headline">Headline</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="length"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Length:
          </label>
          <select
            id="length"
            className="w-full border-2 border-gray-300 rounded-md p-2"
            defaultValue={modelOptionsRef.current.length}
            onChange={(e) => {
              modelOptionsRef.current.length = e.target.value as any;
            }}
          >
            <option value="short">Short</option>
            <option value="medium">Medium</option>
            <option value="long">Long</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="saveModel"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Action:
          </label>
          <button
            id="saveModel"
            className="w-full bg-green-500 text-white px-4 py-2 rounded-md hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={saveModel}
            disabled={isSaving}
          >
            {isSaving ? "Saving..." : "Save Model"}
          </button>
        </div>
      </div>

      <div>
        <label
          htmlFor="systemPrompt"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          System Prompt:
        </label>
        <input
          type="text"
          id="systemPrompt"
          className="w-full border-2 border-gray-300 rounded-md p-2"
          placeholder="Enter system prompt for the model..."
          defaultValue={modelOptionsRef.current.sharedContext}
          onChange={(e) => {
            modelOptionsRef.current.sharedContext = e.target.value;
          }}
        />
      </div>

      <div>
        <label
          htmlFor="context"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Context:
        </label>
        <input
          type="text"
          id="context"
          className="w-full border-2 border-gray-300 rounded-md p-2"
          placeholder="Enter context for summarization..."
          defaultValue={modelOptionsRef.current.context}
          onChange={(e) => {
            modelOptionsRef.current.context = e.target.value;
          }}
        />
      </div>

      {/* Text Summarization Section */}
      <div className="border-t-2 border-gray-200 pt-4 mt-6">
        <h3 className="text-lg font-semibold text-center mb-4">
          Test Summarization
        </h3>

        <div className="space-y-4">
          <div>
            <label
              htmlFor="inputText"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Text to Summarize:
            </label>
            <textarea
              id="inputText"
              className="w-full border-2 border-gray-300 rounded-md p-2 h-32 resize-vertical"
              placeholder="Paste your text here to get a summary..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
            />
          </div>

          <button
            className="w-full bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={summarizeText}
            disabled={isSummarizing || !inputText.trim()}
          >
            {isSummarizing ? "Summarizing..." : "Summarize Text"}
          </button>

          {summaryError && (
            <div className="text-red-600 p-3 bg-red-50 rounded-lg border border-red-200">
              <p className="font-semibold">Error:</p>
              <p>{summaryError}</p>
            </div>
          )}

          {summary && (
            <div className="border-2 border-green-200 rounded-md p-3 bg-green-50">
              <h4 className="font-semibold text-green-800 mb-2">Summary:</h4>
              <div className="text-gray-800 leading-relaxed max-h-48 overflow-y-auto">
                {summary}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
