document.addEventListener('DOMContentLoaded', () => {
    const chatHistory = document.getElementById('chat-history');
    const userInput = document.getElementById('user-input');
    const sendBtn = document.getElementById('send-btn');
    const copyBtn = document.getElementById('copy-page-btn');
    const pageStatus = document.getElementById('page-status');
    const clearBtn = document.getElementById('clear-history-btn');

    let pageContext = null;
    let isProcessing = false;

    // Load history on startup
    loadHistory();

    // Auto-resize textarea
    userInput.addEventListener('input', () => {
        userInput.style.height = 'auto';
        userInput.style.height = Math.min(userInput.scrollHeight, 100) + 'px';
        sendBtn.disabled = !userInput.value.trim() || isProcessing;
    });

    userInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            if (!sendBtn.disabled) handleSend();
        }
    });

    // Copy Page Functionality (Toggle)
    copyBtn.addEventListener('click', async () => {
        if (pageContext) {
            // Cancel/Clear Context
            pageContext = null;
            resetCopyBtn();
            addSystemMessage('Page context removed.');
            return;
        }

        try {
            copyBtn.disabled = true;
            pageStatus.textContent = 'Reading...';

            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

            if (!tab) throw new Error('No active tab');

            if (tab.url.startsWith('chrome://') || tab.url.startsWith('edge://') || tab.url.startsWith('about:') || tab.url.startsWith('chrome-extension://')) {
                addSystemMessage('Cannot copy content from this page.');
                pageStatus.textContent = '';
                return;
            }

            const result = await chrome.scripting.executeScript({
                target: { tabId: tab.id },
                func: () => document.body.innerText
            });

            if (result && result[0] && result[0].result) {
                pageContext = result[0].result;
                // Limit context size
                if (pageContext.length > 50000) {
                    pageContext = pageContext.substring(0, 50000) + '...[truncated]';
                }

                copyBtn.classList.add('active');
                copyBtn.innerHTML = `
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                    Context Active
                `;
                pageStatus.textContent = '';
                addSystemMessage('Page content loaded into context.');
            } else {
                throw new Error('Failed to capture text');
            }
        } catch (err) {
            console.error(err);
            pageStatus.textContent = 'Error';
            setTimeout(() => pageStatus.textContent = '', 2000);
        } finally {
            copyBtn.disabled = false;
        }
    });

    sendBtn.addEventListener('click', handleSend);

    clearBtn.addEventListener('click', () => {
        if (confirm('Clear all chat history?')) {
            clearHistory();
            // Also reset context when history is cleared
            pageContext = null;
            resetCopyBtn();
        }
    });

    async function handleSend() {
        if (isProcessing) return;

        const text = userInput.value.trim();
        if (!text) return;

        // Reset UI
        userInput.value = '';
        userInput.style.height = 'auto';
        sendBtn.disabled = true;
        isProcessing = true;

        // Add user message
        addMessage(text, 'user');

        // Create placeholder for AI response
        const responseDiv = addMessage('Thinking...', 'ai', true);

        try {
            const messages = [];

            // Add Page Context (Internal System Message)
            if (pageContext) {
                messages.push({
                    role: 'system',
                    content: `The user has provided the following content from the current web page. Use it to answer their questions if relevant.\n\n--- PAGE CONTENT START ---\n${pageContext}\n--- PAGE CONTENT END ---\n`
                });
            }

            // Gather all prior messages from the DOM to provide context
            const historyElements = Array.from(chatHistory.children);
            historyElements.forEach(div => {
                const role = div.dataset.role;
                if (!role || div.textContent === 'Thinking...') return;

                if (role === 'user') {
                    messages.push({ role: 'user', content: div.textContent });
                } else if (role === 'ai') {
                    // Extract text and convert <br> back to newlines for the AI
                    const cleanText = div.innerHTML
                        .replace(/<br>/g, '\n')
                        .replace(/&lt;/g, '<')
                        .replace(/&gt;/g, '>');
                    messages.push({ role: 'assistant', content: cleanText });
                }
                // We skip 'system' messages from the DOM as they are UI-only
            });

            // Call Puter AI
            if (typeof puter === 'undefined') {
                throw new Error('Puter.js not loaded');
            }

            // Using stream for better UX
            const resp = await puter.ai.chat(messages, { stream: true });

            let fullText = '';

            for await (const part of resp) {
                const chunk = part?.text;
                if (chunk) {
                    fullText += chunk;
                    // Basic markdown escaping or rendering could happen here
                    // For now, just setting textContent + keeping newlines
                    responseDiv.innerHTML = formatResponse(fullText);
                    scrollToBottom();
                }
            }

        } catch (err) {
            console.error(err);
            responseDiv.textContent = 'Error: ' + (err.message || 'Something went wrong.');
            responseDiv.style.color = 'red';
        } finally {
            isProcessing = false;
            // Save complete AI response
            if (!responseDiv.textContent.startsWith('Error:')) {
                saveHistory();
            }
            if (userInput.value.trim()) sendBtn.disabled = false;
        }
    }

    function addMessage(text, role, isStreaming = false) {
        const div = document.createElement('div');
        div.className = `message ${role}-message`;
        div.dataset.role = role; // Store role for saving
        if (role === 'ai') {
            div.innerHTML = formatResponse(text);
        } else {
            div.textContent = text;
        }
        chatHistory.appendChild(div);
        scrollToBottom();

        if (!isStreaming) saveHistory();
        return div;
    }

    function addSystemMessage(text) {
        const div = document.createElement('div');
        div.className = 'message system-message';
        div.dataset.role = 'system';
        div.textContent = text;
        chatHistory.appendChild(div);
        scrollToBottom();
        saveHistory();
    }

    function scrollToBottom() {
        chatHistory.scrollTop = chatHistory.scrollHeight;
    }

    async function saveHistory() {
        const messages = Array.from(chatHistory.children).map(div => ({
            role: div.dataset.role,
            text: div.innerHTML.includes('<br>') ? div.innerHTML : div.textContent,
            isHtml: div.innerHTML.includes('<br>') || div.className.includes('ai-message')
        })).filter(msg => msg.role); // Only save actual messages

        chrome.storage.local.set({ chatHistory: messages });
    }

    async function loadHistory() {
        chrome.storage.local.get(['chatHistory'], (result) => {
            if (result.chatHistory && result.chatHistory.length > 0) {
                // Clear initial hello message if there's history
                chatHistory.innerHTML = '';
                result.chatHistory.forEach(msg => {
                    const div = document.createElement('div');
                    div.className = `message ${msg.role}-message`;
                    div.dataset.role = msg.role;
                    if (msg.isHtml) {
                        div.innerHTML = msg.text;
                    } else {
                        div.textContent = msg.text;
                    }
                    chatHistory.appendChild(div);
                });
                scrollToBottom();
            }
        });
    }

    function clearHistory() {
        chrome.storage.local.remove(['chatHistory'], () => {
            chatHistory.innerHTML = `
                <div class="message system-message" data-role="system">
                    History cleared. Hello! I can help you summarize or answer questions about the current page. Click "Copy Page" to give me context!
                </div>
            `;
        });
    }

    function resetCopyBtn() {
        copyBtn.classList.remove('active');
        copyBtn.innerHTML = `
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                <polyline points="14 2 14 8 20 8"></polyline>
                <line x1="16" y1="13" x2="8" y2="13"></line>
                <line x1="16" y1="17" x2="8" y2="17"></line>
                <polyline points="10 9 9 9 8 9"></polyline>
            </svg>
            Copy Page
        `;
    }

    function formatResponse(text) {
        return text
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/\n/g, '<br>');
    }
});
