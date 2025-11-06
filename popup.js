// Get elements
const endpointInput = document.getElementById('endpoint');
const responseInput = document.getElementById('response');
const enabledCheckbox = document.getElementById('enabled');
const addMockButton = document.getElementById('addMock');
const mocksList = document.getElementById('mocksList');
const statusDiv = document.getElementById('status');
const exportButton = document.getElementById('exportMocks');
const importButton = document.getElementById('importMocks');
const importFile = document.getElementById('importFile');

// Load mocks when popup opens
document.addEventListener('DOMContentLoaded', loadMocks);

// Add new mock
addMockButton.addEventListener('click', addMock);

// Import/Export
exportButton.addEventListener('click', exportMocks);
importButton.addEventListener('click', () => importFile.click());
importFile.addEventListener('change', importMocks);

// Handle Enter key in endpoint field
endpointInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    addMock();
  }
});

function addMock() {
  const endpoint = endpointInput.value.trim();
  const responseText = responseInput.value.trim();
  const enabled = enabledCheckbox.checked;

  // Validate endpoint
  if (!endpoint) {
    showStatus('Enter endpoint', 'error');
    return;
  }

  if (!endpoint.startsWith('/')) {
    showStatus('Endpoint must start with /', 'error');
    return;
  }

  // Validate JSON
  let responseData;
  try {
    responseData = JSON.parse(responseText);
  } catch (e) {
    showStatus('Invalid JSON: ' + e.message, 'error');
    return;
  }

  // Get existing mocks
  chrome.storage.local.get(['mocks'], (result) => {
    const mocks = result.mocks || [];

    // Check for duplicate
    const existingIndex = mocks.findIndex(m => m.endpoint === endpoint);

    if (existingIndex !== -1) {
      // Update existing mock
      mocks[existingIndex] = {
        endpoint,
        response: responseData,
        enabled
      };
      showStatus('Mock updated', 'success');
    } else {
      // Add new mock
      mocks.push({
        endpoint,
        response: responseData,
        enabled
      });
      showStatus('Mock added', 'success');
    }

    // Save mocks
    chrome.storage.local.set({ mocks }, () => {
      // Clear form
      endpointInput.value = '';
      responseInput.value = '';
      enabledCheckbox.checked = true;

      // Update list
      loadMocks();

      // Notify background script
      chrome.runtime.sendMessage({ action: 'updateMocks' });
    });
  });
}

function loadMocks() {
  chrome.storage.local.get(['mocks'], (result) => {
    const mocks = result.mocks || [];

    if (mocks.length === 0) {
      mocksList.innerHTML = '<p class="empty-message">No active mocks</p>';
      return;
    }

    mocksList.innerHTML = '';

    mocks.forEach((mock, index) => {
      const mockItem = document.createElement('div');
      mockItem.className = `mock-item ${!mock.enabled ? 'disabled' : ''}`;

      mockItem.innerHTML = `
        <div class="mock-header">
          <div class="mock-endpoint">${escapeHtml(mock.endpoint)}</div>
          <div class="mock-controls">
            <label class="toggle-switch">
              <input type="checkbox" ${mock.enabled ? 'checked' : ''} data-index="${index}">
              <span class="slider"></span>
            </label>
            <button class="btn btn-edit" data-index="${index}">Edit</button>
            <button class="btn btn-danger" data-index="${index}">Delete</button>
          </div>
        </div>
        <div class="mock-response">${escapeHtml(JSON.stringify(mock.response, null, 2))}</div>
      `;

      mocksList.appendChild(mockItem);
    });

    // Add event handlers
    document.querySelectorAll('.toggle-switch input').forEach(toggle => {
      toggle.addEventListener('change', toggleMock);
    });

    document.querySelectorAll('.btn-edit').forEach(btn => {
      btn.addEventListener('click', editMock);
    });

    document.querySelectorAll('.btn-danger').forEach(btn => {
      btn.addEventListener('click', deleteMock);
    });
  });
}

function toggleMock(e) {
  const index = parseInt(e.target.dataset.index);

  chrome.storage.local.get(['mocks'], (result) => {
    const mocks = result.mocks || [];

    if (mocks[index]) {
      mocks[index].enabled = e.target.checked;

      chrome.storage.local.set({ mocks }, () => {
        loadMocks();
        chrome.runtime.sendMessage({ action: 'updateMocks' });
        showStatus('Mock ' + (e.target.checked ? 'enabled' : 'disabled'), 'success');
      });
    }
  });
}

