// AcoustiLab JS - Navigation, Progress Tracker, Theme, and Quiz Logic

// State management
const state = {
    currentSection: 'home',
    theme: 'dark-mode',
    progress: {
        doppler_theory: false,
        doppler_sim: false,
        dawai_theory: false,
        dawai_sim: false,
        pipa_theory: false,
        pipa_sim: false,
        quiz_complete: false
    },
    quiz: {
        currentQuestionIdx: 0,
        score: 0,
        userAnswers: [],
        active: false
    }
};

// Quiz questions bank
const quizQuestions = [
    {
        question: "Sebuah sumber bunyi berfrekuensi 680 Hz diam di tempat. Seorang pengamat bergerak mendekati sumber bunyi tersebut dengan kecepatan 20 m/s. Jika cepat rambat bunyi di udara 340 m/s, frekuensi yang didengar oleh pengamat adalah...",
        options: [
            "640 Hz",
            "680 Hz",
            "700 Hz",
            "720 Hz",
            "760 Hz"
        ],
        answer: 3, // Index 3 is 720 Hz
        explanation: "Karena pengamat mendekati sumber diam: vp = +20 m/s dan vs = 0. Menggunakan rumus Doppler: fp = [(v + vp) / v] * fs = [(340 + 20) / 340] * 680 = [360 / 340] * 680 = 360 * 2 = 720 Hz."
    },
    {
        question: "Kereta api bergerak mendekati stasiun dengan kecepatan 30 m/s sambil membunyikan peluit berfrekuensi 620 Hz. Cepat rambat bunyi di udara adalah 340 m/s. Seorang calon penumpang berdiri diam di peron stasiun. Frekuensi peluit yang didengar penumpang tersebut adalah...",
        options: [
            "560 Hz",
            "620 Hz",
            "650 Hz",
            "680 Hz",
            "720 Hz"
        ],
        answer: 3, // Index 3 is 680 Hz
        explanation: "Sumber bunyi mendekati pendengar diam: vs = -30 m/s (negatif karena mendekat) dan vp = 0. Menggunakan rumus Doppler: fp = [v / (v - vs)] * fs = [340 / (340 - 30)] * 620 = [340 / 310] * 620 = 340 * 2 = 680 Hz."
    },
    {
        question: "Seutas tali/senar dengan massa jenis linier (μ) sebesar 0,004 kg/m ditegangkan dengan gaya 160 N. Cepat rambat gelombang transversal pada senar tersebut adalah...",
        options: [
            "100 m/s",
            "150 m/s",
            "200 m/s",
            "250 m/s",
            "400 m/s"
        ],
        answer: 2, // Index 2 is 200 m/s
        explanation: "Cepat rambat gelombang pada dawai dihitung dengan Hukum Melde: v = akar(F / μ) = akar(160 / 0,004) = akar(40.000) = 200 m/s."
    },
    {
        question: "Dawai gitar dengan panjang 1 meter memiliki cepat rambat gelombang transversal sebesar 400 m/s. Frekuensi nada atas pertama (f₁) yang dihasilkan dawai tersebut adalah...",
        options: [
            "200 Hz",
            "300 Hz",
            "400 Hz",
            "600 Hz",
            "800 Hz"
        ],
        answer: 2, // Index 2 is 400 Hz
        explanation: "Pada dawai, nada atas pertama (harmonik ke-2) terjadi saat n = 1. Rumusnya: f_n = [(n + 1) * v] / (2L). Untuk f1 = [(1 + 1) * 400] / (2 * 1) = [2 * 400] / 2 = 400 Hz. (Nada dasarnya f0 = 200 Hz)."
    },
    {
        question: "Sebuah pipa organa terbuka memiliki panjang 40 cm (0,4 m). Jika cepat rambat bunyi di udara saat itu adalah 340 m/s, maka frekuensi nada dasar (f₀) pipa tersebut adalah...",
        options: [
            "170 Hz",
            "340 Hz",
            "425 Hz",
            "850 Hz",
            "1020 Hz"
        ],
        answer: 2, // Index 2 is 425 Hz
        explanation: "Pipa organa terbuka memiliki nada dasar (n = 0) dengan rumus: f0 = v / (2L). Masukkan nilai: f0 = 340 / (2 * 0,4) = 340 / 0,8 = 425 Hz."
    },
    {
        question: "Pada pipa organa terbuka yang beresonansi menghasilkan nada atas pertama, jumlah perut (antinode) dan simpul (node) simpangan molekul udara berturut-turut adalah...",
        options: [
            "2 perut dan 1 simpul",
            "3 perut dan 2 simpul",
            "4 perut dan 3 simpul",
            "1 perut dan 2 simpul",
            "2 perut dan 3 simpul"
        ],
        answer: 1, // Index 1
        explanation: "Nada atas pertama pipa organa terbuka (n = 1) memiliki bentuk gelombang dengan perut (antinode) di kedua ujungnya yang terbuka dan satu perut lagi di tengahnya (total 3 perut), serta dipisahkan oleh 2 simpul (node) di antaranya."
    },
    {
        question: "Ketika sebuah mobil ambulans yang sedang membunyikan sirene bergerak menjauhi seorang pendengar yang sedang berdiri diam di pinggir jalan, maka pendengar akan mengamati bahwa...",
        options: [
            "Frekuensi bunyi sirene terdengar bertambah tinggi",
            "Panjang gelombang bunyi sirene mengecil",
            "Frekuensi bunyi sirene terdengar lebih rendah",
            "Cepat rambat bunyi sirene di udara meningkat",
            "Bunyi sirene terdengar dengan nada konstan"
        ],
        answer: 2, // Index 2
        explanation: "Saat sumber bunyi bergerak menjauh, gelombang bunyi akan meregang (panjang gelombang membesar), sehingga frekuensi gelombang bunyi yang sampai ke telinga pendengar mengecil (suara terdengar lebih rendah/ngebass)."
    },
    {
        question: "Perbandingan frekuensi nada dasar (f₀), nada atas ke-1 (f₁), dan nada atas ke-2 (f₂) pada dawai atau pipa organa terbuka adalah...",
        options: [
            "1 : 3 : 5",
            "1 : 2 : 3",
            "1 : 4 : 9",
            "2 : 3 : 4",
            "3 : 2 : 1"
        ],
        answer: 1, // Index 1
        explanation: "Baik dawai maupun pipa organa terbuka memiliki perbandingan frekuensi harmonik bilangan bulat berurutan: f0 : f1 : f2 : ... = 1 : 2 : 3 : ... dst."
    },
    {
        question: "Pipa organa terbuka dengan panjang L₁ menghasilkan frekuensi nada dasar yang sama dengan seutas dawai dengan panjang L₂. Jika cepat rambat bunyi di udara sama dengan cepat rambat gelombang transversal pada dawai, hubungan panjang keduanya adalah...",
        options: [
            "L₁ = L₂",
            "L₁ = 2L₂",
            "L₁ = 0.5 L₂",
            "L₁ = 4L₂",
            "Hubungan panjang tidak dapat ditentukan"
        ],
        answer: 0, // Index 0
        explanation: "Frekuensi nada dasar pipa organa terbuka f_pipa = v / (2L1) dan dawai f_dawai = v / (2L2). Karena v sama dan f sama, maka penyebut harus sama, sehingga L1 = L2."
    },
    {
        question: "Cepat rambat bunyi di udara dipengaruhi oleh suhu mediumnya. Di antara kondisi berikut, manakah yang menghasilkan cepat rambat bunyi paling besar?",
        options: [
            "Udara dingin di puncak gunung bersuhu 10°C",
            "Udara bersuhu hangat di pantai bersuhu 32°C",
            "Ruang hampa udara di luar angkasa",
            "Udara pada malam hari yang dingin bersuhu 18°C",
            "Cepat rambat bunyi selalu konstan dan tidak terpengaruh oleh suhu"
        ],
        answer: 1, // Index 1
        explanation: "Cepat rambat bunyi berbanding lurus dengan akar suhu mutlak mediumnya (T). Semakin tinggi suhu udara, semakin cepat partikel udara bergerak memindahkan energi getaran, sehingga cepat rambat bunyinya semakin besar. Di ruang hampa, bunyi tidak dapat merambat sama sekali."
    }
];

