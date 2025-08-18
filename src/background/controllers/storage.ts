import { LocalStorage, SyncStorage } from "../../chrome-api/storage";

export interface SummarizerSettings {
  sharedContext?: string;
  type?: SummarizerType;
  format?: SummarizerFormat;
  length?: SummarizerLength;
  context?: string;
}

export const appStorage = new LocalStorage({
  summarizerSettings: undefined as SummarizerSettings | undefined,
});
export const appSettingsStorage = new SyncStorage({});

export class StorageHandler {
  static async setSummarizerSettings(settings: SummarizerSettings) {
    await appStorage.set("summarizerSettings", settings);
  }

  static async getSummarizerSettings() {
    return await appStorage.get("summarizerSettings");
  }
}
