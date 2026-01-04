
document.addEventListener('DOMContentLoaded', () => {
    // --- HELPER MODAL LOGIC ---
    const helpBtn = document.getElementById('helpBtn');
    const helpModal = document.getElementById('helpModal');
    const closeHelp = document.getElementById('closeHelp');

    if (helpBtn && helpModal) {
        helpBtn.addEventListener('click', (e) => {
            e.preventDefault();
            helpModal.classList.add('active');
        });

        closeHelp.addEventListener('click', () => {
            helpModal.classList.remove('active');
        });

        // Close on outside click
        helpModal.addEventListener('click', (e) => {
            if (e.target === helpModal) helpModal.classList.remove('active');
        });
    }

    // --- UTILS ---
    function speak(text) {
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel(); // Stop previous
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = 'zh-CN';
            utterance.rate = 0.8; // Slightly slower for learning
            window.speechSynthesis.speak(utterance);
        } else {
            alert("Browser Anda tidak mendukung Text-to-Speech.");
        }
    }

    function getTodayString() {
        const d = new Date();
        return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
    }

    // --- ANIMATIONS & NAVBAR ---
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) navbar.classList.add('scrolled');
        else navbar.classList.remove('scrolled');
    });

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.animate-on-scroll').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'all 0.6s ease-out';
        observer.observe(el);
    });

    // --- HANZI CANVAS (Updated size) ---
    const canvas = document.getElementById('hanziCanvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let painting = false;

        function startPosition(e) { painting = true; draw(e); }
        function finishedPosition() { painting = false; ctx.beginPath(); }
        function draw(e) {
            if (!painting) return;
            e.preventDefault();
            const rect = canvas.getBoundingClientRect();
            const x = (e.clientX || e.touches[0].clientX) - rect.left;
            const y = (e.clientY || e.touches[0].clientY) - rect.top;

            ctx.lineWidth = 4; // REDUCED SIZE as requested
            ctx.lineCap = 'round';
            ctx.strokeStyle = '#000';

            ctx.lineTo(x, y);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(x, y);
        }

        canvas.addEventListener('mousedown', startPosition);
        canvas.addEventListener('mouseup', finishedPosition);
        canvas.addEventListener('mousemove', draw);
        canvas.addEventListener('touchstart', startPosition);
        canvas.addEventListener('touchend', finishedPosition);
        canvas.addEventListener('touchmove', draw);

        document.getElementById('clearCanvas')?.addEventListener('click', () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        });

        // --- NEW: 9 DAILY HANZI EXAMPLES ---
        const hanziDB = [
            { c: '一', p: 'Yī', m: 'Satu' }, { c: '二', p: 'Èr', m: 'Dua' }, { c: '三', p: 'Sān', m: 'Tiga' },
            { c: '人', p: 'Rén', m: 'Orang' }, { c: '口', p: 'Kǒu', m: 'Mulut' }, { c: '日', p: 'Rì', m: 'Matahari' },
            { c: '月', p: 'Yuè', m: 'Bulan' }, { c: '山', p: 'Shān', m: 'Gunung' }, { c: '水', p: 'Shuǐ', m: 'Air' },
            { c: '火', p: 'Huǒ', m: 'Api' }, { c: '木', p: 'Mù', m: 'Kayu' }, { c: '天', p: 'Tiān', m: 'Langit' },
            { c: '文', p: 'Wén', m: 'Sastra' }, { c: '学', p: 'Xué', m: 'Belajar' }, { c: '生', p: 'Shēng', m: 'Hidup' },
            { c: '大', p: 'Dà', m: 'Besar' }, { c: '小', p: 'Xiǎo', m: 'Kecil' }, { c: '中', p: 'Zhōng', m: 'Tengah' },
            { c: '国', p: 'Guó', m: 'Negara' }, { c: '家', p: 'Jiā', m: 'Rumah' }, { c: '好', p: 'Hǎo', m: 'Baik' },
            { c: '我', p: 'Wǒ', m: 'Saya' }, { c: '你', p: 'Nǐ', m: 'Kamu' }, { c: '他', p: 'Tā', m: 'Dia' },
            { c: '是', p: 'Shì', m: 'Adalah' }, { c: '不', p: 'Bù', m: 'Tidak' }, { c: '在', p: 'Zài', m: 'Di' }
        ];

        function initDailyHanzi() {
            const grid = document.getElementById('hanziExamplesGrid');
            const targetDisplay = document.getElementById('targetHanziDisplay');
            if (!grid) return;

            // Generate 9 daily specific indices
            const dayOfYear = Math.floor((new Date() - new Date(new Date().getFullYear(), 0, 0)) / 1000 / 60 / 60 / 24);
            const dailySelection = [];
            // Use a seeded-like selection to ensure it's "random" but consistent for the day
            for (let i = 0; i < 9; i++) {
                const idx = (dayOfYear * 9 + i) % hanziDB.length;
                dailySelection.push(hanziDB[idx]);
            }

            grid.innerHTML = '';

            // Function to update main display
            function setTarget(item) {
                if (targetDisplay) {
                    targetDisplay.innerHTML = `
                        <div class="target-char animate-on-scroll">${item.c}</div>
                        <div class="target-info">${item.p} - ${item.m}</div>
                    `;
                    // Optional: ghost overlay on canvas could be added here
                    // For now, clear canvas to prep for new writing
                    ctx.clearRect(0, 0, canvas.width, canvas.height);
                }
            }

            // Render grid
            dailySelection.forEach((item, index) => {
                const chip = document.createElement('div');
                chip.className = 'hanzi-chip';
                // Set first item as active by default
                if (index === 0) {
                    chip.classList.add('active');
                    setTarget(item);
                }

                chip.innerHTML = `
                    <div class="char">${item.c}</div>
                    <div class="pinyin">${item.p}</div>
                `;

                chip.addEventListener('click', () => {
                    document.querySelectorAll('.hanzi-chip').forEach(c => c.classList.remove('active'));
                    chip.classList.add('active');
                    setTarget(item);
                });

                grid.appendChild(chip);
            });
        }
        initDailyHanzi();
    }

    // --- DYNAMIC CHAT SYSTEM (Daily Rotation + History) ---
    const chatDatabase = [
        {
            id: 'intro',
            title: 'Perkenalan Diri',
            dialogue: [
                { role: 'bot', text: 'Nǐ hǎo! Nǐ jiào shénme míngzi?', trans: 'Halo! Siapa namamu?' },
                { role: 'user', text: 'Wǒ jiào Xiǎo Míng.', trans: 'Nama saya Xiao Ming.' },
                { role: 'bot', text: 'Rènshi nǐ hěn gāoxìng!', trans: 'Senang bertemu denganmu!' }
            ]
        },
        {
            id: 'ordering',
            title: 'Memesan Makanan',
            dialogue: [
                { role: 'bot', text: 'Nǐ xiǎng chī shénme?', trans: 'Kamu mau makan apa?' },
                { role: 'user', text: 'Wǒ yào yī wǎn miàntiáo.', trans: 'Saya mau semangkuk mi.' },
                { role: 'bot', text: 'Hǎo de, qǐng shāo děng.', trans: 'Baik, mohon tunggu sebentar.' }
            ]
        },
        {
            id: 'hobbies',
            title: 'Hobi',
            dialogue: [
                { role: 'bot', text: 'Nǐ de àihào shì shénme?', trans: 'Apa hobimu?' },
                { role: 'user', text: 'Wǒ xǐhuān kàn shū.', trans: 'Saya suka membaca buku.' },
                { role: 'bot', text: 'Nà hěn bàng!', trans: 'Itu sangat bagus!' }
            ]
        }
    ];

    const chatContainer = document.querySelector('.chat-container');
    const playAudioBtn = document.getElementById('playChatAudio');
    const chatTitle = document.getElementById('chatTitle');
    const historyList = document.getElementById('chatHistoryList');

    let currentChatIndex = 0;

    function loadChat(index) {
        currentChatIndex = index;
        const chatData = chatDatabase[index];
        if (!chatContainer) return;

        // Update Title
        if (chatTitle) chatTitle.textContent = `Topik Hari Ini: ${chatData.title}`;

        // Render Bubbles
        chatContainer.innerHTML = '';
        chatData.dialogue.forEach(line => {
            const bubble = document.createElement('div');
            bubble.className = `chat-bubble ${line.role}`;
            bubble.innerHTML = `
                ${line.text} <br>
                <span style="font-size: 0.8rem; opacity: 0.7;">(${line.trans})</span>
            `;
            // Click to speak specific line
            bubble.addEventListener('click', () => speak(line.text));
            chatContainer.appendChild(bubble);
        });

        // Save to History (LocalStorage)
        let history = JSON.parse(localStorage.getItem('chatHistory')) || [];
        if (!history.includes(index)) {
            history.push(index);
            localStorage.setItem('chatHistory', JSON.stringify(history));
        }
        renderChatHistory();
    }

    function renderChatHistory() {
        if (!historyList) return;
        const history = JSON.parse(localStorage.getItem('chatHistory')) || [0];
        historyList.innerHTML = '';
        history.forEach(idx => {
            const data = chatDatabase[idx];
            const item = document.createElement('div');
            item.className = 'chat-history-item';
            if (idx === currentChatIndex) item.classList.add('active');
            item.innerHTML = `<span>${data.title}</span> <i class="fa-solid fa-play"></i>`;
            item.addEventListener('click', () => loadChat(idx));
            historyList.appendChild(item);
        });
    }

    // Initialize Chat (Daily Logic: Day of Year % DB Length)
    const dayOfYear = Math.floor((new Date() - new Date(new Date().getFullYear(), 0, 0)) / 1000 / 60 / 60 / 24);
    const todaysIndex = dayOfYear % chatDatabase.length;
    loadChat(todaysIndex);

    if (playAudioBtn) {
        playAudioBtn.addEventListener('click', () => {
            const dialogue = chatDatabase[currentChatIndex].dialogue;
            let fullText = dialogue.map(l => l.text).join('. ');
            speak(fullText);
        });
    }

    // --- CULTURE SLIDER (Stories/Images) ---
    const cultureData = [
        {
            title: 'Naga Tiongkok (Lóng)',
            desc: 'Naga adalah simbol kekuatan, keberuntungan, dan otoritas kaisar. Berbeda dengan naga barat, naga Tiongkok membawa hujan dan kemakmuran.',
            imgIcon: 'fa-dragon'
        },
        {
            title: 'Tembok Besar (Chángchéng)',
            desc: 'Simbol pertahanan dan ketekunan bangsa Tiongkok. Dibangun selama berabad-abad untuk melindungi dari serangan utara.',
            imgIcon: 'fa-tower-observation'
        },
        {
            title: 'Lampion Merah (Hóng Dēnglóng)',
            desc: 'Melambangkan rejeki dan kebahagiaan. Sering dipasang saat Tahun Baru Imlek dan festival penting.',
            imgIcon: 'fa-lightbulb'
        },
        {
            title: 'Opera Beijing (Jīngjù)',
            desc: 'Seni pertunjukan tradisional yang menggabungkan menyanyi, menari, dan akrobat dengan kostum berwarna-warni.',
            imgIcon: 'fa-masks-theater'
        }
    ];

    let currentCultureIdx = 0;
    const cultureTitle = document.getElementById('cultureTitle');
    const cultureDesc = document.getElementById('cultureDesc');
    const cultureIcon = document.getElementById('cultureIcon');

    function updateCulture(idx) {
        if (!cultureTitle) return;
        const data = cultureData[idx];
        cultureTitle.textContent = data.title;
        cultureDesc.textContent = data.desc;
        // Using FA icons as placeholder images as requested implies visual representation
        cultureIcon.className = `fa-solid ${data.imgIcon}`;
    }

    document.getElementById('prevCulture')?.addEventListener('click', () => {
        currentCultureIdx = (currentCultureIdx - 1 + cultureData.length) % cultureData.length;
        updateCulture(currentCultureIdx);
    });

    document.getElementById('nextCulture')?.addEventListener('click', () => {
        currentCultureIdx = (currentCultureIdx + 1) % cultureData.length;
        updateCulture(currentCultureIdx);
    });

    updateCulture(0);

    // --- SENTENCE BUILDER GAME (Updated Feature) ---
    const sentenceData = [
        { words: ['Wǒ', 'xǐhuān', 'chī', 'fàn'], correct: 'Wǒ xǐhuān chī fàn', trans: 'Saya suka makan nasi.' },
        { words: ['Nǐ', 'shì', 'xuésheng', 'ma?'], correct: 'Nǐ shì xuésheng ma?', trans: 'Apakah kamu murid?' },
        { words: ['Tā', 'bù', 'zài', 'jiā'], correct: 'Tā bù zài jiā', trans: 'Dia tidak ada di rumah.' }
    ];

    const wordBank = document.getElementById('wordBank');
    const sentenceSlot = document.getElementById('sentenceSlot');
    const checkSentenceBtn = document.getElementById('checkSentenceSrc');
    const feedbackMsg = document.getElementById('sentenceFeedback');

    let currentSentenceGame = null;

    function initSentenceGame() {
        if (!wordBank) return;
        // Random sentence
        const data = sentenceData[Math.floor(Math.random() * sentenceData.length)];
        currentSentenceGame = data;

        // Shuffle words
        const shuffled = [...data.words].sort(() => 0.5 - Math.random());

        wordBank.innerHTML = '';
        sentenceSlot.innerHTML = '';
        feedbackMsg.textContent = '';
        feedbackMsg.style.color = 'inherit';

        shuffled.forEach(word => {
            const el = document.createElement('div');
            el.className = 'draggable-word';
            el.textContent = word;
            el.addEventListener('click', () => moveWord(el));
            wordBank.appendChild(el);
        });
    }

    function moveWord(el) {
        if (el.parentElement === wordBank) {
            sentenceSlot.appendChild(el);
        } else {
            wordBank.appendChild(el);
        }
    }

    if (checkSentenceBtn) {
        checkSentenceBtn.addEventListener('click', () => {
            const formedSentence = Array.from(sentenceSlot.children).map(el => el.textContent).join(' ');
            if (formedSentence === currentSentenceGame.correct) {
                feedbackMsg.textContent = "Benar! " + currentSentenceGame.trans;
                feedbackMsg.style.color = '#00b894';
                setTimeout(initSentenceGame, 2000);
            } else {
                feedbackMsg.textContent = "Salah, coba lagi!";
                feedbackMsg.style.color = '#ff4757';
            }
        });
    }

    initSentenceGame();

    // --- DAILY VOCAB (Existing) ---
    const vocabDatabase = [
        { char: '学习', pinyin: 'Xuéxí', meaning: 'Belajar' },
        { char: '大学', pinyin: 'Dàxué', meaning: 'Universitas' },
        { char: '努力', pinyin: 'Nǔlì', meaning: 'Kerja Keras' },
        { char: '朋友', pinyin: 'Péngyǒu', meaning: 'Teman' },
        { char: '老师', pinyin: 'Lǎoshī', meaning: 'Guru' },
        { char: '学生', pinyin: 'Xuésheng', meaning: 'Siswa' },
        { char: '书', pinyin: 'Shū', meaning: 'Buku' },
        { char: '吃饭', pinyin: 'Chīfàn', meaning: 'Makan' },
        { char: '喝水', pinyin: 'Hēshuǐ', meaning: 'Minum' },
        { char: '早上', pinyin: 'Zǎoshang', meaning: 'Pagi' },
        { char: '晚上', pinyin: 'Wǎnshang', meaning: 'Malam' },
        { char: '爱', pinyin: 'Ài', meaning: 'Cinta' },
        { char: '工作', pinyin: 'Gōngzuò', meaning: 'Bekerja' },
        { char: '家', pinyin: 'Jiā', meaning: 'Rumah/Keluarga' },
        { char: '快乐', pinyin: 'Kuàilè', meaning: 'Bahagia' },
        { char: '希望', pinyin: 'Xīwàng', meaning: 'Harapan' }
    ];

    function initDailyVocab() {
        const today = getTodayString();
        let history = JSON.parse(localStorage.getItem('vocabHistory')) || {};
        let todaysWords = history[today];

        if (!todaysWords) {
            const shuffled = [...vocabDatabase].sort(() => 0.5 - Math.random());
            todaysWords = shuffled.slice(0, 4);
            history[today] = todaysWords;
            localStorage.setItem('vocabHistory', JSON.stringify(history));
        }

        renderVocabCards(todaysWords);
        setupVocabHistory(history);
    }

    function renderVocabCards(words) {
        const grid = document.querySelector('.vocab-grid');
        if (!grid) return;
        grid.innerHTML = '';
        words.forEach(word => {
            const card = document.createElement('div');
            card.className = 'mini-flip-card';
            card.innerHTML = `
                <div class="flip-card-inner">
                    <div class="front">
                        <div class="zh" style="font-size: 3rem; font-weight: bold; color: var(--primary);">${word.char}</div>
                        <div style="margin-top: 1rem; color: #666; font-size: 0.8rem;">Tap to see</div>
                    </div>
                    <div class="back">
                        <div style="font-size: 1.2rem; font-weight: bold;">${word.char}</div>
                        <div style="color: var(--gold); margin: 0.5rem 0;">${word.pinyin}</div>
                        <div style="font-size: 1.1rem;">${word.meaning}</div>
                        <i class="fa-solid fa-volume-high" style="margin-top:1rem; cursor:pointer;" onclick="event.stopPropagation(); window.speechSynthesis.speak(new SpeechSynthesisUtterance('${word.char}'))"></i>
                    </div>
                </div>
            `;
            card.addEventListener('click', () => card.classList.toggle('flipped'));
            grid.appendChild(card);
        });
    }

    function setupVocabHistory(history) {
        const btn = document.getElementById('viewHistoryBtn');
        const panel = document.getElementById('historyPanel');
        const content = document.getElementById('historyContent');
        if (btn && panel) {
            btn.addEventListener('click', () => {
                panel.classList.toggle('open');
                if (panel.classList.contains('open') && content) {
                    content.innerHTML = '';
                    Object.keys(history).sort().reverse().forEach(date => {
                        const row = document.createElement('div');
                        row.className = 'history-item';
                        row.innerHTML = `<span>${date}</span> <span class="zh">${history[date].map(w => w.char).join(', ')}</span>`;
                        content.appendChild(row);
                    });
                }
            });
        }
    }
    initDailyVocab();

    // --- NOTES (Existing) ---
    const saveNoteBtn = document.getElementById('saveNoteBtn');
    const noteInput = document.getElementById('noteInput');
    const notesList = document.getElementById('notesList');

    if (saveNoteBtn) {
        function loadNotes() {
            const notes = JSON.parse(localStorage.getItem('studyNotes')) || [];
            notesList.innerHTML = '';
            notes.forEach((note, idx) => {
                const el = document.createElement('div');
                el.className = 'saved-note-card';
                el.innerHTML = `<p>${note.text}</p><small>${note.date}</small><i class="fa-solid fa-trash delete-note" data-index="${idx}"></i>`;
                notesList.prepend(el);
            });
            document.querySelectorAll('.delete-note').forEach(b => {
                b.addEventListener('click', (e) => {
                    notes.splice(e.target.dataset.index, 1);
                    localStorage.setItem('studyNotes', JSON.stringify(notes));
                    loadNotes();
                });
            });
        }
        saveNoteBtn.addEventListener('click', () => {
            const text = noteInput.value.trim();
            if (!text) return;
            const notes = JSON.parse(localStorage.getItem('studyNotes')) || [];
            notes.push({ text, date: new Date().toLocaleDateString() });
            localStorage.setItem('studyNotes', JSON.stringify(notes));
            noteInput.value = '';
            loadNotes();
        });
        loadNotes();
    }

    const style = document.createElement('style');
    style.innerHTML = `.visible { opacity: 1 !important; transform: translateY(0) !important; }`;
    document.head.appendChild(style);
});