// Initialize application on load
document.addEventListener("DOMContentLoaded", () => {
    initNavigation();
    initTheme();
    loadProgress();
    setupProgressActionListeners();
    
    // Initial setup for simulation parameters (connecting html nodes to simulation scripts)
    initSimListeners();
});

// 1. SPA Navigation Logic
function initNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    const mobileToggle = document.getElementById('mobile-toggle');
    const sidebar = document.getElementById('sidebar');

    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const targetSection = item.getAttribute('data-section');
            navigateToSection(targetSection);
            
            // Close mobile menu if open
            sidebar.classList.remove('open');
        });
    });

    // Mobile Hamburger Toggle Click
    mobileToggle.addEventListener('click', () => {
        sidebar.classList.toggle('open');
    });

    // Handle initial hash routing
    const currentHash = window.location.hash.substring(1);
    if (currentHash && document.getElementById(currentHash)) {
        navigateToSection(currentHash);
    }
}

function navigateToSection(sectionId) {
    const targetSection = document.getElementById(sectionId);
    if (!targetSection) return;

    // Toggle active classes in sidebar
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        if (item.getAttribute('data-section') === sectionId) {
            item.classList.add('active');
        } else {
            item.classList.remove('active');
        }
    });

    // Toggle active sections with fade animation
    const sections = document.querySelectorAll('.spa-section');
    sections.forEach(section => {
        if (section.id === sectionId) {
            section.classList.add('active');
        } else {
            section.classList.remove('active');
        }
    });

    // Update Header title
    const pageTitle = document.getElementById('page-title');
    const titles = {
        'home': 'Beranda',
        'doppler': 'Efek Doppler',
        'dawai': 'Gelombang Dawai',
        'pipa': 'Pipa Organa Terbuka',
        'quiz': 'Latihan Soal',
        'about': 'Tentang Aplikasi'
    };
    pageTitle.textContent = titles[sectionId] || 'AcoustiLab';

    // Update history states
    window.location.hash = sectionId;
    state.currentSection = sectionId;
    
    // Manage simulation execution loops (save resource usage)
    handleSimulationLifecycles(sectionId);
    
    // Scroll content area back to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// 2. Light / Dark Mode Toggle Logic
