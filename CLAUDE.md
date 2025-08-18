Read @GEMINI.md to understand how you should start off with using this boilerplate.

I want to create a project that lets a user select text on any webpage, have an option in the context menu that the extension provides, and when the user clicks on it, it should use in-browser AI, as specified in https://developer.chrome.com/docs/ai/summarizer-api to summarize the text. The context menu should have three suboptions for a short, long, or medium summary in TLDR mode.

1. User opens the popup, which allows them to check if they have the AI in browser available for use
2. User selects text, clicks on context menu options to summarize text, extension then injects a floating summary box on the webpage containing the summary that AI streamed, will show loading spinner while it waits for model to load. This should be a `<dialog>` element that gets immediately opened

Here the permissions that may be needed, feel free to add more:

- activetab
- storage
- contextmenus
- scripting

For coding style conventions with this boilerplate, put all message channels in the src/background/controllers/messages.ts, typed storage in src/background/controllers/storage.ts and set that up in src/background/background.ts, and set up context menus in src/background/controllers/contextmenus.ts using the src/chrome-api/contextMenu.ts abstraction.

For the scripting portion, you should just inject the src/contentScript/summaryWindow.tsx using the scripting API to inject a content script in src/chrome-api/scripting.ts, and there are important things you should know:

- Message handlers with ping and pong must be used in order to correctly wait for the content script. You can understand how to do this either on a static class or through a message channel in the src/chrome-api/messages.ts and all logic must be done AFTER the ping-pong connection was successful.
