# Page Anchor

A Safari extension that allows you to mark and restore scroll positions on web pages. Never lose your place while reading long articles or documents.

## Features

- **Mark Position**: Save your current scroll position on any webpage
- **Go to Mark**: Instantly return to your saved position
- **Per-Tab Storage**: Each tab maintains its own marked position
- **Auto-Cleanup**: Marked positions are automatically cleared when you navigate to a new page or close a tab
- **Multiple Access Methods**:
  - Toolbar popup with buttons (macOS & iOS)
  - Right-click context menu (macOS only)
  - Keyboard shortcuts (macOS only, customizable)

## Installation

### From Source

1. Open the project in Xcode
2. Select the "page-anchor (macOS)" scheme
3. Build and run the project (⌘R)
4. Open Safari → Settings → Extensions
5. Enable "page-anchor Extension"
6. Grant necessary permissions when prompted

### Keyboard Shortcuts Setup (macOS only)

On macOS, you can customize keyboard shortcuts:

1. Open Safari → Settings → Extensions
2. Select "page-anchor Extension"
3. Click "Keyboard Shortcuts"
4. Set your preferred shortcuts for:
   - **Mark**: Default is `Cmd+Shift+M`
   - **Go to mark**: Default is `Cmd+Shift+G`

**Note**: Keyboard shortcuts are not available on iOS.

## Usage

### Mark a Position

**On macOS:**
1. Scroll to the position you want to mark
2. Use one of these methods:
   - Click the extension icon in the toolbar, then click "Mark"
   - Right-click on the page and select "Mark"
   - Press your keyboard shortcut (default: `Cmd+Shift+M`)

**On iOS:**
1. Scroll to the position you want to mark
2. Tap the extension icon in the Safari toolbar, then tap "Mark"

### Go to Marked Position

**On macOS:**
1. Use one of these methods:
   - Click the extension icon in the toolbar, then click "Go to mark"
   - Right-click on the page and select "Go to mark" (enabled only if a position is marked)
   - Press your keyboard shortcut (default: `Cmd+Shift+G`)

**On iOS:**
1. Tap the extension icon in the Safari toolbar, then tap "Go to mark"

### Notes

- Each tab has its own marked position
- Marked positions are cleared when you navigate to a new page
- Marked positions are cleared when you close a tab
- The "Go to mark" option is disabled (greyed out) if no position has been marked for the current tab

## Development

### Project Structure

```
page-anchor/
├── Shared (Extension)/
│   ├── Resources/
│   │   ├── manifest.json          # Extension manifest
│   │   ├── background.js          # Background script (context menus, keyboard shortcuts)
│   │   ├── content.js             # Content script (scroll operations)
│   │   ├── popup.html/js/css      # Toolbar popup UI
│   │   └── _locales/              # Localization files
│   └── SafariWebExtensionHandler.swift
├── macOS (App)/                   # macOS host app
├── iOS (App)/                     # iOS host app
└── page-anchor.xcodeproj/        # Xcode project
```

### Building

1. Open `page-anchor.xcodeproj` in Xcode
2. Select the appropriate scheme:
   - `page-anchor (macOS)` for macOS
   - `page-anchor (iOS)` for iOS
3. Build with ⌘B or Run with ⌘R

### Permissions

The extension requires the following permissions:

- **storage**: To persist marked scroll positions
- **tabs**: To access tab information and listen to tab events
- **contextMenus**: To add right-click menu items
- **scripting**: To inject content scripts on demand
- **host_permissions**: `<all_urls>` to work on all web pages

## Privacy

This extension:
- Only stores scroll positions (numeric pixel values)
- Stores data locally only (never transmitted over network)
- Does not access page content, form data, or personal information
- Automatically cleans up data on navigation and tab closure

## License

MIT License - see [LICENSE](LICENSE) file for details.

## Platform Support

### macOS
- Full feature support including:
  - Toolbar popup buttons
  - Right-click context menu
  - Keyboard shortcuts
- Requirements: macOS 10.14+, Safari 14.0+

### iOS
- Limited feature support:
  - ✅ Toolbar popup buttons
  - ❌ Right-click context menu (not supported on iOS)
  - ❌ Keyboard shortcuts (not supported on iOS)
- Requirements: iOS 15.0+, Safari 14.0+
- **Note**: iOS support has not been tested. The extension should work on iOS, but functionality may vary.

## Requirements

- macOS 10.14+ or iOS 15.0+
- Safari 14.0+
- Xcode 14.0+ (for development)

