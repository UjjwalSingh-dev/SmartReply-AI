// content/content.js
// Injected into Gmail and LinkedIn pages

;(function () {
  'use strict'

  const isGmail = window.location.hostname === 'mail.google.com'
  const isLinkedIn = window.location.hostname === 'www.linkedin.com'

  // ─── Context Extractors ────────────────────────────────────────────────────

  function getGmailContext() {
    // Get email subject
    const subject =
      document.querySelector('h2.hP')?.innerText ||
      document.querySelector('[data-legacy-thread-id] h2')?.innerText ||
      'No subject'

    // Get latest visible email body
    const bodies = document.querySelectorAll('.a3s.aiL, .gs .ii.gt div')
    const bodyText = Array.from(bodies)
      .map(el => el.innerText?.trim())
      .filter(Boolean)
      .join('\n\n')
      .slice(0, 2000)

    return `Subject: ${subject}\n\n${bodyText}`
  }

  function getLinkedInContext() {
    // Get messages from the conversation thread
    const messages = document.querySelectorAll(
      '.msg-s-message-list__event, .msg-s-event-listitem'
    )
    const text = Array.from(messages)
      .map(el => el.innerText?.trim())
      .filter(Boolean)
      .join('\n')
      .slice(-2000) // Last 2000 chars of conversation

    // Get sender name if visible
    const sender =
      document.querySelector('.msg-thread__link-to-profile')?.innerText || ''

    return `${sender ? 'Conversation with: ' + sender + '\n\n' : ''}${text}`
  }

  function getContext() {
    if (isGmail) return getGmailContext()
    if (isLinkedIn) return getLinkedInContext()
    return ''
  }

  // ─── Find Compose / Reply Box ──────────────────────────────────────────────

  function findComposeBox() {
    if (isGmail) {
      return (
        document.querySelector('.Am.Al.editable[contenteditable="true"]') ||
        document.querySelector('div[aria-label="Message Body"]') ||
        document.querySelector('div[role="textbox"][aria-label*="Body"]')
      )
    }
    if (isLinkedIn) {
      return (
        document.querySelector('.msg-form__contenteditable') ||
        document.querySelector('[data-artdeco-is-focused] .ql-editor') ||
        document.querySelector('.msg-form__textarea')
      )
    }
    return null
  }

  // ─── Insert text into compose box ─────────────────────────────────────────

  function insertTextIntoCompose(text) {
    const box = findComposeBox()
    if (!box) return

    box.focus()

    if (isGmail) {
      // Gmail uses contenteditable
      box.innerText = text
      box.dispatchEvent(new Event('input', { bubbles: true }))
    } else if (isLinkedIn) {
      // LinkedIn uses a rich text editor
      document.execCommand('selectAll', false, null)
      document.execCommand('insertText', false, text)
    }
  }

  // ─── Widget HTML ───────────────────────────────────────────────────────────

  function createWidget() {
    const widget = document.createElement('div')
    widget.id = 'smartreply-widget'
    widget.innerHTML = `
      <div class="sr-header">
        <span class="sr-logo">✦ SmartReply AI</span>
        <button class="sr-close" title="Close">✕</button>
      </div>

      <div class="sr-tones">
        <button class="sr-tone active" data-tone="professional">Professional</button>
        <button class="sr-tone" data-tone="friendly">Friendly</button>
        <button class="sr-tone" data-tone="concise">Concise</button>
      </div>

      <button class="sr-generate-btn" id="sr-generate">
        ✦ Suggest Replies
      </button>

      <div id="sr-suggestions" class="sr-suggestions"></div>
      <div id="sr-error" class="sr-error" style="display:none"></div>
    `
    return widget
  }

  // ─── Render Reply Cards ────────────────────────────────────────────────────

  function renderReplies(replies, widget) {
    const container = widget.querySelector('#sr-suggestions')
    container.innerHTML = ''

    replies.forEach((reply, i) => {
      const card = document.createElement('div')
      card.className = 'sr-reply-card'
      card.innerHTML = `
        <p class="sr-reply-text">${reply}</p>
        <div class="sr-reply-actions">
          <button class="sr-copy-btn" data-index="${i}">📋 Copy</button>
          <button class="sr-insert-btn" data-index="${i}">↗ Insert</button>
        </div>
      `
      container.appendChild(card)
    })

    // Copy button
    container.querySelectorAll('.sr-copy-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const text = replies[parseInt(btn.dataset.index)]
        navigator.clipboard.writeText(text).then(() => {
          btn.textContent = '✓ Copied!'
          setTimeout(() => (btn.textContent = '📋 Copy'), 2000)
        })
      })
    })

    // Insert button
    container.querySelectorAll('.sr-insert-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const text = replies[parseInt(btn.dataset.index)]
        insertTextIntoCompose(text)
        btn.textContent = '✓ Inserted!'
        setTimeout(() => (btn.textContent = '↗ Insert'), 2000)
      })
    })
  }

  // ─── Show Error ────────────────────────────────────────────────────────────

  function showError(widget, message) {
    const errorEl = widget.querySelector('#sr-error')
    errorEl.style.display = 'block'
    if (message === 'NO_API_KEY') {
      errorEl.innerHTML = `⚠️ No API key found. <strong>Click the SmartReply extension icon</strong> in your toolbar to add your Gemini API key.`
    } else {
      errorEl.textContent = `⚠️ Error: ${message}`
    }
  }

  // ─── Inject Widget ─────────────────────────────────────────────────────────

  function injectWidget(composeBox) {
    // Don't inject twice
    if (document.getElementById('smartreply-widget')) return

    const widget = createWidget()
    let selectedTone = 'professional'

    // Find a good place to inject (above compose box)
    const parent = composeBox.closest('.aDh, .aO7, form') || composeBox.parentElement
    parent.insertBefore(widget, composeBox)

    // Tone buttons
    widget.querySelectorAll('.sr-tone').forEach(btn => {
      btn.addEventListener('click', () => {
        widget.querySelectorAll('.sr-tone').forEach(b => b.classList.remove('active'))
        btn.classList.add('active')
        selectedTone = btn.dataset.tone
      })
    })

    // Close button
    widget.querySelector('.sr-close').addEventListener('click', () => {
      widget.remove()
    })

    // Generate button
    widget.querySelector('#sr-generate').addEventListener('click', async () => {
      const generateBtn = widget.querySelector('#sr-generate')
      const errorEl = widget.querySelector('#sr-error')
      const suggestionsEl = widget.querySelector('#sr-suggestions')

      generateBtn.textContent = '⏳ Thinking...'
      generateBtn.disabled = true
      errorEl.style.display = 'none'
      suggestionsEl.innerHTML = `
        <div class="sr-loading">
          <div class="sr-spinner"></div>
          <span>Generating replies...</span>
        </div>
      `

      const context = getContext()

      // Send message to background worker
      chrome.runtime.sendMessage(
        { type: 'GET_REPLIES', context, tone: selectedTone },
        response => {
          generateBtn.textContent = '✦ Suggest Replies'
          generateBtn.disabled = false
          suggestionsEl.innerHTML = ''

          if (response?.success) {
            renderReplies(response.replies, widget)
          } else {
            showError(widget, response?.error || 'Unknown error')
          }
        }
      )
    })
  }

  // ─── Floating Trigger Button ───────────────────────────────────────────────
  // Shows a small button when user focuses a compose box

  function addTriggerButton(composeBox) {
    if (document.getElementById('sr-trigger')) return

    const trigger = document.createElement('button')
    trigger.id = 'sr-trigger'
    trigger.textContent = '✦ SmartReply'
    trigger.title = 'Get AI reply suggestions'

    composeBox.parentElement.style.position = 'relative'
    document.body.appendChild(trigger)

    trigger.addEventListener('click', () => {
      trigger.remove()
      injectWidget(composeBox)
    })

    // Remove trigger if user types
    composeBox.addEventListener('input', () => {
      const existing = document.getElementById('sr-trigger')
      if (existing) existing.remove()
    }, { once: true })
  }

  // ─── Main Observer ─────────────────────────────────────────────────────────

  let debounceTimer = null

  const observer = new MutationObserver(() => {
    clearTimeout(debounceTimer)
    debounceTimer = setTimeout(() => {
      const compose = findComposeBox()
      if (compose && !document.getElementById('smartreply-widget') && !document.getElementById('sr-trigger')) {
        addTriggerButton(compose)
      }
    }, 500)
  })

  observer.observe(document.body, { childList: true, subtree: true })

  // Also run on focus events
  document.addEventListener('focusin', () => {
    const compose = findComposeBox()
    if (compose && !document.getElementById('smartreply-widget') && !document.getElementById('sr-trigger')) {
      addTriggerButton(compose)
    }
  })

})()
