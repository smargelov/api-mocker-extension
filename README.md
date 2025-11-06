# API Endpoint Mocker - Chrome Extension

A Google Chrome extension that intercepts API requests and returns mocked responses. Useful for testing frontend with predictable data.

## Features

- ✅ Intercept API requests by endpoint
- ✅ Return custom JSON responses
- ✅ Enable/disable individual mocks
- ✅ Manage multiple mocks simultaneously
- ✅ Import/Export settings in JSON format
- ✅ Works on any website
- ✅ User-friendly interface

## Installation

### Method 1: Via Developer Mode (recommended for development)

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode" in the top right corner
3. Click "Load unpacked"
4. Select the `api-mocker-extension` folder
5. The extension is installed! The icon will appear in the toolbar

### Method 2: Package as .crx (for distribution)

1. In `chrome://extensions/` click "Pack extension"
2. Select the extension folder
3. You'll get a .crx file that can be distributed

## Usage

### Adding a Mock

1. Click on the extension icon in the toolbar
2. In the "Endpoint" field, enter the endpoint path, for example: `/v1/accounts`
3. In the "JSON Response" field, enter the JSON that should be returned:
   ```json
   {
     "data": {
       "id": 1,
       "name": "Test Account",
       "email": "test@example.com"
     }
   }
   ```
4. Make sure the "Enable mock" checkbox is checked
5. Click "Add Mock"

### Managing Mocks

- **Enable/disable mock**: use the toggle switch next to each mock
- **Delete mock**: click the "Delete" button
- **Update mock**: add a mock with the same endpoint - it will be updated

### Import/Export Settings

#### Export Mocks

1. Click the "📤 Export Mocks" button
2. A JSON file with all your settings will be downloaded automatically
3. The file will be named `api-mocks-YYYY-MM-DD.json`

Exported file format:
```json
{
  "version": "1.0",
  "exportDate": "2025-11-06T12:00:00.000Z",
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

#### Import Mocks

1. Click the "📥 Import Mocks" button
2. Select a previously exported JSON file
3. All mocks from the file will be loaded

**Important:** Import **replaces** all current mocks. Export your current settings before importing if you want to keep them.

#### Usage Examples

- **Transfer settings between devices**: export on one computer, import on another
- **Backup**: save mock sets for different projects
- **Team collaboration**: share configurations with colleagues

**Example file**: the extension folder includes `example-mocks.json` with example settings that can be used to test importing.

### Example Usage

Let's say you're testing a frontend that makes a request to `https://api.example.com/v1/users`:

1. Add a mock with endpoint: `/v1/users`
2. Specify the desired JSON response
3. Open the website that uses this API
4. All requests to any domain containing `/v1/users` in the path will be intercepted
5. Your mocked JSON will be returned instead of the real server response

## How It Works

The extension uses two request interception methods:

1. **chrome.declarativeNetRequest** - for efficient interception without blocking
2. **chrome.webRequest** - as a fallback for more flexible interception

When the browser makes a request containing the specified endpoint in the URL, the extension intercepts it and returns your JSON instead of the real response from the server.

## Project Structure

```
api-mocker-extension/
├── manifest.json       # Extension configuration
├── background.js       # Request interception logic
├── popup.html          # Management interface
├── popup.css           # Interface styles
├── popup.js            # Interface logic
├── icons/              # Extension icons
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── README.md           # Documentation
```

## Technical Details

- **Manifest Version**: 3 (latest version)
- **Permissions**:
  - `storage` - for saving mocks
  - `declarativeNetRequest` - for intercepting requests
  - `declarativeNetRequestWithHostAccess` - for working on all sites
- **Host Permissions**: `<all_urls>` - works on any sites

## Limitations

- Only `xmlhttprequest` and `fetch` request types are intercepted
- The endpoint must be contained in the request URL
- JSON response must be valid

## Debugging

If mocks aren't working:

### 1. Check the extension console

1. Open `chrome://extensions/`
2. Find "API Endpoint Mocker"
3. Click "Inspect" (or "service worker") under the extension
4. The console should show messages about loading and updating rules

### 2. Check endpoint format

- Endpoint must start with `/`, for example: `/v1/accounts`
- The request must contain this endpoint in the URL
- Example of working request: `https://api.example.com/v1/accounts`

### 3. Check Network in DevTools

1. Open DevTools (F12)
2. Go to the Network tab
3. Make a request
4. Check that the request is redirected to `data:application/json`

### 4. Common Issues

**Problem**: "Service worker registration failed"
**Solution**:
- Reload the extension in `chrome://extensions/`
- Make sure there are no errors in the background script console

**Problem**: Mocks aren't being intercepted
**Solution**:
- Make sure the mock is enabled (toggle switch is ON)
- Check that the endpoint exactly matches the path in the URL
- Try using a shorter endpoint (e.g., `/api` instead of `/api/v1/users`)

**Problem**: JSON error
**Solution**:
- Check JSON validity at jsonlint.com
- Make sure you're using double quotes `"`, not single quotes `'`

## Development

To modify the extension:

1. Edit the necessary files
2. Go back to `chrome://extensions/`
3. Click the reload button (🔄) under the extension
4. Changes will apply automatically

## Security

⚠️ **Warning**: This extension intercepts all HTTP requests on all sites. Use it only for development and testing purposes. Don't install it from untrusted sources.

## License

MIT

## Author

Created for testing and developing frontend applications: [Sergey Margelov](https://github.com/smargelov)
