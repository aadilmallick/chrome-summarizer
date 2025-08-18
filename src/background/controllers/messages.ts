import { MessagesOneWay, MessagesModel } from "../../chrome-api/messages";
import { BasicColorLogger } from "../../utils/assorted-vanillajs/logging";
import { SummaryType } from "./contextmenus";

export const logChannel = new MessagesOneWay<
  {
    message: any;
    sender: "popup" | "offscreen";
  },
  undefined
>("logChannel");

export const summaryChannel = new MessagesOneWay<SummaryMessage, undefined>(
  "summaryChannel"
);

export const injectScriptChannel = new MessagesOneWay<
  { tabId: number; text: string; summaryType: SummaryType },
  undefined
>("injectScriptChannel");

export const aiCheckChannel = new MessagesOneWay<
  { type: "CHECK_AI_AVAILABILITY" },
  { available: boolean }
>("aiCheckChannel");

export function logToBackground(sender: "popup" | "offscreen", message: any) {
  console.log(`in ${sender}:`, message);
  logChannel.sendP2P({
    message,
    sender,
  });
}

export class MessageChannel {
  async pingContentScript(tabId: number): Promise<boolean> {
    try {
      const message = await MessagesModel.pingContentScript(tabId);
      console.log("pingContentScript", message);
      return true;
    } catch (error) {
      console.error("Failed to ping content script:", error);
      return false;
    }
  }

  injectScript(tabId: number, text: string, summaryType: SummaryType) {
    injectScriptChannel.sendP2P({ tabId, text, summaryType });
  }

  sendMessage(tabId: number, message: any) {
    summaryChannel.sendP2C(tabId, message);
  }
}

// define static methods here
export class MessageHandler {
  static onLogToBackground() {
    logChannel.listen(({ message, sender }) => {
      BasicColorLogger.info(`from ${sender}:`);
      BasicColorLogger.info(`---`.repeat(10));
      console.log(message);
      BasicColorLogger.info(`---`.repeat(10));
    });
  }

  static onInjectScript() {
    async function injectScript(
      tabId: number,
      text: string,
      summaryType: SummaryType
    ) {
      const messageChannel = new MessageChannel();
      try {
        const isReady = await messageChannel.pingContentScript(tabId);
        console.log("isReady", isReady);

        if (isReady) {
          // Send the summary request
          // messageChannel.sendMessage(tabId, {
          //   type: "SUMMARIZE_TEXT",
          //   text: info.selectionText,
          //   summaryType: summaryType,
          // });
          summaryChannel.sendP2C(tabId, {
            // type: "SUMMARIZE_TEXT",
            text: text,
            summaryType: summaryType,
          });
          console.log("summary request sent");
        } else {
          console.error("Content script not ready");
        }
      } catch (e) {
        console.error("Error injecting script", e);
      }
    }
    injectScriptChannel.listen(({ tabId, summaryType, text }) => {
      console.log("injectScript", tabId);
      // Wait for content script to be ready with ping-pong
      injectScript(tabId, text, summaryType);
    });
  }
}

export interface SummaryMessage {
  // type: "SUMMARIZE_TEXT";
  text: string;
  summaryType: SummaryType;
}

export interface SummaryWindowProps {
  text: string;
  summaryType: SummaryType;
  onClose: () => void;
}

// // Set up message channel for summary requests
// export const summaryChannel = new MessagesOneWay<SummaryMessage, undefined>(
//   "summaryChannel"
// );