function initTheme() {
    const themeBtn = document.getElementById('theme-toggle');
    const savedTheme = localStorage.getItem('acoustilab_theme');
    
    if (savedTheme) {
        state.theme = savedTheme;
    } else {
        // Default to dark mode for premium look, check system preferences if needed
        state.theme = 'dark-mode';
    }

    applyTheme();

    themeBtn.addEventListener('click', () => {
        state.theme = state.theme === 'dark-mode' ? 'light-mode' : 'dark-mode';
        applyTheme();
        localStorage.setItem('acoustilab_theme', state.theme);
        
        // Redraw canvas elements if they are active, because gridlines/text color should adapt to theme
        redrawActiveSimulations();
    });
}

function applyTheme() {
    document.body.className = state.theme;
}

// 3. Example Solutions Toggle
function toggleSolution(button) {
    const solution = button.nextElementSibling;
    solution.classList.toggle('hidden');
    
    if (solution.classList.contains('hidden')) {
        button.textContent = "Tampilkan Pembahasan";
    } else {
        button.textContent = "Sembunyikan Pembahasan";
    }
}

// 4. Learning Progress Tracker Logic
function loadProgress() {
    const savedProgress = localStorage.getItem('acoustilab_progress');
    if (savedProgress) {
        try {
            state.progress = JSON.parse(savedProgress);
        } catch(e) {
            console.error("Error loading progress: ", e);
        }
    }
    updateProgressUI();
}

function saveProgress() {
    localStorage.setItem('acoustilab_progress', JSON.stringify(state.progress));
    updateProgressUI();
}

function updateProgressUI() {
    // Calculate progress percentage
    // Total items: 7 (3 theories, 3 sims, 1 quiz)
    const weights = {
        doppler_theory: 15,
        doppler_sim: 15,
        dawai_theory: 15,
        dawai_sim: 15,
        pipa_theory: 15,
        pipa_sim: 15,
        quiz_complete: 10
    };

    let totalPercent = 0;
    for (let key in state.progress) {
        if (state.progress[key]) {
            totalPercent += weights[key] || 0;
        }
    }

    // Update Header elements
    const progressPercentLabel = document.getElementById('progress-percent');
    const progressBarFill = document.getElementById('progress-bar-fill');
    
    progressPercentLabel.textContent = `${totalPercent}%`;
    progressBarFill.style.width = `${totalPercent}%`;

    // Visual updates for action buttons across pages
    document.querySelectorAll('[data-read-topic]').forEach(btn => {
        const topic = btn.getAttribute('data-read-topic');
        if (state.progress[topic]) {
            btn.classList.add('completed');
            btn.innerHTML = `<span class="icon">✓</span> Materi Telah Selesai Dibaca`;
        }
    });

    document.querySelectorAll('[data-tried-topic]').forEach(btn => {
        const topic = btn.getAttribute('data-tried-topic');
        if (state.progress[topic]) {
            btn.classList.add('completed');
            btn.innerHTML = `<span class="icon">✓</span> Simulasi Telah Dicoba`;
        }
    });
}

