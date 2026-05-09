// background/background.js
// Background service worker - handles messages from content script

import { getSmartReplies } from '../utils/gemini.js'

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'GET_REPLIES') {
    // Must return true to allow async sendResponse
    getSmartReplies(message.context, message.tone)
      .then(replies => sendResponse({ success: true, replies }))
      .catch(err => sendResponse({ success: false, error: err.message }))
    return true
  }
})
