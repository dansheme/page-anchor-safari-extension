// Create context menu items
browser.runtime.onInstalled.addListener(() => {
    createContextMenus();
    // Initialize menu state for active tab
    browser.tabs.query({ active: true, currentWindow: true }).then((tabs) => {
        if (tabs[0]) {
            updateMenuState(tabs[0].id);
        }
    });
});

// Also create menus on startup (in case extension was already installed)
browser.runtime.onStartup.addListener(() => {
    createContextMenus();
    browser.tabs.query({ active: true, currentWindow: true }).then((tabs) => {
        if (tabs[0]) {
            updateMenuState(tabs[0].id);
        }
    });
});

// Function to create context menu items
function createContextMenus() {
    // Remove existing menus first (in case they already exist)
    browser.contextMenus.removeAll().then(() => {
        // Create "Mark" menu item
        browser.contextMenus.create({
            id: "mark",
            title: "Mark",
            contexts: ["page", "selection"]
        });

        // Create "Go to mark" menu item (initially disabled)
        browser.contextMenus.create({
            id: "go-to-mark",
            title: "Go to mark",
            contexts: ["page", "selection"],
            enabled: false
        });
    });
}

// Update menu state for a specific tab
async function updateMenuState(tabId) {
    try {
        const result = await browser.storage.local.get(String(tabId));
        const hasSavedPosition = result[String(tabId)] !== undefined && result[String(tabId)] !== null;
        
        browser.contextMenus.update("go-to-mark", {
            enabled: hasSavedPosition
        });
    } catch (error) {
        console.error("Error updating menu state:", error);
    }
}

// Update menu state when active tab changes
browser.tabs.onActivated.addListener((activeInfo) => {
    updateMenuState(activeInfo.tabId);
});

// Update menu state when tab is updated (e.g., page loads)
browser.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    // When URL changes, clear the saved position for this tab
    if (changeInfo.url) {
        browser.storage.local.remove(String(tabId)).then(() => {
            console.log(`Cleared saved position for tab ${tabId} due to navigation`);
            updateMenuState(tabId);
        }).catch((error) => {
            console.error("Error clearing storage on navigation:", error);
        });
    }
    
    // Update menu state when tab becomes complete
    if (changeInfo.status === "complete" && tab.active) {
        updateMenuState(tabId);
    }
});

// Listen for tab removal to clean up storage when tabs close
browser.tabs.onRemoved.addListener((tabId) => {
    browser.storage.local.remove(String(tabId)).then(() => {
        console.log(`Cleared saved position for tab ${tabId} due to tab closure`);
    }).catch((error) => {
        console.error("Error clearing storage on tab closure:", error);
    });
});

// Listen for storage changes to update menu state
browser.storage.onChanged.addListener((changes, areaName) => {
    if (areaName === "local") {
        // Get the active tab and update menu state
        browser.tabs.query({ active: true, currentWindow: true }).then((tabs) => {
            if (tabs[0]) {
                updateMenuState(tabs[0].id);
            }
        });
    }
});

// Helper function to inject content script and send message
async function injectAndSendMessage(tabId, action) {
    try {
        // Check if it's a special page that can't have scripts injected
        const tab = await browser.tabs.get(tabId);
        if (tab.url && (tab.url.startsWith("chrome://") || tab.url.startsWith("chrome-extension://") || tab.url.startsWith("moz-extension://") || tab.url.startsWith("safari-extension://"))) {
            console.log("Content script not available on this page");
            return;
        }

        // Try to inject content script (will only inject if not already injected)
        try {
            await browser.scripting.executeScript({
                target: { tabId: tabId },
                files: ["content.js"]
            });
        } catch (injectError) {
            // Script might already be injected, or page might not allow injection
            // Try to send message anyway
            console.log("Content script injection result:", injectError.message);
        }

        // Wait a bit for script to initialize, then send message
        await new Promise(resolve => setTimeout(resolve, 100));
        
        // Send message to content script
        await browser.tabs.sendMessage(tabId, { action, tabId: tabId });
    } catch (error) {
        console.error(`Error in injectAndSendMessage for action ${action}:`, error);
    }
}

// Handle context menu clicks
browser.contextMenus.onClicked.addListener((info, tab) => {
    if (!tab || !tab.id) {
        console.error("No tab available for context menu action");
        return;
    }

    if (info.menuItemId === "mark") {
        injectAndSendMessage(tab.id, "save");
    } else if (info.menuItemId === "go-to-mark") {
        injectAndSendMessage(tab.id, "go");
    }
});

// Handle keyboard shortcuts
browser.commands.onCommand.addListener((command) => {
    if (command === "mark" || command === "go-to-mark") {
        // Get the active tab
        browser.tabs.query({ active: true, currentWindow: true }).then((tabs) => {
            if (tabs[0] && tabs[0].id) {
                const action = command === "mark" ? "save" : "go";
                injectAndSendMessage(tabs[0].id, action);
            }
        });
    }
});
