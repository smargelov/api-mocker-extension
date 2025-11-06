# Quick Start - Import/Export

## Export Settings

1. Open the extension (click the icon in the Chrome toolbar)
2. Click the "📤 Export Mocks" button
3. The file `api-mocks-YYYY-MM-DD.json` will be downloaded automatically

## Import Settings

1. Open the extension
2. Click the "📥 Import Mocks" button
3. Select a JSON file with settings

## Testing Import

Use the `example-mocks.json` file for testing:

1. Click "📥 Import Mocks"
2. Select `example-mocks.json`
3. Check that 3 mocks appeared:
   - `/v1/accounts` (enabled)
   - `/v1/users/me` (enabled)
   - `/api/products` (disabled)

## File Format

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

## Tips

- **Backup**: export settings before importing a new file
- **Versioning**: add a date to the filename when exporting (done automatically)
- **Git**: store configurations in the repository for team synchronization
- **Projects**: create separate files for different projects/environments