function setupProgressActionListeners() {
    // Theory read buttons
    document.querySelectorAll('[data-read-topic]').forEach(btn => {
        btn.addEventListener('click', () => {
            const topic = btn.getAttribute('data-read-topic');
            if (!state.progress[topic]) {
                state.progress[topic] = true;
                saveProgress();
            }
        });
    });

    // Simulator tried buttons
    document.querySelectorAll('[data-tried-topic]').forEach(btn => {
        btn.addEventListener('click', () => {
            const topic = btn.getAttribute('data-tried-topic');
            if (!state.progress[topic]) {
                state.progress[topic] = true;
                saveProgress();
            }
        });
    });
}

// 5. Quiz Engine Logic
function startQuiz() {
    state.quiz.currentQuestionIdx = 0;
    state.quiz.score = 0;
    state.quiz.userAnswers = [];
    state.quiz.active = true;

    // Toggle screen layouts
    document.getElementById('quiz-start-screen').classList.add('hidden');
    document.getElementById('quiz-result-screen').classList.add('hidden');
    document.getElementById('quiz-play-screen').classList.remove('hidden');

    showQuizQuestion();
}

function showQuizQuestion() {
    const currIdx = state.quiz.currentQuestionIdx;
    const qData = quizQuestions[currIdx];

    // Header info
    document.getElementById('current-question-num').textContent = currIdx + 1;
    document.getElementById('total-questions-num').textContent = quizQuestions.length;
    document.getElementById('quiz-score-badge').textContent = `Skor: ${state.quiz.score}`;

    // Question body
    const qText = document.getElementById('question-text');
    // Format text formulas with basic tags if needed
    qText.innerHTML = qData.question;

    // Hide feedback box from previous question
    const feedbackBox = document.getElementById('quiz-feedback-box');
    feedbackBox.classList.add('hidden');
    feedbackBox.className = "card feedback-card hidden"; // reset class

    // Render options
    const container = document.getElementById('options-container');
    container.innerHTML = '';

    const alphaMap = ['A', 'B', 'C', 'D', 'E'];
    qData.options.forEach((optText, idx) => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.innerHTML = `
            <span class="option-indicator">${alphaMap[idx]}</span>
            <span class="option-label-text">${optText}</span>
        `;
        btn.addEventListener('click', () => handleOptionClick(idx, btn));
        container.appendChild(btn);
    });
}

function handleOptionClick(selectedIdx, clickedBtn) {
    const currIdx = state.quiz.currentQuestionIdx;
    const qData = quizQuestions[currIdx];
    
    // Disable all options once answered
    const optionButtons = document.querySelectorAll('.option-btn');
    optionButtons.forEach(btn => {
        btn.disabled = true;
    });

    const isCorrect = selectedIdx === qData.answer;
    
    // Update question state
    state.quiz.userAnswers.push(selectedIdx);

    // Apply colors to buttons
    if (isCorrect) {
        clickedBtn.classList.add('correct');
        state.quiz.score += 10;
        document.getElementById('quiz-score-badge').textContent = `Skor: ${state.quiz.score}`;
        showFeedback(true, qData.explanation);
    } else {
        clickedBtn.classList.add('wrong');
        // Highlight the correct one
        optionButtons[qData.answer].classList.add('correct');
        showFeedback(false, qData.explanation);
    }
}

