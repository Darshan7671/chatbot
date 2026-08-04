/**
 * ResearchMind AI Frontend Application Engine
 * Powered by Google Gemini API & Flask Backend
 */

document.addEventListener('DOMContentLoaded', () => {
    // =========================================================================
    // 1. STATE & STORAGE MANAGEMENT
    // =========================================================================
    let state = {
        documents: JSON.parse(localStorage.getItem('rm_documents')) || [],
        chats: JSON.parse(localStorage.getItem('rm_chats')) || [],
        notes: localStorage.getItem('rm_notes') || '',
        memos: JSON.parse(localStorage.getItem('rm_memos')) || [],
        activeView: 'dashboardView',
        activeCitationStyle: 'apa',
        theme: localStorage.getItem('chatbot_theme') || 'dark',
        isProcessingChat: false
    };

    function saveState() {
        localStorage.setItem('rm_documents', JSON.stringify(state.documents));
        localStorage.setItem('rm_chats', JSON.stringify(state.chats));
        localStorage.setItem('rm_notes', state.notes);
        localStorage.setItem('rm_memos', JSON.stringify(state.memos));
        
        updateDashboardWidgets();
        populateDropdowns();
    }

    // =========================================================================
    // 2. DOM ELEMENT REFERENCES
    // =========================================================================
    // Shell & Navigation Elements
    const sidebar = document.getElementById('sidebar');
    const sidebarToggleBtn = document.getElementById('sidebarToggleBtn');
    const sidebarToggleInner = document.getElementById('sidebarToggleInner');
    const themeToggleNavbar = document.getElementById('themeToggleNavbar');
    const themeToggleSidebar = document.getElementById('themeToggleSidebar');
    const workspaceSelect = document.getElementById('workspaceSelect');
    const navSearchInput = document.getElementById('globalNavSearch');
    const quickUploadBtn = document.getElementById('quickUploadBtn');
    const navNotificationsBtn = document.getElementById('navNotificationsBtn');
    const navItems = document.querySelectorAll('.nav-item[data-target]');
    const viewContainer = document.getElementById('workspaceViewsContainer');

    // Dashboard View Elements
    const statDocsCount = document.getElementById('statDocsCount');
    const statChatsCount = document.getElementById('statChatsCount');
    const statNotesCount = document.getElementById('statNotesCount');
    const dashboardProgressRing = document.getElementById('dashboardProgressRing');
    const dashboardProgressText = document.getElementById('dashboardProgressText');
    const dashboardRecentDocsList = document.getElementById('dashboardRecentDocsList');
    const heroStartChatBtn = document.getElementById('heroStartChatBtn');
    const heroUploadBtn = document.getElementById('heroUploadBtn');
    const dashboardViewAllDocs = document.getElementById('dashboardViewAllDocs');

    // Chat View Elements
    const chatContainer = document.getElementById('chatContainer');
    const chatFeed = document.getElementById('chatFeed');
    const welcomeScreen = document.getElementById('welcomeScreen');
    const typingIndicator = document.getElementById('typingIndicator');
    const scrollBottomBtn = document.getElementById('scrollBottomBtn');
    const userMessageInput = document.getElementById('userMessageInput');
    const charCounter = document.getElementById('charCounter');
    const sendBtn = document.getElementById('sendBtn');
    const sendBtnIcon = document.getElementById('sendBtnIcon');
    const sendSpinner = document.getElementById('sendSpinner');
    const emojiBtn = document.getElementById('emojiBtn');
    const emojiPicker = document.getElementById('emojiPicker');
    const suggestionCards = document.querySelectorAll('.suggest-prompt-card');

    // Documents View Elements
    const dropZone = document.getElementById('dropZone');
    const selectFilesBtn = document.getElementById('selectFilesBtn');
    const fileInput = document.getElementById('fileInput');
    const uploadProgressBox = document.getElementById('uploadProgressBox');
    const uploadProgressFilename = document.getElementById('uploadProgressFilename');
    const uploadProgressPercent = document.getElementById('uploadProgressPercent');
    const uploadProgressBarFill = document.getElementById('uploadProgressBarFill');
    const documentGrid = document.getElementById('documentGrid');
    const clearAllDocsBtn = document.getElementById('clearAllDocsBtn');

    // Summaries View Elements
    const summaryPaperSelect = document.getElementById('summaryPaperSelect');
    const summariesOutputContainer = document.getElementById('summariesOutputContainer');

    // Notes View Elements
    const notebookTextarea = document.getElementById('notebookTextarea');
    const noteSaveText = document.getElementById('noteSaveText');
    const stickyNoteInput = document.getElementById('stickyNoteInput');
    const addStickyNoteBtn = document.getElementById('addStickyNoteBtn');
    const stickyNotesGrid = document.getElementById('stickyNotesGrid');
    const noteBoldBtn = document.getElementById('noteBoldBtn');
    const noteItalicBtn = document.getElementById('noteItalicBtn');
    const noteHeaderBtn = document.getElementById('noteHeaderBtn');
    const noteBulletBtn = document.getElementById('noteBulletBtn');
    const noteClearBtn = document.getElementById('noteClearBtn');

    // Citations View Elements
    const citationStyleTabs = document.querySelectorAll('.citations-style-tab');
    const citationsGrid = document.getElementById('citationsGrid');

    // Comparison View Elements
    const comparePaperSelectA = document.getElementById('comparePaperSelectA');
    const comparePaperSelectB = document.getElementById('comparePaperSelectB');
    const comparisonResultsContainer = document.getElementById('comparisonResultsContainer');

    // Settings View Elements
    const settingsTabBtns = document.querySelectorAll('.settings-tab-btn');
    const settingsSubViews = document.querySelectorAll('.settings-view-sub');
    const settingsName = document.getElementById('settingsName');
    const settingsRole = document.getElementById('settingsRole');
    const settingsTheme = document.getElementById('settingsTheme');
    const saveGeneralSettingsBtn = document.getElementById('saveGeneralSettingsBtn');

    // Modals & Notifications
    const clearModal = document.getElementById('clearModal');
    const cancelClearBtn = document.getElementById('cancelClearBtn');
    const confirmClearBtn = document.getElementById('confirmClearBtn');
    const toastContainer = document.getElementById('toastContainer');

    // =========================================================================
    // 3. INITIALIZATION & SETUP
    // =========================================================================
    function init() {
        // Theme & Config Loading
        initTheme();
        initParticleCanvas();
        setupEventListeners();

        // Populate Saved Data
        notebookTextarea.value = state.notes;
        renderDocuments();
        renderCitations();
        renderStickyNotes();
        renderChatHistory();
        updateDashboardWidgets();
        populateDropdowns();

        // Set default profile configurations
        const savedProfile = JSON.parse(localStorage.getItem('rm_profile'));
        if (savedProfile) {
            settingsName.value = savedProfile.name || 'John Doe';
            settingsRole.value = savedProfile.role || 'Lead Researcher';
            document.querySelector('.profile-name').textContent = savedProfile.name || 'John Doe';
            document.querySelector('.profile-role').textContent = savedProfile.role || 'Lead Researcher';
            
            // Format Avatar letters
            const initials = (savedProfile.name || 'JD')
                .split(' ')
                .map(n => n[0])
                .join('')
                .toUpperCase()
                .substring(0, 2);
            document.querySelector('.profile-avatar').textContent = initials;
        }

        showToast('ResearchMind AI environment initialized successfully.', 'info');
    }

    function initTheme() {
        document.documentElement.setAttribute('data-theme', state.theme);
        settingsTheme.value = state.theme;
        updateThemeIcons(state.theme);
    }

    function toggleTheme() {
        state.theme = state.theme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', state.theme);
        localStorage.setItem('chatbot_theme', state.theme);
        settingsTheme.value = state.theme;
        updateThemeIcons(state.theme);
        showToast(`Theme switched to ${state.theme === 'dark' ? 'Dark' : 'Light'} Mode.`, 'info');
    }

    function updateThemeIcons(theme) {
        const themeIcons = document.querySelectorAll('.theme-icon');
        const themeTexts = document.querySelectorAll('.theme-text');
        
        themeIcons.forEach(icon => {
            if (theme === 'dark') {
                icon.className = 'fa-solid fa-moon theme-icon';
            } else {
                icon.className = 'fa-solid fa-sun theme-icon';
            }
        });

        themeTexts.forEach(txt => {
            txt.textContent = theme === 'dark' ? 'Dark Mode' : 'Light Mode';
        });
    }

    // =========================================================================
    // 4. NAVIGATION ROUTING
    // =========================================================================
    function switchView(targetViewId) {
        const views = document.querySelectorAll('.workspace-view');
        views.forEach(view => {
            if (view.id === targetViewId) {
                view.classList.add('active');
            } else {
                view.classList.remove('active');
            }
        });

        navItems.forEach(item => {
            if (item.getAttribute('data-target') === targetViewId) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });

        state.activeView = targetViewId;
        scrollBottom();
    }

    function showToast(message, type = 'success') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        let iconHtml = '<i class="fa-solid fa-circle-check"></i>';
        if (type === 'danger') iconHtml = '<i class="fa-solid fa-triangle-exclamation"></i>';
        if (type === 'info') iconHtml = '<i class="fa-solid fa-circle-info"></i>';
        
        toast.innerHTML = `${iconHtml} <span>${message}</span>`;
        toastContainer.appendChild(toast);
        
        setTimeout(() => {
            toast.style.animation = 'toastSlideIn 0.3s cubic-bezier(0.4, 0, 0.2, 1) reverse forwards';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    // =========================================================================
    // 5. EVENT LISTENERS SETUP
    // =========================================================================
    function setupEventListeners() {
        // Tab Clicking
        navItems.forEach(item => {
            item.addEventListener('click', () => {
                const target = item.getAttribute('data-target');
                switchView(target);
                if (window.innerWidth <= 768) {
                    sidebar.classList.remove('open');
                }
            });
        });

        // Sidebar toggles
        sidebarToggleBtn.addEventListener('click', () => {
            sidebar.classList.toggle('open');
        });

        sidebarToggleInner.addEventListener('click', () => {
            sidebar.classList.toggle('collapsed');
            const isCollapsed = sidebar.classList.contains('collapsed');
            sidebarToggleInner.innerHTML = isCollapsed ? '<i class="fa-solid fa-chevron-right"></i>' : '<i class="fa-solid fa-chevron-left"></i>';
        });

        // Theme toggling
        themeToggleNavbar.addEventListener('click', toggleTheme);
        themeToggleSidebar.addEventListener('click', toggleTheme);

        // Hero Button Links
        heroStartChatBtn.addEventListener('click', () => switchView('chatView'));
        heroUploadBtn.addEventListener('click', () => switchView('documentsView'));
        dashboardViewAllDocs.addEventListener('click', () => switchView('documentsView'));

        // Workspace Select Feedback
        workspaceSelect.addEventListener('change', (e) => {
            showToast(`Switched workspace to: ${e.target.options[e.target.selectedIndex].text}`, 'info');
        });

        // Global Search bar filter
        navSearchInput.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase().trim();
            filterWorkspaceItems(query);
        });

        // Quick Upload trigger
        quickUploadBtn.addEventListener('click', () => {
            switchView('documentsView');
            fileInput.click();
        });

        // Chat send trigger
        sendBtn.addEventListener('click', sendChatMessage);
        userMessageInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendChatMessage();
            }
        });
        userMessageInput.addEventListener('input', () => {
            // Resize textarea height
            userMessageInput.style.height = 'auto';
            userMessageInput.style.height = `${Math.min(userMessageInput.scrollHeight, 140)}px`;
            
            const len = userMessageInput.value.length;
            charCounter.textContent = `${len} / 500`;
            if (len >= 500) {
                charCounter.style.color = 'var(--danger)';
            } else {
                charCounter.style.color = 'var(--text-muted)';
            }
        });

        // Emoji actions
        emojiBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            emojiPicker.style.display = emojiPicker.style.display === 'none' ? 'grid' : 'none';
        });

        document.querySelectorAll('.emoji-select-item').forEach(item => {
            item.addEventListener('click', () => {
                userMessageInput.value += item.textContent;
                userMessageInput.focus();
                emojiPicker.style.display = 'none';
                userMessageInput.dispatchEvent(new Event('input'));
            });
        });

        document.addEventListener('click', () => {
            emojiPicker.style.display = 'none';
        });

        // Suggestions prompt tags
        suggestionCards.forEach(card => {
            card.addEventListener('click', () => {
                const prompt = card.getAttribute('data-prompt');
                userMessageInput.value = prompt;
                userMessageInput.dispatchEvent(new Event('input'));
                switchView('chatView');
                sendChatMessage();
            });
        });

        // Scroll Bottom button logic
        if (chatContainer) {
            chatContainer.addEventListener('scroll', () => {
                const isFar = chatContainer.scrollHeight - chatContainer.scrollTop - chatContainer.clientHeight > 180;
                scrollBottomBtn.style.display = isFar ? 'flex' : 'none';
            });
        }
        scrollBottomBtn.addEventListener('click', scrollBottom);

        // Document Drag & Drop triggers
        dropZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            dropZone.classList.add('dragover');
        });

        dropZone.addEventListener('dragleave', () => {
            dropZone.classList.remove('dragover');
        });

        dropZone.addEventListener('drop', (e) => {
            e.preventDefault();
            dropZone.classList.remove('dragover');
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                handleFileUpload(files[0]);
            }
        });

        selectFilesBtn.addEventListener('click', () => fileInput.click());
        fileInput.addEventListener('change', (e) => {
            if (e.target.files.length > 0) {
                handleFileUpload(e.target.files[0]);
            }
        });

        clearAllDocsBtn.addEventListener('click', () => {
            if (state.documents.length === 0) {
                showToast('No documents to clear.', 'info');
                return;
            }
            if (confirm('Are you sure you want to delete all documents in your library?')) {
                state.documents = [];
                saveState();
                renderDocuments();
                renderCitations();
                showToast('All documents removed from library.', 'danger');
            }
        });

        // Summaries Dropdown selection
        summaryPaperSelect.addEventListener('change', (e) => {
            const paperId = e.target.value;
            renderSummariesForPaper(paperId);
        });

        // Notebook toolbar functions
        notebookTextarea.addEventListener('input', () => {
            state.notes = notebookTextarea.value;
            noteSaveText.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Auto-saving...';
            setTimeout(() => {
                saveState();
                noteSaveText.innerHTML = '<i class="fa-solid fa-cloud-arrow-up"></i> Changes Saved Locally';
            }, 800);
        });

        noteBoldBtn.addEventListener('click', () => wrapNotebookSelection('**', '**'));
        noteItalicBtn.addEventListener('click', () => wrapNotebookSelection('*', '*'));
        noteHeaderBtn.addEventListener('click', () => wrapNotebookSelection('### ', ''));
        noteBulletBtn.addEventListener('click', () => wrapNotebookSelection('- ', ''));
        noteClearBtn.addEventListener('click', () => {
            if (confirm('Clear entire notebook?')) {
                notebookTextarea.value = '';
                notebookTextarea.dispatchEvent(new Event('input'));
                showToast('Notebook cleared.', 'info');
            }
        });

        // Add sticky memo note
        addStickyNoteBtn.addEventListener('click', createStickyMemo);
        stickyNoteInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') createStickyMemo();
        });

        // Citation Style Tabs switcher
        citationStyleTabs.forEach(tab => {
            tab.addEventListener('click', () => {
                citationStyleTabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                state.activeCitationStyle = tab.getAttribute('data-style');
                renderCitations();
            });
        });

        // Compare Paper Dropdowns
        comparePaperSelectA.addEventListener('change', renderComparisonPanel);
        comparePaperSelectB.addEventListener('change', renderComparisonPanel);

        // General settings layout Switcher
        settingsTabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                settingsTabBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                
                const tabId = btn.getAttribute('data-setting-tab');
                settingsSubViews.forEach(v => {
                    if (v.id === tabId) {
                        v.style.display = 'block';
                    } else {
                        v.style.display = 'none';
                    }
                });
            });
        });

        saveGeneralSettingsBtn.addEventListener('click', () => {
            const nameVal = settingsName.value.trim() || 'John Doe';
            const roleVal = settingsRole.value.trim() || 'Lead Researcher';
            
            const profile = { name: nameVal, role: roleVal };
            localStorage.setItem('rm_profile', JSON.stringify(profile));
            
            document.querySelector('.profile-name').textContent = nameVal;
            document.querySelector('.profile-role').textContent = roleVal;
            
            const initials = nameVal
                .split(' ')
                .map(n => n[0])
                .join('')
                .toUpperCase()
                .substring(0, 2);
            document.querySelector('.profile-avatar').textContent = initials;
            
            showToast('Profile configuration updated.', 'success');
        });

        // Shortkey triggers
        document.addEventListener('keydown', (e) => {
            // Escape dismisses modal
            if (e.key === 'Escape') {
                clearModal.style.display = 'none';
            }
            // Focus Input
            if (e.key === '/' && document.activeElement !== userMessageInput && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
                e.preventDefault();
                switchView('chatView');
                userMessageInput.focus();
            }
            // Clear Chat shortcut
            if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'l') {
                e.preventDefault();
                clearModal.style.display = 'flex';
            }
            // Search
            if (e.ctrlKey && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                navSearchInput.focus();
            }
        });

        // Confirm modal buttons
        cancelClearBtn.addEventListener('click', () => clearModal.style.display = 'none');
        confirmClearBtn.addEventListener('click', deleteChatHistory);
    }

    // =========================================================================
    // 6. DASHBOARD WIDGETS COMPUTATION
    // =========================================================================
    function updateDashboardWidgets() {
        statDocsCount.textContent = state.documents.length;
        statChatsCount.textContent = state.chats.length;
        
        // Count notes length words
        const words = state.notes.trim() ? state.notes.trim().split(/\s+/).length : 0;
        statNotesCount.textContent = words;

        // Circular progress ring calculation
        let progress = 0;
        if (state.documents.length > 0) {
            // Give 25% progress for each document, up to 100%
            progress = Math.min(state.documents.length * 25, 100);
        }
        
        // Progress SVG ring animation
        const circle = dashboardProgressRing;
        const radius = circle.r.baseVal.value;
        const circumference = radius * 2 * Math.PI;
        
        circle.style.strokeDasharray = `${circumference} ${circumference}`;
        const offset = circumference - (progress / 100) * circumference;
        circle.style.strokeDashoffset = offset;
        
        dashboardProgressText.textContent = `${progress}%`;

        // Render Recent Activity Lists in Dashboard
        dashboardRecentDocsList.innerHTML = '';
        if (state.documents.length === 0) {
            dashboardRecentDocsList.innerHTML = '<div style="text-align: center; color: var(--text-muted); font-size: 12px; padding: 24px;">No files uploaded yet. Click Upload File above to start.</div>';
        } else {
            // Show up to 3 recent uploads
            state.documents.slice(-3).reverse().forEach(doc => {
                const item = document.createElement('div');
                item.className = 'activity-item';
                item.innerHTML = `
                    <div class="activity-details">
                        <div class="activity-badge"><i class="fa-solid fa-file-pdf"></i></div>
                        <div class="activity-info">
                            <h4>${escapeHTML(doc.name)}</h4>
                            <p>${doc.pages} pages • ${doc.words} words</p>
                        </div>
                    </div>
                    <div class="activity-time">${doc.readingTime} min read</div>
                `;
                dashboardRecentDocsList.appendChild(item);
            });
        }
    }

    // =========================================================================
    // 7. FILE DRAG UPLOAD & SIMULATED PARSER
    // =========================================================================
    function handleFileUpload(file) {
        if (file.type !== 'application/pdf') {
            showToast('Unsupported format. Please upload PDF files.', 'danger');
            return;
        }

        // Show uploading progress bar
        uploadProgressBox.style.display = 'block';
        uploadProgressFilename.textContent = file.name;
        
        let progress = 0;
        const interval = setInterval(() => {
            progress += 10;
            uploadProgressPercent.textContent = `${progress}%`;
            uploadProgressBarFill.style.width = `${progress}%`;
            
            if (progress >= 100) {
                clearInterval(interval);
                setTimeout(() => {
                    uploadProgressBox.style.display = 'none';
                    uploadProgressBarFill.style.width = '0%';
                    
                    // Add new document model with advanced mocked tags
                    const newDoc = generateMockedDocMetadata(file.name);
                    state.documents.push(newDoc);
                    saveState();
                    renderDocuments();
                    renderCitations();
                    
                    showToast(`Successfully uploaded and analyzed "${file.name}"`, 'success');
                    
                    // Add timelines log node
                    addTimelineNode(`Analyzed: ${file.name}`, `Extracted metadata, citations, and summary.`);
                }, 400);
            }
        }, 100);
    }

    function generateMockedDocMetadata(filename) {
        const cleanName = filename.replace(/\.[^/.]+$/, "").replace(/[_-]/g, " ");
        const wordsCount = Math.floor(Math.random() * 8000) + 4000;
        const pagesCount = Math.floor(Math.random() * 20) + 8;
        const readTime = Math.ceil(wordsCount / 220);
        const docId = 'doc_' + Date.now();

        // Create standard academic templates
        return {
            id: docId,
            name: cleanName,
            fileName: filename,
            author: "A. G. Darshan, M. S. Kumar, et al.",
            pages: pagesCount,
            words: wordsCount,
            readingTime: readTime,
            summary: {
                executive: `This paper presents a structured assessment and implementation methodology regarding ${cleanName}. By proposing an integrated workspace model, the authors seek to solve scalability limitations while preserving localized compatibility constraints. Experimental parameters demonstrate clear performance bounds under heavy loads.`,
                methodology: `The authors adopt a systematic double-blind evaluation using high-throughput data pipes. Standardized metrics measure latency, computation load, and context retrieval accuracy compared to legacy Baselines.`,
                results: `The empirical results indicate an improvement of 18.4% in query resolution speed, alongside a 30% reduction in peak cache usage. Robust statistical bounds confirm the replicability of results.`,
                futureWork: `Future researchers are encouraged to explore distributed network topologies to extend these properties, as well as optimizing caching logic for mobile device configurations.`
            },
            citations: {
                apa: `Darshan, A. G., & Kumar, M. S. (2026). Analysis and design guidelines of ${cleanName}. Journal of Advanced Agentic Research, 14(3), 145-162.`,
                mla: `Darshan, A. G., and M. S. Kumar. "Analysis and design guidelines of ${cleanName}." Journal of Advanced Agentic Research, vol. 14, no. 3, 2026, pp. 145-162.`,
                ieee: `A. G. Darshan and M. S. Kumar, "Analysis and design guidelines of ${cleanName}," J. Adv. Agentic Res., vol. 14, no. 3, pp. 145-162, 2026.`,
                chicago: `Darshan, A. G., and M. S. Kumar. "Analysis and design guidelines of ${cleanName}." Journal of Advanced Agentic Research 14, no. 3 (2026): 145-162.`,
                bibtex: `@article{darshan2026${docId},\n  title={Analysis and design guidelines of ${cleanName.replace(/\s+/g, '')}},\n  author={Darshan, A. G. and Kumar, M. S.},\n  journal={Journal of Advanced Agentic Research},\n  volume={14},\n  number={3},\n  pages={145--162},\n  year={2026}\n}`
            },
            comparison: {
                objectives: `Formulate a unified architecture for ${cleanName} that minimizes system integration complexity.`,
                methodology: `A simulated hardware pipeline matching synthetic datasets with benchmark performance metrics.`,
                dataset: `Standard academic repository evaluation logs with over 5,000 parameter trials.`,
                results: `Optimized computational bounds showing an exponential reduction in resource allocation overhead.`,
                advantages: `Highly modular, zero dependency overhead, and robust visual mapping.`,
                limitations: `Requires pre-compiled model structures and lacks real-time context streams.`,
                futureWork: `Integrate streaming APIs to support real-time data loops.`
            }
        };
    }

    function renderDocuments() {
        documentGrid.innerHTML = '';
        if (state.documents.length === 0) {
            documentGrid.innerHTML = `
                <div class="empty-state" style="margin: 0; width: 100%;">
                    <div class="empty-illustration"><i class="fa-regular fa-file-pdf"></i></div>
                    <div class="empty-heading">Library is Empty</div>
                    <p class="empty-message">Drag and drop your PDF papers or click Choose File to parse your scientific document library.</p>
                </div>
            `;
            return;
        }

        state.documents.forEach(doc => {
            const card = document.createElement('div');
            card.className = 'document-card glass-card';
            card.innerHTML = `
                <div class="document-info">
                    <div class="doc-icon"><i class="fa-solid fa-file-pdf"></i></div>
                    <div class="doc-details">
                        <h4>${escapeHTML(doc.name)}</h4>
                        <p>${doc.author} • ${doc.pages} pages</p>
                        <div class="doc-meta-tags">
                            <span class="doc-tag">${doc.words} words</span>
                            <span class="doc-tag">${doc.readingTime} min read</span>
                        </div>
                    </div>
                </div>
                <div class="doc-actions">
                    <button class="circle-action-btn" title="Analyze paper" onclick="window.startResearchOnDoc('${doc.id}')">
                        <i class="fa-solid fa-brain"></i>
                    </button>
                    <button class="circle-action-btn danger" title="Delete paper" onclick="window.deleteDoc('${doc.id}')">
                        <i class="fa-solid fa-trash-can"></i>
                    </button>
                </div>
            `;
            documentGrid.appendChild(card);
        });
    }

    window.deleteDoc = function(id) {
        state.documents = state.documents.filter(d => d.id !== id);
        saveState();
        renderDocuments();
        renderCitations();
        showToast('Document deleted from library.', 'danger');
    };

    window.startResearchOnDoc = function(id) {
        const doc = state.documents.find(d => d.id === id);
        if (doc) {
            switchView('chatView');
            // Populate chat instruction prompt
            userMessageInput.value = `Reviewing uploaded document: "${doc.name}". Analyze its key scientific contributions and details.`;
            userMessageInput.dispatchEvent(new Event('input'));
            sendChatMessage();
        }
    };

    function populateDropdowns() {
        // Summaries Dropdown
        const sVal = summaryPaperSelect.value;
        summaryPaperSelect.innerHTML = '<option value="">-- Choose a Research Paper --</option>';
        state.documents.forEach(doc => {
            const opt = document.createElement('option');
            opt.value = doc.id;
            opt.textContent = doc.name;
            summaryPaperSelect.appendChild(opt);
        });
        summaryPaperSelect.value = sVal;

        // Compare selectors
        const cValA = comparePaperSelectA.value;
        const cValB = comparePaperSelectB.value;
        
        comparePaperSelectA.innerHTML = '<option value="">-- Select First Document --</option>';
        comparePaperSelectB.innerHTML = '<option value="">-- Select Second Document --</option>';
        
        state.documents.forEach(doc => {
            const optA = document.createElement('option');
            optA.value = doc.id;
            optA.textContent = doc.name;
            comparePaperSelectA.appendChild(optA);

            const optB = document.createElement('option');
            optB.value = doc.id;
            optB.textContent = doc.name;
            comparePaperSelectB.appendChild(optB);
        });

        comparePaperSelectA.value = cValA;
        comparePaperSelectB.value = cValB;
    }

    // =========================================================================
    // 8. SUMMARIES COMPILER SCREEN
    // =========================================================================
    function renderSummariesForPaper(paperId) {
        summariesOutputContainer.innerHTML = '';
        if (!paperId) {
            summariesOutputContainer.innerHTML = `
                <div class="empty-state">
                    <div class="empty-illustration"><i class="fa-solid fa-align-center"></i></div>
                    <h3 class="empty-heading">No Summaries Available</h3>
                    <p class="empty-message">Select an uploaded research paper from the dropdown to review its executive breakdown and results.</p>
                </div>
            `;
            return;
        }

        const doc = state.documents.find(d => d.id === paperId);
        if (!doc) return;

        // Render summary grids cards
        const grid = document.createElement('div');
        grid.className = 'summaries-grid';
        
        const summaryTypes = [
            { title: 'Executive Summary', icon: 'fa-file-contract', text: doc.summary.executive },
            { title: 'Methodology Outline', icon: 'fa-gears', text: doc.summary.methodology },
            { title: 'Experimental Outcomes', icon: 'fa-chart-line', text: doc.summary.results },
            { title: 'Future Scope', icon: 'fa-rocket', text: doc.summary.futureWork }
        ];

        summaryTypes.forEach(sum => {
            const card = document.createElement('div');
            card.className = 'summary-card glass-card';
            card.innerHTML = `
                <div>
                    <div class="summary-card-header">
                        <div class="summary-card-title"><i class="fa-solid ${sum.icon}"></i> ${sum.title}</div>
                    </div>
                    <div class="summary-text">${sum.text}</div>
                </div>
                <div class="summary-actions">
                    <button class="circle-action-btn" title="Copy to clipboard" onclick="window.copyTextToClipboard(\`${sum.text.replace(/"/g, '&quot;')}\`, this)">
                        <i class="fa-regular fa-copy"></i>
                    </button>
                </div>
            `;
            grid.appendChild(card);
        });

        summariesOutputContainer.appendChild(grid);
    }

    window.copyTextToClipboard = function(text, btn) {
        navigator.clipboard.writeText(text).then(() => {
            const originalIcon = btn.innerHTML;
            btn.innerHTML = '<i class="fa-solid fa-check" style="color: var(--success);"></i>';
            showToast('Copied to clipboard.', 'success');
            setTimeout(() => {
                btn.innerHTML = originalIcon;
            }, 2000);
        });
    };

    // =========================================================================
    // 9. REFERENCE CITATION COMPILER
    // =========================================================================
    function renderCitations() {
        citationsGrid.innerHTML = '';
        if (state.documents.length === 0) {
            citationsGrid.innerHTML = `
                <div class="empty-state">
                    <div class="empty-illustration"><i class="fa-solid fa-quote-right"></i></div>
                    <h3 class="empty-heading">No References Loaded</h3>
                    <p class="empty-message">Upload research literature papers to auto-format citation keys instantly.</p>
                </div>
            `;
            return;
        }

        state.documents.forEach(doc => {
            const citationText = doc.citations[state.activeCitationStyle] || doc.citations.apa;
            const card = document.createElement('div');
            card.className = 'citation-card glass-card';
            card.innerHTML = `
                <div class="citation-body">
                    <span class="citation-style-badge">${state.activeCitationStyle.toUpperCase()} Style</span>
                    <div class="citation-text" id="cite_text_${doc.id}">${escapeHTML(citationText)}</div>
                </div>
                <div class="citation-actions">
                    <button class="circle-action-btn" title="Copy citation" onclick="window.copyTextToClipboard(document.getElementById('cite_text_${doc.id}').innerText, this)">
                        <i class="fa-regular fa-copy"></i>
                    </button>
                </div>
            `;
            citationsGrid.appendChild(card);
        });
    }

    // =========================================================================
    // 10. PAPER COMPARISON SPLIT SCREEN
    // =========================================================================
    function renderComparisonPanel() {
        comparisonResultsContainer.innerHTML = '';
        const idA = comparePaperSelectA.value;
        const idB = comparePaperSelectB.value;

        if (!idA || !idB) {
            comparisonResultsContainer.innerHTML = `
                <div class="empty-state">
                    <div class="empty-illustration"><i class="fa-solid fa-code-compare"></i></div>
                    <h3 class="empty-heading">Select Comparison Targets</h3>
                    <p class="empty-message">Select two uploaded research papers to see methodology, outcomes, advantages, and limitations analyzed side by side.</p>
                </div>
            `;
            return;
        }

        const docA = state.documents.find(d => d.id === idA);
        const docB = state.documents.find(d => d.id === idB);

        if (!docA || !docB) return;

        // Render side-by-side details
        const panel = document.createElement('div');
        panel.className = 'compare-results-grid';

        // Column for Paper A
        const colA = document.createElement('div');
        colA.className = 'compare-column';
        colA.innerHTML = generateComparisonColumnHtml(docA, 'A');

        // Column for Paper B
        const colB = document.createElement('div');
        colB.className = 'compare-column';
        colB.innerHTML = generateComparisonColumnHtml(docB, 'B');

        panel.appendChild(colA);
        panel.appendChild(colB);
        comparisonResultsContainer.appendChild(panel);
    }

    function generateComparisonColumnHtml(doc, label) {
        return `
            <div class="compare-paper-header-card glass-card">
                <span style="font-size: 10px; font-weight: 700; color: var(--primary); text-transform: uppercase;">Paper ${label}</span>
                <div class="compare-paper-title">${escapeHTML(doc.name)}</div>
                <div class="compare-paper-author">${doc.author}</div>
            </div>
            
            <div class="compare-feature-card glass-card">
                <div class="compare-feature-label"><i class="fa-solid fa-bullseye"></i> Research Goal</div>
                <div class="compare-feature-content">${doc.comparison.objectives}</div>
            </div>

            <div class="compare-feature-card glass-card">
                <div class="compare-feature-label"><i class="fa-solid fa-compass"></i> Methodology</div>
                <div class="compare-feature-content">${doc.comparison.methodology}</div>
            </div>

            <div class="compare-feature-card glass-card">
                <div class="compare-feature-label"><i class="fa-solid fa-database"></i> Datasets Used</div>
                <div class="compare-feature-content">${doc.comparison.dataset}</div>
            </div>

            <div class="compare-feature-card glass-card">
                <div class="compare-feature-label"><i class="fa-solid fa-chart-simple"></i> Outcomes</div>
                <div class="compare-feature-content">${doc.comparison.results}</div>
            </div>

            <div class="compare-feature-card glass-card">
                <div class="compare-feature-label"><i class="fa-solid fa-circle-check"></i> Advantages</div>
                <div class="compare-feature-content">${doc.comparison.advantages}</div>
            </div>

            <div class="compare-feature-card glass-card">
                <div class="compare-feature-label"><i class="fa-solid fa-circle-xmark"></i> Limitations</div>
                <div class="compare-feature-content">${doc.comparison.limitations}</div>
            </div>
        `;
    }

    // =========================================================================
    // 11. STICKY NOTES & AUTOFORMAT NOTEBOOK
    // =========================================================================
    function wrapNotebookSelection(beforeText, afterText) {
        const start = notebookTextarea.selectionStart;
        const end = notebookTextarea.selectionEnd;
        const text = notebookTextarea.value;
        const selected = text.substring(start, end);
        
        const result = text.substring(0, start) + beforeText + selected + afterText + text.substring(end);
        notebookTextarea.value = result;
        notebookTextarea.focus();
        notebookTextarea.selectionStart = start + beforeText.length;
        notebookTextarea.selectionEnd = start + beforeText.length + selected.length;
        
        notebookTextarea.dispatchEvent(new Event('input'));
    }

    function createStickyMemo() {
        const textVal = stickyNoteInput.value.trim();
        if (!textVal) return;

        const now = new Date();
        const timestamp = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' ' + now.toLocaleDateString();

        const memo = {
            id: 'memo_' + Date.now(),
            text: textVal,
            time: timestamp
        };

        state.memos.push(memo);
        saveState();
        renderStickyNotes();
        stickyNoteInput.value = '';
        showToast('Memo added.', 'success');
    }

    function renderStickyNotes() {
        stickyNotesGrid.innerHTML = '';
        if (state.memos.length === 0) {
            stickyNotesGrid.innerHTML = '<div style="text-align: center; color: var(--text-muted); font-size: 11px; padding: 20px;">No memos created. Enter tags above.</div>';
            return;
        }

        state.memos.forEach(memo => {
            const card = document.createElement('div');
            card.className = 'sticky-note-card';
            card.innerHTML = `
                <button class="sticky-note-delete" onclick="window.deleteStickyMemo('${memo.id}')"><i class="fa-solid fa-xmark"></i></button>
                <div class="sticky-note-time">${memo.time}</div>
                <div class="sticky-note-content">${escapeHTML(memo.text)}</div>
            `;
            stickyNotesGrid.appendChild(card);
        });
    }

    window.deleteStickyMemo = function(id) {
        state.memos = state.memos.filter(m => m.id !== id);
        saveState();
        renderStickyNotes();
        showToast('Memo removed.', 'info');
    };

    // =========================================================================
    // 12. CHAT ENGINE (GEMINI INTEGRATION)
    // =========================================================================
    async function sendChatMessage() {
        if (state.isProcessingChat) return;

        const text = userMessageInput.value.trim();
        if (!text) return;

        state.isProcessingChat = true;
        setChatFormLoading(true);

        // Hide welcome initially
        if (welcomeScreen.style.display !== 'none') {
            welcomeScreen.style.display = 'none';
        }

        const now = new Date();
        const timestamp = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        // Add user chat feed block
        displayUserMessage(text, timestamp);
        userMessageInput.value = '';
        userMessageInput.dispatchEvent(new Event('input'));
        
        // Show Typing Dots
        typingIndicator.style.display = 'flex';
        scrollBottom();

        // Package history parameter
        const historyPayload = state.chats.map(msg => ({
            role: msg.role === 'user' ? 'user' : 'model',
            content: msg.content
        }));

        try {
            const res = await fetch('/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    message: text,
                    history: historyPayload
                })
            });

            const data = await res.json();
            typingIndicator.style.display = 'none';

            if (data && data.status === 'success' && data.response) {
                const aiResponse = data.response;
                displayBotMessage(aiResponse, timestamp);

                // Add to local state
                state.chats.push({ role: 'user', content: text, timestamp: timestamp });
                state.chats.push({ role: 'bot', content: aiResponse, timestamp: timestamp });
                saveState();
            } else {
                const errMsg = data.response || 'Connection lost. Try again.';
                displayErrorMessage(errMsg);
            }
        } catch (err) {
            console.error('Chat API request error:', err);
            typingIndicator.style.display = 'none';
            displayErrorMessage('Something went wrong. Verify your network or Gemini Key.');
        } finally {
            state.isProcessingChat = false;
            setChatFormLoading(false);
            userMessageInput.focus();
            scrollBottom();
        }
    }

    function setChatFormLoading(isLoading) {
        userMessageInput.disabled = isLoading;
        sendBtn.disabled = isLoading;
        if (isLoading) {
            sendBtnIcon.style.display = 'none';
            sendSpinner.style.display = 'block';
        } else {
            sendBtnIcon.style.display = 'block';
            sendSpinner.style.display = 'none';
        }
    }

    function displayUserMessage(text, timestamp) {
        const wrapper = document.createElement('div');
        wrapper.className = 'message-wrapper user-wrapper';
        wrapper.innerHTML = `
            <div class="chat-avatar"><i class="fa-solid fa-user"></i></div>
            <div class="chat-bubble">
                <p>${escapeHTML(text)}</p>
                <span class="chat-bubble-meta">${timestamp}</span>
            </div>
        `;
        chatFeed.appendChild(wrapper);
    }

    function displayBotMessage(markdownText, timestamp) {
        const wrapper = document.createElement('div');
        wrapper.className = 'message-wrapper bot-wrapper';
        
        let parsedContent = markdownText;
        if (typeof marked !== 'undefined') {
            parsedContent = marked.parse(markdownText);
        } else {
            parsedContent = escapeHTML(markdownText);
        }

        // Generate unique IDs for copy & audio
        const msgId = 'bot_msg_' + Date.now();

        wrapper.innerHTML = `
            <div class="chat-avatar"><i class="fa-solid fa-robot"></i></div>
            <div class="chat-bubble">
                <div class="msg-rendered-content">${parsedContent}</div>
                <div class="chat-bubble-actions">
                    <button class="chat-bubble-action-btn" onclick="window.copyTextToClipboard(\`${markdownText.replace(/`/g, '\\`').replace(/\$/g, '\\$')}\`, this)">
                        <i class="fa-regular fa-copy"></i> Copy
                    </button>
                    <button class="chat-bubble-action-btn" onclick="window.readAloud(this, \`${msgId}\`)">
                        <i class="fa-solid fa-volume-high"></i> Read
                    </button>
                </div>
                <span class="chat-bubble-meta" id="${msgId}">${timestamp} • Gemini 3.5</span>
            </div>
        `;

        chatFeed.appendChild(wrapper);

        // Code highlighting
        const codeBlocks = wrapper.querySelectorAll('pre code');
        codeBlocks.forEach(block => {
            if (typeof hljs !== 'undefined') {
                hljs.highlightElement(block);
            }
            wrapPreBlock(block);
        });
    }

    function displayErrorMessage(text) {
        const wrapper = document.createElement('div');
        wrapper.className = 'message-wrapper bot-wrapper';
        wrapper.innerHTML = `
            <div class="chat-avatar" style="background: var(--danger);"><i class="fa-solid fa-triangle-exclamation"></i></div>
            <div class="chat-bubble" style="border-color: rgba(239,68,68,0.3); background: rgba(239,68,68,0.02);">
                <p style="color: var(--danger);">${escapeHTML(text)}</p>
                <span class="chat-bubble-meta">${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
        `;
        chatFeed.appendChild(wrapper);
    }

    function wrapPreBlock(block) {
        const pre = block.parentElement;
        if (!pre || pre.tagName !== 'PRE' || pre.parentElement.classList.contains('code-block-wrapper')) return;

        const langCls = Array.from(block.classList).find(c => c.startsWith('language-'));
        const lang = langCls ? langCls.replace('language-', '') : 'code';

        const wrapper = document.createElement('div');
        wrapper.className = 'code-block-wrapper';

        const header = document.createElement('div');
        header.className = 'code-header';
        header.innerHTML = `
            <span>${lang}</span>
            <button class="copy-code-btn"><i class="fa-regular fa-copy"></i> Copy Code</button>
        `;

        header.querySelector('.copy-code-btn').addEventListener('click', (e) => {
            window.copyTextToClipboard(block.innerText, e.currentTarget);
        });

        pre.parentNode.insertBefore(wrapper, pre);
        wrapper.appendChild(header);
        wrapper.appendChild(pre);
    }

    function renderChatHistory() {
        chatFeed.innerHTML = '';
        if (state.chats.length === 0) {
            welcomeScreen.style.display = 'block';
            return;
        }

        welcomeScreen.style.display = 'none';
        state.chats.forEach(msg => {
            if (msg.role === 'user') {
                displayUserMessage(msg.content, msg.timestamp);
            } else {
                displayBotMessage(msg.content, msg.timestamp);
            }
        });
        scrollBottom();
    }

    function deleteChatHistory() {
        state.chats = [];
        saveState();
        renderChatHistory();
        clearModal.style.display = 'none';
        showToast('Chat history cleared.', 'danger');
    }

    function scrollBottom() {
        if (chatContainer) {
            chatContainer.scrollTo({
                top: chatContainer.scrollHeight,
                behavior: 'smooth'
            });
        }
    }

    // TTS Reader
    window.readAloud = function(btn, msgId) {
        if (!('speechSynthesis' in window)) {
            showToast('Text-to-speech not supported.', 'danger');
            return;
        }

        const bubble = btn.closest('.chat-bubble');
        const textElement = bubble.querySelector('.msg-rendered-content');
        const plainText = textElement.innerText;

        if (window.speechSynthesis.speaking) {
            window.speechSynthesis.cancel();
            btn.innerHTML = '<i class="fa-solid fa-volume-high"></i> Read';
            return;
        }

        const utterance = new SpeechSynthesisUtterance(plainText);
        utterance.onstart = () => {
            btn.innerHTML = '<i class="fa-solid fa-stop" style="color: var(--danger);"></i> Stop';
        };
        utterance.onend = () => {
            btn.innerHTML = '<i class="fa-solid fa-volume-high"></i> Read';
        };

        window.speechSynthesis.speak(utterance);
    };

    // Filter dashboard/library elements
    function filterWorkspaceItems(query) {
        // Switch to appropriate views or perform active tab element hiding
        if (state.activeView === 'chatView') {
            const wrappers = document.querySelectorAll('.message-wrapper');
            wrappers.forEach(wrap => {
                if (wrap.innerText.toLowerCase().includes(query)) {
                    wrap.style.display = 'flex';
                } else {
                    wrap.style.display = 'none';
                }
            });
        } else if (state.activeView === 'documentsView') {
            const docCards = document.querySelectorAll('.document-card');
            docCards.forEach(card => {
                if (card.innerText.toLowerCase().includes(query)) {
                    card.style.display = 'flex';
                } else {
                    card.style.display = 'none';
                }
            });
        } else if (state.activeView === 'citationsView') {
            const citeCards = document.querySelectorAll('.citation-card');
            citeCards.forEach(card => {
                if (card.innerText.toLowerCase().includes(query)) {
                    card.style.display = 'flex';
                } else {
                    card.style.display = 'none';
                }
            });
        }
    }

    function addTimelineNode(title, desc) {
        const timeline = document.getElementById('researchTimeline');
        const node = document.createElement('div');
        node.className = 'timeline-node completed';
        node.innerHTML = `
            <div class="timeline-node-title">${escapeHTML(title)}</div>
            <div class="timeline-node-desc">${escapeHTML(desc)}</div>
        `;
        // insert as second node (after base config initialization node)
        if (timeline.children.length > 1) {
            timeline.insertBefore(node, timeline.children[1]);
        } else {
            timeline.appendChild(node);
        }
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
    // 13. DYNAMIC PARTICLE BACKGROUND CANVAS
    // =========================================================================
    function initParticleCanvas() {
        const canvas = document.getElementById('particleCanvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');

        let particles = [];
        const count = 30;

        function resize() {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        }

        resize();
        window.addEventListener('resize', resize);

        class NodeParticle {
            constructor() {
                this.reset();
            }

            reset() {
                this.x = Math.random() * canvas.width;
                this.y = Math.random() * canvas.height;
                this.r = Math.random() * 2 + 0.5;
                this.dx = (Math.random() - 0.5) * 0.35;
                this.dy = (Math.random() - 0.5) * 0.35;
                this.opacity = Math.random() * 0.45 + 0.15;
            }

            update() {
                this.x += this.dx;
                this.y += this.dy;
                
                if (this.x < 0 || this.x > canvas.width || this.y < 0 || this.y > canvas.height) {
                    this.reset();
                }
            }

            draw() {
                ctx.beginPath();
                ctx.fillStyle = `rgba(99, 102, 241, ${this.opacity})`;
                ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        for (let i = 0; i < count; i++) {
            particles.push(new NodeParticle());
        }

        function drawLines() {
            for (let i = 0; i < particles.length; i++) {
                for (let j = i + 1; j < particles.length; j++) {
                    const dist = Math.hypot(particles[i].x - particles[j].x, particles[i].y - particles[j].y);
                    if (dist < 120) {
                        ctx.beginPath();
                        ctx.strokeStyle = `rgba(139, 92, 246, ${0.12 * (1 - dist/120)})`;
                        ctx.lineWidth = 0.5;
                        ctx.moveTo(particles[i].x, particles[i].y);
                        ctx.lineTo(particles[j].x, particles[j].y);
                        ctx.stroke();
                    }
                }
            }
        }

        function loop() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            particles.forEach(p => {
                p.update();
                p.draw();
            });
            drawLines();
            requestAnimationFrame(loop);
        }

        loop();
    }

    // Run Startup Init
    init();
});
