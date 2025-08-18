/**
 * Chrome AI Summarizer API Type Definitions
 * Based on: https://developer.chrome.com/docs/ai/summarizer-api
 * Available from Chrome 138 stable
 */

/**
 * Chrome AI Language Detector API Type Definitions
 * Based on: https://developer.chrome.com/docs/ai/language-detection
 * Available from Chrome 138 stable
 */

/**
 * Chrome AI Translator API Type Definitions
 * Based on: https://developer.chrome.com/docs/ai/translator-api
 * Available from Chrome 138 stable
 */

// declare global {
interface Window {
  Summarizer: typeof Summarizer;
  LanguageDetector: typeof LanguageDetector;
  Translator: typeof Translator;
}
// }

/**
 * Represents the availability status of the Summarizer API
 */
type SummarizerAvailability = "unavailable" | "downloadable" | "available";

/**
 * Represents the availability status of the Language Detector API
 */
type LanguageDetectorAvailability =
  | "unavailable"
  | "downloadable"
  | "available";

/**
 * Represents the availability status of the Translator API
 */
type TranslatorAvailability = "unavailable" | "downloadable" | "available";

/**
 * Represents the type of summarization to generate
 */
type SummarizerType = "key-points" | "tldr" | "teaser" | "headline";

/**
 * Represents the format of the generated summary
 */
type SummarizerFormat = "markdown" | "plain-text";

/**
 * Represents the length of the generated summary
 */
type SummarizerLength = "short" | "medium" | "long";

/**
 * Represents a detected language with confidence score
 */
interface DetectedLanguage {
  /**
   * The detected language code (e.g., 'en', 'de', 'fr')
   */
  detectedLanguage: string;

  /**
   * Confidence level between 0.0 (lowest) and 1.0 (highest)
   */
  confidence: number;
}

/**
 * Options for creating a Summarizer instance
 */
interface SummarizerOptions {
  /**
   * Additional shared context that can help the summarizer
   */
  sharedContext?: string;

  /**
   * The type of the summarization
   * @default 'key-points'
   */
  type?: SummarizerType;

  /**
   * The format of the summarization
   * @default 'markdown'
   */
  format?: SummarizerFormat;

  /**
   * The length of the summarization
   * @default 'medium'
   */
  length?: SummarizerLength;

  /**
   * Monitor function for download progress and other events
   */
  monitor?: (monitor: SummarizerMonitor) => void;
}

/**
 * Options for creating a Language Detector instance
 */
interface LanguageDetectorOptions {
  /**
   * Monitor function for download progress and other events
   */
  monitor?: (monitor: LanguageDetectorMonitor) => void;
}

/**
 * Options for creating a Translator instance
 */
interface TranslatorOptions {
  /**
   * The source language code (BCP 47 format, e.g., 'en', 'es', 'fr')
   */
  sourceLanguage: string;

  /**
   * The target language code (BCP 47 format, e.g., 'en', 'es', 'fr')
   */
  targetLanguage: string;

  /**
   * Monitor function for download progress and other events
   */
  monitor?: (monitor: TranslatorMonitor) => void;
}

/**
 * Options for checking Translator availability for specific language pairs
 */
interface TranslatorAvailabilityOptions {
  /**
   * The source language code (BCP 47 format)
   */
  sourceLanguage: string;

  /**
   * The target language code (BCP 47 format)
   */
  targetLanguage: string;
}

/**
 * Context options for summarization
 */
interface SummarizerContext {
  /**
   * Background details that might improve the summarization
   */
  context?: string;
}

/**
 * Monitor interface for tracking summarizer events
 */
interface SummarizerMonitor {
  /**
   * Add event listener for download progress
   */
  addEventListener(
    type: "downloadprogress",
    listener: (event: SummarizerDownloadProgressEvent) => void
  ): void;

  /**
   * Remove event listener
   */
  removeEventListener(
    type: "downloadprogress",
    listener: (event: SummarizerDownloadProgressEvent) => void
  ): void;
}

/**
 * Monitor interface for tracking language detector events
 */
interface LanguageDetectorMonitor {
  /**
   * Add event listener for download progress
   */
  addEventListener(
    type: "downloadprogress",
    listener: (event: LanguageDetectorDownloadProgressEvent) => void
  ): void;

  /**
   * Remove event listener
   */
  removeEventListener(
    type: "downloadprogress",
    listener: (event: LanguageDetectorDownloadProgressEvent) => void
  ): void;
}

/**
 * Monitor interface for tracking translator events
 */
interface TranslatorMonitor {
  /**
   * Add event listener for download progress
   */
  addEventListener(
    type: "downloadprogress",
    listener: (event: TranslatorDownloadProgressEvent) => void
  ): void;

