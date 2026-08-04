/**
 * AI ChatBot Frontend Application Engine
 * Powered by Google Gemini API & Flask Backend
 */

document.addEventListener('DOMContentLoaded', () => {
    // =========================================================================
    // 1. DOM ELEMENT REFERENCES
    // =========================================================================
    const userMessageInput = document.getElementById('userMessageInput');
    const sendBtn = document.getElementById('sendBtn');
    const sendIcon = sendBtn ? sendBtn.querySelector('.send-icon') : null;
    const sendSpinner = document.getElementById('sendSpinner');
    const chatContainer = document.getElementById('chatContainer');
    const chatFeed = document.getElementById('chatFeed');
    const welcomeScreen = document.getElementById('welcomeScreen');
    const typingIndicator = document.getElementById('typingIndicator');
    const charCounter = document.getElementById('charCounter');
    const scrollBottomBtn = document.getElementById('scrollBottomBtn');

    // Sidebar & Navigation Elements
    const sidebar = document.getElementById('sidebar');
    const sidebarToggleBtn = document.getElementById('sidebarToggleBtn');
    const closeSidebarBtn = document.getElementById('closeSidebarBtn');
    const sidebarOverlay = document.getElementById('sidebarOverlay');
    const newChatBtn = document.getElementById('newChatBtn');

    // Action & Modal Elements
    const clearChatNavbar = document.getElementById('clearChatNavbar');
    const clearChatBtn = document.getElementById('clearChatBtn');
    const clearModal = document.getElementById('clearModal');
    const cancelClearBtn = document.getElementById('cancelClearBtn');
    const confirmClearBtn = document.getElementById('confirmClearBtn');
    const exportChatBtn = document.getElementById('exportChatBtn');
    const themeToggleNavbar = document.getElementById('themeToggleNavbar');
    const themeToggleSidebar = document.getElementById('themeToggleSidebar');

    // Search & Extras
    const searchInput = document.getElementById('searchInput');
    const clearSearchBtn = document.getElementById('clearSearchBtn');
    const emojiBtn = document.getElementById('emojiBtn');
    const emojiPicker = document.getElementById('emojiPicker');
    const shortcutsBtn = document.getElementById('shortcutsBtn');
    const shortcutsModal = document.getElementById('shortcutsModal');
    const closeShortcutsModal = document.getElementById('closeShortcutsModal');
    const suggestionCards = document.querySelectorAll('.suggestion-card');

    // =========================================================================
    // 2. STATE MANAGEMENT
    // =========================================================================
    let chatSessionHistory = []; // Array of { role: 'user' | 'model', content: string }
    let isProcessing = false;
    const MAX_CHARS = 500;

    // Configure Marked.js renderer options
    if (typeof marked !== 'undefined') {
        marked.setOptions({
            breaks: true,
            gfm: true
        });
    }

    // =========================================================================
    // 3. INITIALIZATION & EVEN LISTENERS
    // =========================================================================
    initTheme();
    initParticleCanvas();
    setupEventListeners();

    function setupEventListeners() {
        // Send message actions
        if (sendBtn) sendBtn.addEventListener('click', sendMessage);
        
        if (userMessageInput) {
            userMessageInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage();
                }
            });
            userMessageInput.addEventListener('input', handleInputResizeAndCount);
        }

        // Suggestion cards click
        suggestionCards.forEach(card => {
            card.addEventListener('click', () => {
                const prompt = card.getAttribute('data-prompt');
                if (prompt && userMessageInput) {
                    userMessageInput.value = prompt;
                    handleInputResizeAndCount();
                    sendMessage();
                }
            });
        });

        // Clear Chat Modal handlers
        if (clearChatNavbar) clearChatNavbar.addEventListener('click', () => showModal(clearModal));
        if (clearChatBtn) clearChatBtn.addEventListener('click', () => showModal(clearModal));
        if (cancelClearBtn) cancelClearBtn.addEventListener('click', () => hideModal(clearModal));
        if (confirmClearBtn) confirmClearBtn.addEventListener('click', clearChat);

        // New Chat Button
        if (newChatBtn) newChatBtn.addEventListener('click', clearChat);

        // Export Chat handler
        if (exportChatBtn) exportChatBtn.addEventListener('click', exportChat);

        // Theme Toggle handlers
        if (themeToggleNavbar) themeToggleNavbar.addEventListener('click', toggleTheme);
        if (themeToggleSidebar) themeToggleSidebar.addEventListener('click', toggleTheme);

        // Shortcuts Modal handlers
        if (shortcutsBtn) shortcutsBtn.addEventListener('click', () => showModal(shortcutsModal));
        if (closeShortcutsModal) closeShortcutsModal.addEventListener('click', () => hideModal(shortcutsModal));

        // Sidebar drawer toggles
        if (sidebarToggleBtn) sidebarToggleBtn.addEventListener('click', toggleSidebar);
        if (closeSidebarBtn) closeSidebarBtn.addEventListener('click', toggleSidebar);
        if (sidebarOverlay) sidebarOverlay.addEventListener('click', toggleSidebar);

        // Scroll to Bottom FAB
        if (scrollBottomBtn) scrollBottomBtn.addEventListener('click', scrollBottom);
        if (chatContainer) {
            chatContainer.addEventListener('scroll', () => {
                const isNearBottom = chatContainer.scrollHeight - chatContainer.scrollTop - chatContainer.clientHeight < 120;
                if (scrollBottomBtn) {
                    scrollBottomBtn.style.display = isNearBottom ? 'none' : 'flex';
                }
            });
        }

        // Emoji Picker Toggle
        if (emojiBtn && emojiPicker) {
            emojiBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                emojiPicker.style.display = emojiPicker.style.display === 'none' ? 'grid' : 'none';
            });

            document.querySelectorAll('.emoji-item').forEach(item => {
                item.addEventListener('click', () => {
                    if (userMessageInput) {
                        userMessageInput.value += item.textContent;
                        handleInputResizeAndCount();
                        userMessageInput.focus();
                    }
                    emojiPicker.style.display = 'none';
                });
            });

            document.addEventListener('click', (e) => {
                if (emojiPicker && !emojiPicker.contains(e.target) && e.target !== emojiBtn) {
                    emojiPicker.style.display = 'none';
                }
            });
        }

        // Live Chat Search
        if (searchInput) {
            searchInput.addEventListener('input', (e) => searchMessages(e.target.value));
        }
        if (clearSearchBtn) {
            clearSearchBtn.addEventListener('click', () => {
                if (searchInput) {
                    searchInput.value = '';
                    searchMessages('');
                }
            });
        }

        // Global Keyboard Shortcuts
        document.addEventListener('keydown', (e) => {
            // Escape closes open modals
            if (e.key === 'Escape') {
                hideModal(clearModal);
                hideModal(shortcutsModal);
            }
            // Focus input on '/' if not currently editing
            if (e.key === '/' && document.activeElement !== userMessageInput && document.activeElement.tagName !== 'INPUT') {
                e.preventDefault();
                userMessageInput?.focus();
            }
            // Ctrl + K to focus search
            if (e.ctrlKey && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                if (window.innerWidth <= 768 && !sidebar.classList.contains('open')) {
                    toggleSidebar();
                }
                searchInput?.focus();
            }
            // Ctrl + Shift + L to clear chat
            if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'l') {
                e.preventDefault();
                showModal(clearModal);
            }
        });
    }

    // =========================================================================
    // 4. CORE SEND & RECEIVE CHAT FUNCTIONS
    // =========================================================================
    async function sendMessage() {
        if (isProcessing || !userMessageInput) return;

        const messageText = userMessageInput.value.trim();
        if (!messageText) return;

        if (messageText.length > MAX_CHARS) {
            alert(`Message exceeds max limit of ${MAX_CHARS} characters.`);
            return;
        }

        // Update UI state to loading
        isProcessing = true;
        setFormLoadingState(true);

        // Hide welcome screen on first message
        if (welcomeScreen && welcomeScreen.style.display !== 'none') {
            welcomeScreen.style.display = 'none';
        }

        const timestamp = getCurrentTimestamp();

        // Render User Message
        displayUserMessage(messageText, timestamp);

        // Reset input field
        userMessageInput.value = '';
        handleInputResizeAndCount();

        // Show AI Typing Indicator
        showTypingIndicator();
        scrollBottom();

        try {
            // Send request to Flask backend API
            const response = await fetch('/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    message: messageText,
                    history: chatSessionHistory
                })
            });

            const data = await response.json();
            hideTypingIndicator();

            if (data && data.status === 'success' && data.response) {
                const botResponseText = data.response;
                displayBotMessage(botResponseText, getCurrentTimestamp());

                // Update session memory
                chatSessionHistory.push({ role: 'user', content: messageText });
                chatSessionHistory.push({ role: 'model', content: botResponseText });
            } else {
                // Display friendly error message bubble
                const errorMsg = (data && data.response) ? data.response : 'Something went wrong. Please try again.';
                displayErrorMessage(errorMsg);
            }
        } catch (error) {
            console.error('Fetch error during /chat API request:', error);
            hideTypingIndicator();
            displayErrorMessage('Something went wrong. Please check your connection and try again.');
        } finally {
            isProcessing = false;
            setFormLoadingState(false);
            userMessageInput.focus();
            scrollBottom();
        }
    }

    function displayUserMessage(text, timestamp) {
        const msgWrapper = document.createElement('div');
        msgWrapper.className = 'message-wrapper user-wrapper';

        msgWrapper.innerHTML = `
            <div class="msg-avatar user-avatar">
                <i class="fa-solid fa-user"></i>
            </div>
            <div class="message-bubble user-bubble">
                <div class="msg-content">${escapeHTML(text)}</div>
                <div class="msg-timestamp">${timestamp}</div>
            </div>
        `;

        chatFeed.appendChild(msgWrapper);
    }

    function displayBotMessage(markdownText, timestamp) {
        const msgWrapper = document.createElement('div');
        msgWrapper.className = 'message-wrapper bot-wrapper';

        // Parse markdown using Marked.js
        let parsedContent = markdownText;
        if (typeof marked !== 'undefined') {
            parsedContent = marked.parse(markdownText);
        } else {
            parsedContent = escapeHTML(markdownText);
        }

        msgWrapper.innerHTML = `
            <div class="msg-avatar bot-avatar">
                <i class="fa-solid fa-robot"></i>
            </div>
            <div class="message-bubble bot-bubble glass-card">
                <div class="msg-content">${parsedContent}</div>
                <div class="bubble-actions">
                    <button class="action-btn copy-msg-btn" title="Copy response">
                        <i class="fa-regular fa-copy"></i> <span>Copy</span>
                    </button>
                    <button class="action-btn speak-msg-btn" title="Read aloud">
                        <i class="fa-solid fa-volume-high"></i>
                    </button>
                </div>
                <div class="msg-timestamp">${timestamp} &bull; Gemini 2.5</div>
            </div>
        `;

        chatFeed.appendChild(msgWrapper);

        // Process code blocks for syntax highlighting & code copy buttons
        const codeBlocks = msgWrapper.querySelectorAll('pre code');
        codeBlocks.forEach(codeBlock => {
            if (typeof hljs !== 'undefined') {
                hljs.highlightElement(codeBlock);
            }
            wrapCodeBlockWithHeader(codeBlock);
        });

        // Attach Copy Message listener
        const copyBtn = msgWrapper.querySelector('.copy-msg-btn');
        if (copyBtn) {
            copyBtn.addEventListener('click', () => copyMessage(markdownText, copyBtn));
        }

        // Attach Speak Message listener (TTS)
        const speakBtn = msgWrapper.querySelector('.speak-msg-btn');
        if (speakBtn) {
            speakBtn.addEventListener('click', () => speakMessage(markdownText, speakBtn));
        }
    }

    function displayErrorMessage(errorText) {
        const msgWrapper = document.createElement('div');
        msgWrapper.className = 'message-wrapper bot-wrapper';

        msgWrapper.innerHTML = `
            <div class="msg-avatar bot-avatar" style="background: linear-gradient(135deg, #ef4444, #991b1b);">
                <i class="fa-solid fa-circle-exclamation"></i>
            </div>
            <div class="message-bubble bot-bubble glass-card" style="border-color: rgba(239, 68, 68, 0.3);">
                <div class="msg-content" style="color: #fca5a5;">
                    <i class="fa-solid fa-triangle-exclamation"></i> ${escapeHTML(errorText)}
                </div>
                <div class="msg-timestamp">${getCurrentTimestamp()}</div>
            </div>
        `;

        chatFeed.appendChild(msgWrapper);
    }

    // =========================================================================
    // 5. HELPER UTILITIES (TYPING, COPY, TTS, PARSING)
    // =========================================================================
    function showTypingIndicator() {
        if (typingIndicator) typingIndicator.style.display = 'block';
    }

    function hideTypingIndicator() {
        if (typingIndicator) typingIndicator.style.display = 'none';
    }

    function copyMessage(text, btnElement) {
        if (!navigator.clipboard) return;

        navigator.clipboard.writeText(text).then(() => {
            const originalHTML = btnElement.innerHTML;
            btnElement.innerHTML = `<i class="fa-solid fa-check" style="color: #22c55e;"></i> <span style="color: #22c55e;">Copied ✓</span>`;
            setTimeout(() => {
                btnElement.innerHTML = originalHTML;
            }, 2000);
        }).catch(err => {
            console.error('Failed to copy message:', err);
        });
    }

    function speakMessage(text, btnElement) {
        if (!('speechSynthesis' in window)) {
            alert('Text-to-speech is not supported in your browser.');
            return;
        }

        if (window.speechSynthesis.speaking) {
            window.speechSynthesis.cancel();
            btnElement.classList.remove('speaking');
            btnElement.innerHTML = `<i class="fa-solid fa-volume-high"></i>`;
            return;
        }

        // Clean markdown symbols for clearer speech
        const cleanText = text.replace(/[`*#_~]/g, '');
        const utterance = new SpeechSynthesisUtterance(cleanText);
        utterance.rate = 1.0;
        utterance.pitch = 1.0;

        utterance.onstart = () => {
            btnElement.classList.add('speaking');
            btnElement.innerHTML = `<i class="fa-solid fa-square" style="color: #ef4444;"></i>`;
        };

        utterance.onend = () => {
            btnElement.classList.remove('speaking');
            btnElement.innerHTML = `<i class="fa-solid fa-volume-high"></i>`;
        };

        window.speechSynthesis.speak(utterance);
    }

    function wrapCodeBlockWithHeader(codeBlock) {
        const pre = codeBlock.parentElement;
        if (!pre || pre.tagName !== 'PRE' || pre.parentElement.classList.contains('code-block-wrapper')) return;

        const languageClass = Array.from(codeBlock.classList).find(cls => cls.startsWith('language-'));
        const language = languageClass ? languageClass.replace('language-', '') : 'code';

        const wrapper = document.createElement('div');
        wrapper.className = 'code-block-wrapper';

        const header = document.createElement('div');
        header.className = 'code-header';
        header.innerHTML = `
            <span>${language}</span>
            <button class="copy-code-btn"><i class="fa-regular fa-copy"></i> Copy Code</button>
        `;

        const copyBtn = header.querySelector('.copy-code-btn');
        copyBtn.addEventListener('click', () => {
            copyMessage(codeBlock.innerText, copyBtn);
        });

        pre.parentNode.insertBefore(wrapper, pre);
        wrapper.appendChild(header);
        wrapper.appendChild(pre);
    }

    function handleInputResizeAndCount() {
        if (!userMessageInput) return;

        // Auto resize height
        userMessageInput.style.height = 'auto';
        userMessageInput.style.height = `${Math.min(userMessageInput.scrollHeight, 140)}px`;

        // Update character counter
        const currentLen = userMessageInput.value.length;
        if (charCounter) {
            charCounter.textContent = `${currentLen} / ${MAX_CHARS}`;
            charCounter.classList.toggle('limit-near', currentLen > MAX_CHARS * 0.8 && currentLen <= MAX_CHARS);
            charCounter.classList.toggle('limit-reached', currentLen >= MAX_CHARS);
        }

        if (sendBtn) {
            sendBtn.disabled = (currentLen === 0 || currentLen > MAX_CHARS || isProcessing);
        }
    }

    function setFormLoadingState(loading) {
        if (userMessageInput) userMessageInput.disabled = loading;
        if (sendBtn) sendBtn.disabled = loading;
        if (sendIcon) sendIcon.style.display = loading ? 'none' : 'block';
        if (sendSpinner) sendSpinner.style.display = loading ? 'block' : 'none';
    }

    function scrollBottom() {
        if (chatContainer) {
            chatContainer.scrollTo({
                top: chatContainer.scrollHeight,
                behavior: 'smooth'
            });
        }
    }

    function getCurrentTimestamp() {
        const now = new Date();
        return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }

    function escapeHTML(str) {
        return str.replace(/[&<>'"]/g, 
            tag => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                "'": '&#39;',
                '"': '&quot;'
            }[tag] || tag)
        );
    }

    // =========================================================================
    // 6. EXPORT, SEARCH, CLEAR & THEME
    // =========================================================================
    function clearChat() {
        if (chatFeed) chatFeed.innerHTML = '';
        chatSessionHistory = [];
        if (welcomeScreen) welcomeScreen.style.display = 'flex';
        hideModal(clearModal);
        if (userMessageInput) {
            userMessageInput.value = '';
            handleInputResizeAndCount();
        }
    }

    function exportChat() {
        if (chatSessionHistory.length === 0) {
            alert('No chat history available to export.');
            return;
        }

        let exportText = `=======================================\nAI ChatBot Session Export\nDate: ${new Date().toLocaleString()}\n=======================================\n\n`;

        chatSessionHistory.forEach(item => {
            const roleName = item.role === 'user' ? 'USER' : 'AI ASSISTANT';
            exportText += `[${roleName}]\n${item.content}\n\n---------------------------------------\n\n`;
        });

        const blob = new Blob([exportText], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `chat-session-${Date.now()}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    function searchMessages(query) {
        const term = query.toLowerCase().trim();
        const messages = document.querySelectorAll('.message-wrapper');
        
        if (clearSearchBtn) {
            clearSearchBtn.style.display = term.length > 0 ? 'block' : 'none';
        }

        messages.forEach(msg => {
            const text = msg.innerText.toLowerCase();
            if (!term || text.includes(term)) {
                msg.style.display = 'flex';
            } else {
                msg.style.display = 'none';
            }
        });
    }

    function initTheme() {
        const savedTheme = localStorage.getItem('chatbot_theme') || 'dark';
        document.documentElement.setAttribute('data-theme', savedTheme);
        updateThemeIcons(savedTheme);
    }

    function toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('chatbot_theme', newTheme);
        updateThemeIcons(newTheme);
    }

    function updateThemeIcons(theme) {
        const icons = document.querySelectorAll('.theme-icon');
        const themeTexts = document.querySelectorAll('.theme-text');
        icons.forEach(icon => {
            icon.className = theme === 'dark' ? 'fa-solid fa-moon theme-icon' : 'fa-solid fa-sun theme-icon';
        });
        themeTexts.forEach(text => {
            text.textContent = theme === 'dark' ? 'Dark Mode' : 'Light Mode';
        });
    }

    function toggleSidebar() {
        if (sidebar) sidebar.classList.toggle('open');
        if (sidebarOverlay) sidebarOverlay.classList.toggle('active');
    }

    function showModal(modalElement) {
        if (modalElement) modalElement.style.display = 'flex';
    }

    function hideModal(modalElement) {
        if (modalElement) modalElement.style.display = 'none';
    }

    // =========================================================================
    // 7. PARTICLES CANVAS ANIMATION
    // =========================================================================
    function initParticleCanvas() {
        const canvas = document.getElementById('particleCanvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');

        let particles = [];
        const particleCount = 35;

        function resizeCanvas() {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        }

        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);

        class Particle {
            constructor() {
                this.reset();
            }

            reset() {
                this.x = Math.random() * canvas.width;
                this.y = Math.random() * canvas.height;
                this.size = Math.random() * 2 + 0.5;
                this.speedX = (Math.random() - 0.5) * 0.4;
                this.speedY = (Math.random() - 0.5) * 0.4;
                this.opacity = Math.random() * 0.5 + 0.2;
            }

            update() {
                this.x += this.speedX;
                this.y += this.speedY;

                if (this.x < 0 || this.x > canvas.width || this.y < 0 || this.y > canvas.height) {
                    this.reset();
                }
            }

            draw() {
                ctx.fillStyle = `rgba(6, 182, 212, ${this.opacity})`;
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        for (let i = 0; i < particleCount; i++) {
            particles.push(new Particle());
        }

        function animate() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            particles.forEach(p => {
                p.update();
                p.draw();
            });
            requestAnimationFrame(animate);
        }

        animate();
    }
});