function showFeedback(isCorrect, explanation) {
    const box = document.getElementById('quiz-feedback-box');
    const icon = document.getElementById('feedback-icon');
    const title = document.getElementById('feedback-title');
    const desc = document.getElementById('feedback-explanation');

    if (isCorrect) {
        box.className = "card feedback-card correct-feedback";
        icon.textContent = "✓";
        title.textContent = "Jawaban Benar!";
    } else {
        box.className = "card feedback-card wrong-feedback";
        icon.textContent = "✗";
        title.textContent = "Jawaban Kurang Tepat!";
    }

    desc.innerHTML = explanation;
    box.classList.remove('hidden');

    // Smooth scroll down to feedback box on small screens
    setTimeout(() => {
        box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 100);
}

function nextQuestion() {
    state.quiz.currentQuestionIdx++;
    
    if (state.quiz.currentQuestionIdx < quizQuestions.length) {
        showQuizQuestion();
    } else {
        showQuizResult();
    }
}

function showQuizResult() {
    // Hide play panel, show result panel
    document.getElementById('quiz-play-screen').classList.add('hidden');
    
    const resultScreen = document.getElementById('quiz-result-screen');
    resultScreen.classList.remove('hidden');

    const finalScore = state.quiz.score;
    document.getElementById('quiz-final-score').textContent = finalScore;

    const message = document.getElementById('result-message');
    const desc = document.getElementById('result-desc');

    const correctAnswers = finalScore / 10;
    desc.textContent = `Kamu menjawab dengan benar ${correctAnswers} dari ${quizQuestions.length} soal.`;

    if (finalScore >= 80) {
        message.textContent = "Luar Biasa! Pemahamanmu Sangat Kuat! 🏆";
    } else if (finalScore >= 60) {
        message.textContent = "Bagus! Kamu Sudah Memahami Sebagian Besar Materi! 👍";
    } else {
        message.textContent = "Jangan Patah Semangat! Mari Belajar Lagi. 💪";
    }

    // Mark quiz progress as complete!
    state.progress.quiz_complete = true;
    saveProgress();
}

function restartQuiz() {
    startQuiz();
}

// 6. Connecting HTML input events to canvas animations in simulations.js
function initSimListeners() {
    // Doppler inputs
    const rangeFs = document.getElementById('doppler-input-fs');
    const rangeV = document.getElementById('doppler-input-v');
    const rangeVs = document.getElementById('doppler-input-vs');
    const rangeVp = document.getElementById('doppler-input-vp');

    rangeFs.addEventListener('input', (e) => {
        const val = parseInt(e.target.value);
        document.getElementById('lbl-doppler-fs').textContent = `${val} Hz`;
        updateDopplerParam('fs', val);
    });

    rangeV.addEventListener('input', (e) => {
        const val = parseInt(e.target.value);
        document.getElementById('lbl-doppler-v').textContent = `${val} m/s`;
        updateDopplerParam('v', val);
    });

    rangeVs.addEventListener('input', (e) => {
        const val = parseInt(e.target.value);
        document.getElementById('lbl-doppler-vs').textContent = `${val} m/s`;
        updateDopplerParam('vs', val);
    });

    rangeVp.addEventListener('input', (e) => {
        const val = parseInt(e.target.value);
        document.getElementById('lbl-doppler-vp').textContent = `${val} m/s`;
        updateDopplerParam('vp', val);
    });

    // Dawai inputs
    const stringL = document.getElementById('dawai-input-L');
    const stringF = document.getElementById('dawai-input-F');
    const stringMu = document.getElementById('dawai-input-mu');

    stringL.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        document.getElementById('lbl-dawai-L').textContent = `${val.toFixed(1)} m`;
        updateDawaiParam('L', val);
    });

    stringF.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        document.getElementById('lbl-dawai-F').textContent = `${val} N`;
        updateDawaiParam('F', val);
    });

    stringMu.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        document.getElementById('lbl-dawai-mu').textContent = `${val.toFixed(4)} kg/m`;
        updateDawaiParam('mu', val);
    });

    // Organ pipe inputs
    const pipeL = document.getElementById('pipa-input-L');
    const pipeV = document.getElementById('pipa-input-v');

    pipeL.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        document.getElementById('lbl-pipa-L').textContent = `${val.toFixed(1)} m`;
        updatePipeParam('L', val);
    });

    pipeV.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        document.getElementById('lbl-pipa-v').textContent = `${val} m/s`;
        updatePipeParam('v', val);
    });
}

// Coordinate window resizing to keep canvases dimensions correct
window.addEventListener('resize', () => {
    // Redraw and trigger canvas resizing logic if needed
    redrawActiveSimulations();
});