function editMock(e) {
  const index = parseInt(e.target.dataset.index);

  chrome.storage.local.get(['mocks'], (result) => {
    const mocks = result.mocks || [];

    if (index < 0 || index >= mocks.length) {
      showStatus('Error loading mock', 'error');
      return;
    }

    const mock = mocks[index];

    // Fill form with mock data
    endpointInput.value = mock.endpoint;
    responseInput.value = JSON.stringify(mock.response, null, 2);
    enabledCheckbox.checked = mock.enabled;

    // Scroll to top
    document.querySelector('.form-section').scrollIntoView({ behavior: 'smooth' });

    showStatus('Edit mock and click "Add Mock" to save', 'success');
  });
}

function deleteMock(e) {
  const index = parseInt(e.target.dataset.index);

  console.log('Delete: attempting to delete mock at index', index);

  // Delete immediately without confirmation (confirm() doesn't work reliably in popup)
  chrome.storage.local.get(['mocks'], (result) => {
    const mocks = result.mocks || [];

    if (index < 0 || index >= mocks.length) {
      console.error('Delete: invalid index', index);
      showStatus('Error deleting mock', 'error');
      return;
    }

    console.log('Delete: removing mock', mocks[index]);
    mocks.splice(index, 1);

    chrome.storage.local.set({ mocks }, () => {
      console.log('Delete: mock deleted successfully');
      loadMocks();
      chrome.runtime.sendMessage({ action: 'updateMocks' });
      showStatus('Mock deleted', 'success');
    });
  });
}

function showStatus(message, type) {
  statusDiv.textContent = message;
  statusDiv.className = `status ${type}`;

  setTimeout(() => {
    statusDiv.className = 'status';
  }, 3000);
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Export mocks to JSON file
function exportMocks() {
  chrome.storage.local.get(['mocks'], (result) => {
    const mocks = result.mocks || [];

    if (mocks.length === 0) {
      showStatus('No mocks to export', 'error');
      return;
    }

    // Create export object
    const exportData = {
      version: '1.0',
      exportDate: new Date().toISOString(),
      mocks: mocks
    };

    // Convert to JSON
    const jsonString = JSON.stringify(exportData, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    // Create download link
    const a = document.createElement('a');
    a.href = url;
    a.download = `api-mocks-${new Date().toISOString().split('T')[0]}.json`;
    a.click();

    // Clean up URL
    URL.revokeObjectURL(url);

    showStatus(`Exported ${mocks.length} mocks`, 'success');
  });
}

// Import mocks from JSON file
function importMocks(e) {
  const file = e.target.files[0];

  if (!file) {
    return;
  }

  // Check file type
  if (!file.name.endsWith('.json')) {
    showStatus('Please select a JSON file', 'error');
    return;
  }

  const reader = new FileReader();

  reader.onload = (event) => {
    try {
      const importData = JSON.parse(event.target.result);
      console.log('Import: file read', importData);

      // Validate structure
      if (!importData.mocks || !Array.isArray(importData.mocks)) {
        console.log('Import: invalid file format');
        showStatus('Invalid file format', 'error');
        return;
      }

      // Validate each mock
      const validMocks = importData.mocks.filter(mock => {
        return mock.endpoint &&
               typeof mock.endpoint === 'string' &&
               mock.endpoint.startsWith('/') &&
               mock.response !== undefined &&
               typeof mock.enabled === 'boolean';
      });

      console.log('Import: valid mocks:', validMocks.length);

      if (validMocks.length === 0) {
        showStatus('No valid mocks in file', 'error');
        return;
      }

      // Import immediately without confirmation (confirm() doesn't work reliably in popup)
      console.log('Import: starting save');
      showStatus(`Importing ${validMocks.length} mocks...`, 'success');

      // Save mocks
      chrome.storage.local.set({ mocks: validMocks }, () => {
        console.log('Import: mocks saved');
        loadMocks();
        chrome.runtime.sendMessage({ action: 'updateMocks' });
        showStatus(`Successfully imported ${validMocks.length} mocks`, 'success');
      });

    } catch (error) {
      console.error('Import: error', error);
      showStatus('Error reading file: ' + error.message, 'error');
    }
  };

  reader.onerror = () => {
    showStatus('Error reading file', 'error');
  };

  reader.readAsText(file);

  // Clear input to allow re-importing the same file
  e.target.value = '';
}
