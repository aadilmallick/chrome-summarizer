import React, { useLayoutEffect, useRef, useState } from "react";
import { AILanguageDetector, AITranslator } from "../ai";

const SUPPORTED_LANGUAGES = [
  { code: "en", name: "English" },
  { code: "es", name: "Spanish" },
  { code: "fr", name: "French" },
  { code: "de", name: "German" },
  { code: "it", name: "Italian" },
  { code: "pt", name: "Portuguese" },
  { code: "ru", name: "Russian" },
  { code: "ja", name: "Japanese" },
  { code: "ko", name: "Korean" },
  { code: "zh", name: "Chinese (Simplified)" },
  { code: "zh-TW", name: "Chinese (Traditional)" },
  { code: "ar", name: "Arabic" },
  { code: "hi", name: "Hindi" },
  { code: "tr", name: "Turkish" },
  { code: "pl", name: "Polish" },
  { code: "nl", name: "Dutch" },
  { code: "sv", name: "Swedish" },
  { code: "da", name: "Danish" },
  { code: "no", name: "Norwegian" },
  { code: "fi", name: "Finnish" },
];

export const TranslatorModel = () => {
  const [inputText, setInputText] = useState("");
  const [translation, setTranslation] = useState("");
  const [detectedLanguage, setDetectedLanguage] = useState<string>("");
  const [targetLanguage, setTargetLanguage] = useState("en");
  const [isTranslating, setIsTranslating] = useState(false);
  const [translationError, setTranslationError] = useState<string | null>(null);
  const translatorRef = useRef<AITranslator | null>(null);
  const languageDetectorRef = useRef<AILanguageDetector | null>(null);

  async function translateText() {
    if (!inputText.trim()) {
      setTranslationError("Please enter some text to translate");
      return;
    }

    setIsTranslating(true);
    setTranslationError(null);
    setTranslation("");
    setDetectedLanguage("");

    try {
      // First, detect the language
      const canLoadDetector = await AILanguageDetector.canLoadModel();
      if (!canLoadDetector) {
        throw new Error("Language Detector is not available in this browser");
      }

      if (!languageDetectorRef.current) {
        const detector = await AILanguageDetector.loadDetector();
        languageDetectorRef.current = new AILanguageDetector(detector);
      }

      const mostLikelyLanguage =
        await languageDetectorRef.current.getMostLikelyLanguage(inputText);
      const sourceLanguage = mostLikelyLanguage.detectedLanguage;
      setDetectedLanguage(sourceLanguage);

      // Check if we're translating to the same language
      if (sourceLanguage === targetLanguage) {
        setTranslationError(
          `Source and target languages are the same (${sourceLanguage}). Please choose a different target language.`
        );
        return;
      }

      // Then, translate the text
      const canLoadTranslator = await AITranslator.canLoadModel({
        sourceLanguage: sourceLanguage,
        targetLanguage: targetLanguage,
      });
      if (!canLoadTranslator) {
        throw new Error("AI Translator is not available in this browser");
      }

      const translator = await AITranslator.loadTranslator({
        sourceLanguage: sourceLanguage,
        targetLanguage: targetLanguage,
      });

      const translatorInstance = new AITranslator(translator);
      const result = await translatorInstance.translate(inputText);
      setTranslation(result);
    } catch (error) {
      console.error("Error translating text:", error);
      setTranslationError(
        error instanceof Error ? error.message : "Failed to translate text"
      );
    } finally {
      setIsTranslating(false);
    }
  }

  const getLanguageName = (code: string) => {
    const language = SUPPORTED_LANGUAGES.find((lang) => lang.code === code);
    return language ? language.name : code.toUpperCase();
  };

  return (
    <div className="space-y-4 p-4 border-2 border-gray-300 rounded-md">
      <h2 className="text-xl font-semibold text-center">AI Translator</h2>

      {/* Translation Configuration */}
      <div className="grid grid-cols-1 gap-4">
        <div>
          <label
            htmlFor="targetLanguage"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Target Language:
          </label>
          <select
            id="targetLanguage"
            className="w-full border-2 border-gray-300 rounded-md p-2"
            value={targetLanguage}
            onChange={(e) => setTargetLanguage(e.target.value)}
          >
            {SUPPORTED_LANGUAGES.map((language) => (
              <option key={language.code} value={language.code}>
                {language.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Text Translation Section */}
      <div className="border-t-2 border-gray-200 pt-4 mt-6">
        <h3 className="text-lg font-semibold text-center mb-4">
          Text Translation
        </h3>

        <div className="space-y-4">
          <div>
            <label
              htmlFor="inputText"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Text to Translate:
            </label>
            <textarea
              id="inputText"
              className="w-full border-2 border-gray-300 rounded-md p-2 h-32 resize-vertical"
              placeholder="Paste your text here to translate..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
            />
          </div>

          {detectedLanguage && (
            <div className="text-sm text-gray-600 bg-blue-50 p-2 rounded-md border border-blue-200">
              <strong>Detected Source Language:</strong>{" "}
              {getLanguageName(detectedLanguage)} ({detectedLanguage})
            </div>
          )}

          <button
            className="w-full bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={translateText}
            disabled={isTranslating || !inputText.trim()}
          >
            {isTranslating
              ? "Translating..."
              : `Translate to ${getLanguageName(targetLanguage)}`}
          </button>

          {translationError && (
            <div className="text-red-600 p-3 bg-red-50 rounded-lg border border-red-200">
              <p className="font-semibold">Error:</p>
              <p>{translationError}</p>
            </div>
          )}

          {translation && (
            <div className="border-2 border-green-200 rounded-md p-3 bg-green-50">
              <h4 className="font-semibold text-green-800 mb-2">
                Translation ({getLanguageName(targetLanguage)}):
              </h4>
              <div className="text-gray-800 leading-relaxed max-h-48 overflow-y-auto">
                {translation}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
