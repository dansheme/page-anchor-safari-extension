document.addEventListener("DOMContentLoaded", () => {
    const markBtn = document.getElementById("mark-btn");
    const goToMarkBtn = document.getElementById("go-to-mark-btn");

    // Get the current active tab
    async function getCurrentTab() {
        const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
        return tab;
    }

    // Inject content script if needed and send message
    async function sendMessageToContentScript(action) {
        try {
            const tab = await getCurrentTab();
            if (!tab || !tab.id) {
                console.error("No active tab found");
                return;
            }

            // Check if content script can be injected (not on special pages)
            if (tab.url && (tab.url.startsWith("chrome://") || tab.url.startsWith("chrome-extension://") || tab.url.startsWith("moz-extension://") || tab.url.startsWith("safari-extension://"))) {
                console.log("Content script not available on this page");
                return;
            }

            // Try to inject content script (will only inject if not already injected)
            try {
                await browser.scripting.executeScript({
                    target: { tabId: tab.id },
                    files: ["content.js"]
                });
            } catch (injectError) {
                // Script might already be injected, or page might not allow injection
                // Try to send message anyway
                console.log("Content script injection result:", injectError.message);
            }

            // Wait a bit for script to initialize, then send message
            await new Promise(resolve => setTimeout(resolve, 100));
            
            // Include tab ID in the message
            await browser.tabs.sendMessage(tab.id, { action, tabId: tab.id });
        } catch (error) {
            console.error("Error sending message to content script:", error);
        }
    }

    markBtn.addEventListener("click", async () => {
        await sendMessageToContentScript("save");
    });

    goToMarkBtn.addEventListener("click", async () => {
        await sendMessageToContentScript("go");
    });
});
