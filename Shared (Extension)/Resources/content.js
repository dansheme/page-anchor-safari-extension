browser.runtime.onMessage.addListener(async (request, sender, sendResponse) => {
    if (request.action === "save") {
        // Get current scroll position
        const scrollY = window.scrollY || document.documentElement.scrollTop;
        
        // Get tab ID from request (passed from popup)
        const tabId = request.tabId;
        if (!tabId) {
            console.error("No tab ID available in request");
            return;
        }

        // Store scroll position with tab ID as key
        try {
            await browser.storage.local.set({ [String(tabId)]: scrollY });
            console.log(`Saved scroll position ${scrollY} for tab ${tabId}`);
        } catch (error) {
            console.error("Error saving scroll position:", error);
        }
    } else if (request.action === "go") {
        // Get tab ID from request (passed from popup)
        const tabId = request.tabId;
        if (!tabId) {
            console.error("No tab ID available in request");
            return;
        }

        // Retrieve saved position
        try {
            const result = await browser.storage.local.get(String(tabId));
            const savedPosition = result[String(tabId)];
            
            if (savedPosition !== undefined && savedPosition !== null) {
                // Scroll to saved position
                window.scrollTo(0, savedPosition);
                console.log(`Scrolled to position ${savedPosition} for tab ${tabId}`);
            } else {
                // No saved position exists, do nothing (as per requirement)
                console.log(`No saved position found for tab ${tabId}`);
            }
        } catch (error) {
            console.error("Error retrieving scroll position:", error);
        }
    }
});
