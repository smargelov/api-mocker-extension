# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

This is a Chrome extension (Manifest V3) that intercepts API requests and returns mocked JSON responses. It's designed for frontend testing with predictable data. The extension works on any website and allows users to manage multiple mocks simultaneously.

## Architecture

### Request Interception Flow

1. **User Configuration** (`popup.js`): Users define mocks via the popup UI (endpoint + JSON response)
2. **Storage** (`chrome.storage.local`): Mocks are persisted in Chrome's local storage
3. **Background Service Worker** (`background.js`): Listens for mock updates and manages interception rules
4. **Dynamic Rule Management**: Uses `chrome.declarativeNetRequest` API to create redirect rules
5. **Request Matching**: When a request URL contains the endpoint pattern (e.g., `*${endpoint}*`), it's intercepted
6. **Response Injection**: The request is redirected to a `data:` URL containing the base64-encoded JSON response

### Key Components

- **background.js**: Service worker that manages declarativeNetRequest rules. Creates data URLs from JSON responses and updates rules when mocks change.
- **popup.js**: UI logic for managing mocks (CRUD operations). Handles validation, import/export, and communicates with background script via `chrome.runtime.sendMessage`.
- **popup.html/css**: Extension popup interface.
- **manifest.json**: Extension configuration with permissions for storage and declarativeNetRequest.

### Data Flow

```
User Input (popup) → chrome.storage.local → Message to background.js →
updateRequestInterception() → chrome.declarativeNetRequest.updateDynamicRules() →
Active interception rules
```

### Storage Structure

Mocks are stored in `chrome.storage.local` as:
```json
{
  "mocks": [
    {
      "endpoint": "/v1/accounts",
      "response": {
        "data": {
          "id": 1,
          "name": "Test Account"
        }
      },
      "enabled": true
    }
  ]
}
```

### Import/Export Format

Export files follow this structure (version 1.0):
```json5
{
  "version": "1.0",
  "exportDate": "2025-11-06T12:00:00.000Z",
  "mocks": [
    {
      "endpoint": "/path/to/endpoint",
      "response": {
        /* Any JSON response */
      },
      "enabled": true
    }
  ]
}
```

## Development Commands

### Loading the Extension

1. Navigate to `chrome://extensions/`
2. Enable "Developer mode" (top right)
3. Click "Load unpacked"
4. Select the `api-mocker-extension` directory

### Reloading Changes

After modifying any files:
1. Go to `chrome://extensions/`
2. Click the refresh button (🔄) under "API Endpoint Mocker"
3. Changes apply immediately (no rebuild needed)

### Debugging

**Background Script Console:**
1. Open `chrome://extensions/`
2. Find "API Endpoint Mocker"
3. Click "service worker" link (or "Inspect views")
4. Console shows rule updates and errors

**Popup Console:**
- Right-click extension icon → "Inspect popup"

**Network Inspection:**
- Open DevTools (F12) → Network tab
- Mocked requests show as redirects to `data:application/json`

## Important Notes

- No build step required - this is pure HTML/CSS/JS
- Endpoints must start with `/` (e.g., `/v1/accounts`)
- URL matching uses wildcards: `*${endpoint}*` matches any domain
- Only `xmlhttprequest` resource types are intercepted
- Mock updates trigger immediate rule updates via message passing
- Import operations replace all existing mocks (not merge)

## Validation Rules

- Endpoints must start with `/`
- Response must be valid JSON
- Import files must have `mocks` array with valid structure
- Each mock requires: `endpoint` (string starting with `/`), `response` (any JSON), `enabled` (boolean)