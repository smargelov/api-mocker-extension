// Initialize on extension install
chrome.runtime.onInstalled.addListener(() => {
  console.log('API Endpoint Mocker installed');
  updateRequestInterception();
});

// Update interception when mocks change
chrome.runtime.onMessage.addListener((message) => {
  if (message.action === 'updateMocks') {
    updateRequestInterception();
  }
});

// Function to update request interception rules
function updateRequestInterception() {
  chrome.storage.local.get(['mocks'], (result) => {
    const mocks = result.mocks || [];
    const enabledMocks = mocks.filter(mock => mock.enabled);

    console.log('Updating interception rules:', enabledMocks);

    // Create dynamic rules for declarativeNetRequest
    const rules = enabledMocks.map((mock, index) => ({
      id: index + 1,
      priority: 1,
      action: {
        type: 'redirect',
        redirect: {
          url: createDataUrl(mock.response)
        }
      },
      condition: {
        urlFilter: `*${mock.endpoint}*`,
        resourceTypes: ['xmlhttprequest']
      }
    }));

    // Remove old rules and add new ones
    chrome.declarativeNetRequest.getDynamicRules((oldRules) => {
      const oldRuleIds = oldRules.map(rule => rule.id);

      chrome.declarativeNetRequest.updateDynamicRules({
        removeRuleIds: oldRuleIds,
        addRules: rules
      }, () => {
        if (chrome.runtime.lastError) {
          console.error('Error updating rules:', chrome.runtime.lastError);
        } else {
          console.log(`Rules successfully updated (${rules.length} active mocks)`);
        }
      });
    });
  });
}

// Create data URL for JSON response
function createDataUrl(jsonData) {
  const jsonString = JSON.stringify(jsonData);
  const base64 = btoa(unescape(encodeURIComponent(jsonString)));
  return `data:application/json;base64,${base64}`;
}

console.log('Background script loaded');
