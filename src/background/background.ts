import { ContextMenuHandler } from "./controllers/contextmenus";
import { MessageHandler } from "./controllers/messages";
import { appStorage, StorageHandler } from "./controllers/storage";

chrome.runtime.onInstalled.addListener(() => {
  console.log("AI Text Summarizer extension installed");

  // Set up context menus
  ContextMenuHandler.setup();
  appStorage.setup();
});

// Set up message handling
MessageHandler.onLogToBackground();
// MessageHandler.onInjectScript();

chrome.runtime.onStartup.addListener(() => {
  console.log("AI Text Summarizer extension started");

  // Re-setup context menus on startup
  ContextMenuHandler.setup();
});
