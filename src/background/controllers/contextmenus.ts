import ContextMenu from "../../chrome-api/contextMenu";
import Scripting from "../../chrome-api/scripting";
import Tabs from "../../chrome-api/tabs";
import { WebAccessibleResources } from "../../chrome-api/webAccessibleResources";
import { MessageChannel, summaryChannel } from "./messages";

export type SummaryType = "short" | "medium" | "long";

export class ContextMenuHandler {
  private static parentMenu: ContextMenu;
  private static shortSummaryMenu: ContextMenu;
  private static mediumSummaryMenu: ContextMenu;
  private static longSummaryMenu: ContextMenu;

  static setup() {
    // Create parent menu item
    this.parentMenu = new ContextMenu("ai-summarizer");
    this.parentMenu.create({
      title: "Summarize with AI",
      contexts: ["selection"],
      visible: true,
    });

    // Create sub-menu items
    this.shortSummaryMenu = new ContextMenu("ai-summarizer-short");
    this.shortSummaryMenu.create({
      title: "Short Summary (TL;DR)",
      contexts: ["selection"],
      parentId: "ai-summarizer",
    });

    this.mediumSummaryMenu = new ContextMenu("ai-summarizer-medium");
    this.mediumSummaryMenu.create({
      title: "Medium Summary",
      contexts: ["selection"],
      parentId: "ai-summarizer",
    });

    this.longSummaryMenu = new ContextMenu("ai-summarizer-long");
    this.longSummaryMenu.create({
      title: "Long Summary",
      contexts: ["selection"],
      parentId: "ai-summarizer",
    });

    // Set up click handlers
    this.shortSummaryMenu.onClicked((info) => {
      this.handleSummaryRequest(info, "short");
    });

    this.mediumSummaryMenu.onClicked((info) => {
      this.handleSummaryRequest(info, "medium");
    });

    this.longSummaryMenu.onClicked((info) => {
      this.handleSummaryRequest(info, "long");
    });
  }

  private static async handleSummaryRequest(
    info: chrome.contextMenus.OnClickData,
    summaryType: SummaryType
  ) {
    if (!info.selectionText) {
      console.error("No selected text");
      return;
    }

    // Get the current active tab
    const currentTab = await Tabs.getCurrentTab();
    const tabId = currentTab?.id;
    if (!tabId) {
      console.error("No active tab");
      return;
    }

    try {
      // Inject the content script
      await Scripting.executeScripts(tabId, [
        WebAccessibleResources.getFileURIForProcess("summaryWindow.js"),
      ]);

      // // Wait for content script to be ready with ping-pong
      const messageChannel = new MessageChannel();
      // messageChannel.injectScript(tabId, info.selectionText, summaryType);
      const isReady = await messageChannel.pingContentScript(tabId);

      if (isReady) {
        // Send the summary request
        // messageChannel.sendMessage(tabId, {
        //   type: "SUMMARIZE_TEXT",
        //   text: info.selectionText,
        //   summaryType: summaryType,
        // });
        summaryChannel.sendP2C(tabId, {
          // type: "SUMMARIZE_TEXT",
          text: info.selectionText,
          summaryType: summaryType,
        });
        console.log("summary request sent");
      } else {
        console.error("Content script not ready");
      }
    } catch (error) {
      console.error("Error handling summary request:", error);
    }
  }

  static cleanup() {
    this.parentMenu?.remove();
    this.shortSummaryMenu?.remove();
    this.mediumSummaryMenu?.remove();
    this.longSummaryMenu?.remove();
  }
}