  /**
   * Remove event listener
   */
  removeEventListener(
    type: "downloadprogress",
    listener: (event: TranslatorDownloadProgressEvent) => void
  ): void;
}

/**
 * Download progress event for summarizer
 */
interface SummarizerDownloadProgressEvent {
  /**
   * The amount of data loaded (0-1)
   */
  loaded: number;
}

/**
 * Download progress event for language detector
 */
interface LanguageDetectorDownloadProgressEvent {
  /**
   * The amount of data loaded (0-1)
   */
  loaded: number;
}

/**
 * Download progress event for translator
 */
interface TranslatorDownloadProgressEvent {
  /**
   * The amount of data loaded (0-1)
   */
  loaded: number;
}

/**
 * Main Summarizer class interface
 */
interface Summarizer {
  /**
   * Check the availability of the Summarizer API
   * @returns Promise that resolves to the availability status
   */
  availability(): Promise<SummarizerAvailability>;

  /**
   * Create a new Summarizer instance
   * @param options Configuration options for the summarizer
   * @returns Promise that resolves to a SummarizerInstance
   */
  create(options?: SummarizerOptions): Promise<SummarizerInstance>;
}

/**
 * Main Language Detector class interface
 */
interface LanguageDetector {
  /**
   * Check the availability of the Language Detector API
   * @returns Promise that resolves to the availability status
   */
  availability(): Promise<LanguageDetectorAvailability>;

  /**
   * Create a new Language Detector instance
   * @param options Configuration options for the language detector
   * @returns Promise that resolves to a LanguageDetectorInstance
   */
  create(options?: LanguageDetectorOptions): Promise<LanguageDetectorInstance>;
}

/**
 * Main Translator class interface
 */
interface Translator {
  /**
   * Check the availability of the Translator API
   * @returns Promise that resolves to the availability status
   */
  availability(): Promise<TranslatorAvailability>;

  /**
   * Check the availability of the Translator API for specific language pairs
   * @param options Language pair options
   * @returns Promise that resolves to the availability status
   */
  availability(
    options: TranslatorAvailabilityOptions
  ): Promise<TranslatorAvailability>;

  /**
   * Create a new Translator instance
   * @param options Configuration options for the translator
   * @returns Promise that resolves to a TranslatorInstance
   */
  create(options: TranslatorOptions): Promise<TranslatorInstance>;
}

/**
 * Instance of a Summarizer with specific configuration
 */
interface SummarizerInstance {
  /**
   * Generate a batch summary of the provided text
   * @param text The text to summarize
   * @param context Optional context to improve summarization
   * @returns Promise that resolves to the generated summary
   */
  summarize(text: string, context?: SummarizerContext): Promise<string>;

  /**
   * Generate a streaming summary of the provided text
   * @param text The text to summarize
   * @param context Optional context to improve summarization
   * @returns AsyncIterable that yields summary chunks
   */
  summarizeStreaming(
    text: string,
    context?: SummarizerContext
  ): AsyncIterable<string>;
}

/**
 * Instance of a Language Detector with specific configuration
 */
interface LanguageDetectorInstance {
  /**
   * Detect the language of the provided text
   * @param text The text to analyze for language detection
   * @returns Promise that resolves to an array of detected languages with confidence scores
   */
  detect(text: string): Promise<DetectedLanguage[]>;
}

/**
 * Instance of a Translator with specific configuration
 */
interface TranslatorInstance {
  /**
   * Translate text from source language to target language
   * @param text The text to translate
   * @returns Promise that resolves to the translated text
   */
  translate(text: string): Promise<string>;

  /**
   * Stream translation results as they become available
   * @param text The text to translate
   * @returns AsyncIterable that yields translation chunks
   */
  translateStreaming(text: string): AsyncIterable<string>;
}

/**
 * Static Summarizer class
 */
declare const Summarizer: Summarizer;

/**
 * Static Language Detector class
 */
declare const LanguageDetector: LanguageDetector;

/**
 * Static Translator class
 */
declare const Translator: Translator;

/**
 * Hardware requirements for the AI APIs
 */
interface AIAPIRequirements {
  /**
   * Operating system requirements
   * - Windows 10 or 11
   * - macOS 13+ (Ventura and onwards)
   * - Linux
   * - Chrome for Android, iOS, and ChromeOS are NOT supported
   */
  operatingSystem: "windows" | "macos" | "linux";

  /**
   * Minimum storage requirement: 22 GB of free space
   */
  storage: {
    minimum: "22 GB";
    note: "Model removed if available space falls below 10 GB";
  };

  /**
   * GPU requirement: Strictly more than 4 GB of VRAM
   */
  gpu: {
    minimum: "4 GB VRAM";
    requirement: "strictly more than 4 GB";
  };

  /**
   * Network requirement: Unlimited data or unmetered connection
   */
  network: "unlimited" | "unmetered";
}
