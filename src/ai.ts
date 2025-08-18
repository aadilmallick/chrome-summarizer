function getSystemPrompt({
  system,
  format,
}: {
  system?: string;
  format: SummarizerFormat;
}) {
  if (format === "plain-text") {
    return `All summarizations should be plain text friendly, not using any markdown syntax. ${system}`;
  }
  return `${system}`;
}

export class AISummarizer {
  static get isAPIAvailable() {
    return "Summarizer" in window;
  }

  static async isModelAvailable() {
    try {
      const availability = await window.Summarizer.availability();
      return availability;
    } catch (e) {
      console.error(e);
      return "unavailable";
    }
  }

  static async canLoadModel() {
    const isActive = navigator.userActivation.isActive;
    const availability = await this.isModelAvailable();
    const isAvailable =
      availability === "available" || availability === "downloadable";
    const canLoad = Boolean(this.isAPIAvailable && isActive && isAvailable);
    const failureReasons = [];
    if (!this.isAPIAvailable) {
      failureReasons.push("API not available");
    }
    if (!isActive) {
      failureReasons.push("User activation not active");
    }
    if (!isAvailable) {
      failureReasons.push("Model not available");
    }
    return {
      canLoad,
      failureReasons,
    };
  }

  static async loadModel(options?: {
    sharedContext?: string;
    type?: SummarizerType;
    format?: SummarizerFormat;
    length?: SummarizerLength;
    onLoadProgress?: (progress: number) => void;
  }) {
    const { canLoad, failureReasons } = await this.canLoadModel();
    if (!canLoad) {
      throw new Error(`Failed to load model: ${failureReasons.join(", ")}`);
    }

    const summarizer = await window.Summarizer.create({
      format: options?.format ?? "plain-text",
      length: options?.length ?? "medium",
      monitor(m) {
        m.addEventListener("downloadprogress", (e) => {
          console.log(`Downloaded ${e.loaded * 100}%`);
          options?.onLoadProgress?.(e.loaded);
        });
      },
      type: options?.type ?? "key-points",
      sharedContext: getSystemPrompt({
        format: options?.format ?? "plain-text",
      }),
    });
    return summarizer;
  }

  constructor(public summarizer: SummarizerInstance) {}

  async summarize(text: string, options?: { context?: string }) {
    return await this.summarizer.summarize(text, {
      context: options?.context,
    });
  }

  summarizeStreaming(text: string, options?: { context?: string }) {
    return this.summarizer.summarizeStreaming(text, {
      context: options?.context,
    });
  }

  async summarizeInChunks(
    text: string,
    options?: { context?: string; chunkSize?: number }
  ) {
    const chunkSize = options?.chunkSize ?? 1000;
    const chunks = [];
    for (let i = 0; i < text.length; i += chunkSize) {
      chunks.push(text.slice(i, Math.min(i + chunkSize, text.length)));
    }
    const chunkSummarizer = new AISummarizer(
      await AISummarizer.loadModel({
        format: "plain-text",
        length: "long",
        type: "tldr",
        sharedContext: `Your job is to summarize passages of text in a way that will be condensed and fed into other AI models,
        so they can understand the context and general idea of the text.`,
      })
    );
    const summaries = await Promise.all(
      chunks.map((chunk) => chunkSummarizer.summarize(chunk))
    );
    const summarizedText = summaries.join("\n\n");
    return this.summarize(summarizedText, {
      context: options?.context,
    });
  }

  //   static async summarize(text: string) {
  //     if (!this.isAPIAvailable()) {
  //       throw new Error("AI summarizer is not available in this browser");
  //     }
  //   }
}

export class AILanguageDetector {
  static get isAPIAvailable() {
    return "LanguageDetector" in window;
  }

  static async isModelAvailable() {
    const availability = await window.LanguageDetector.availability();
    return availability;
  }

  static async canLoadModel() {
    const availability = await this.isModelAvailable();
    const isAvailable =
      availability === "available" || availability === "downloadable";
    const canLoad = this.isAPIAvailable && isAvailable;
    return canLoad;
  }

  static async loadDetector(options?: {
    onLoadProgress?: (progress: number) => void;
  }) {
    const canLoad = await this.canLoadModel();
    if (!canLoad) {
      throw new Error("Failed to load detector, canLoad was false");
    }
    const detector = await window.LanguageDetector.create({
      monitor(m) {
        m.addEventListener("downloadprogress", (e) => {
          console.log(`Downloaded ${e.loaded * 100}%`);
          options?.onLoadProgress?.(e.loaded);
        });
      },
    });
    return detector;
  }

  constructor(public detector: LanguageDetectorInstance) {}

  async detect(text: string) {
    return await this.detector.detect(text);
  }

  async getMostLikelyLanguage(text: string) {
    const detectedLanguages = await this.detect(text);
    return detectedLanguages.sort((a, b) => b.confidence - a.confidence)[0];
  }
}

export class AITranslator {
  static get isAPIAvailable() {
    return "Translator" in window;
  }

  static async isModelAvailable(options: {
    sourceLanguage: string;
    targetLanguage: string;
  }) {
    const availability = await window.Translator.availability(options);
    return availability;
  }

  static async canLoadModel(options: {
    sourceLanguage: string;
    targetLanguage: string;
  }) {
    const availability = await this.isModelAvailable(options);
    const isAvailable =
      availability === "available" || availability === "downloadable";
    const canLoad = this.isAPIAvailable && isAvailable;
    return canLoad;
  }

  static async loadTranslator(options: {
    sourceLanguage: string;
    targetLanguage: string;
    onLoadProgress?: (progress: number) => void;
  }) {
    const canLoad = await this.canLoadModel({
      sourceLanguage: options.sourceLanguage,
      targetLanguage: options.targetLanguage,
    });
    if (!canLoad) {
      throw new Error("Failed to load translator, canLoad was false");
    }
    const translator = await window.Translator.create({
      sourceLanguage: options.sourceLanguage,
      targetLanguage: options.targetLanguage,
      monitor(m) {
        m.addEventListener("downloadprogress", (e) => {
          console.log(`Downloaded ${e.loaded * 100}%`);
          options?.onLoadProgress?.(e.loaded);
        });
      },
    });
    return translator;
  }

  constructor(public translator: TranslatorInstance) {}

  async translate(text: string) {
    return await this.translator.translate(text);
  }

  translateStreaming(text: string) {
    return this.translator.translateStreaming(text);
  }
}
