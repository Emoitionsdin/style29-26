// script.js – Firebase (твои ключи)

let currentQuestionIndex = 0;
let userAnswers = [];
let quizQuestions = [];
let allStyles = [];

// ТВОЙ КОНФИГ FIREBASE (скопирован из твоего сообщения)
const firebaseConfig = {
    apiKey: "AIzaSyB1rZDMWQFHimmuPyVE-6xPZvfRW2IMimI",
    authDomain: "style29-26.firebaseapp.com",
    databaseURL: "https://style29-26-default-rtdb.firebaseio.com",
    projectId: "style29-26",
    storageBucket: "style29-26.firebasestorage.app",
    messagingSenderId: "887397973989",
    appId: "1:887397973989:web:d5efe2be4541fd7e79390c",
    measurementId: "G-RRDZ0MWT35"
};

// Инициализация
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

document.addEventListener('DOMContentLoaded', async () => {
    await loadDataFromFirebase();
    renderPreviewStyles();
    setupQuizButton();
    initScrollReveal();
    initRippleButtons();
});

async function loadDataFromFirebase() {
    try {
        const stylesSnap = await db.collection('styles').get();
        if (stylesSnap.empty) {
            await seedDemoStyles();
            const newSnap = await db.collection('styles').get();
            allStyles = newSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        } else {
            allStyles = stylesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        }

        const questionsSnap = await db.collection('questions').orderBy('order').get();
        if (questionsSnap.empty) {
            await seedDemoQuestions();
            const newSnap = await db.collection('questions').orderBy('order').get();
            quizQuestions = newSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        } else {
            quizQuestions = questionsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        }
    } catch (error) {
        console.error("Ошибка загрузки:", error);
        alert("Ошибка подключения к Firebase. Проверь консоль.");
    }
}

async function seedDemoStyles() {
    const demo = [
        { name: 'Минимализм', style: 'casual', color: 'neutral', fit: 'regular', occasion: 'daily', material: 'cotton', description: 'Чистота форм, нейтральные тона, функциональность.', image: '' },
        { name: 'Гранж', style: 'casual', color: 'dark', fit: 'loose', occasion: 'party', material: 'synthetic', description: 'Бунтарский дух, потёртости, слои.', image: '' },
        { name: 'Преппи', style: 'formal', color: 'light', fit: 'slim', occasion: 'work', material: 'wool', description: 'Классика с университетским шармом.', image: '' },
        { name: 'Спорт-шик', style: 'sporty', color: 'bright', fit: 'regular', occasion: 'daily', material: 'synthetic', description: 'Комфорт и динамика.', image: '' },
        { name: 'Богема', style: 'creative', color: 'bright', fit: 'loose', occasion: 'party', material: 'cotton', description: 'Свобода, этнические мотивы, лёгкость.', image: '' },
        { name: 'Авангард', style: 'creative', color: 'dark', fit: 'oversized', occasion: 'party', material: 'synthetic', description: 'Нестандартные решения, асимметрия.', image: '' },
        { name: 'Кэжуал', style: 'casual', color: 'neutral', fit: 'regular', occasion: 'daily', material: 'cotton', description: 'Повседневный комфорт. Джинсы, футболки.', image: '' },
        { name: 'Деловой', style: 'formal', color: 'dark', fit: 'slim', occasion: 'work', material: 'wool', description: 'Строгие костюмы, безупречный крой.', image: '' },
        { name: 'Романтичный', style: 'creative', color: 'light', fit: 'regular', occasion: 'date', material: 'cotton', description: 'Нежные ткани, пастельные тона.', image: '' },
        { name: 'Уличный', style: 'casual', color: 'bright', fit: 'loose', occasion: 'party', material: 'synthetic', description: 'Хип-хоп эстетика, объёмные силуэты.', image: '' }
    ];
    const batch = db.batch();
    demo.forEach(style => {
        const ref = db.collection('styles').doc();
        batch.set(ref, style);
    });
    await batch.commit();
}

async function seedDemoQuestions() {
    const demo = [
        { question: 'Какой стиль одежды тебе ближе?', order: 1, options: [
            { id: 'casual', text: 'Повседневный', value: 'casual' },
            { id: 'formal', text: 'Деловой', value: 'formal' },
            { id: 'sporty', text: 'Спортивный', value: 'sporty' },
            { id: 'creative', text: 'Творческий', value: 'creative' }
        ]},
        { question: 'Какая цветовая гамма тебе нравится?', order: 2, options: [
            { id: 'dark', text: 'Тёмная', value: 'dark' },
            { id: 'light', text: 'Светлая', value: 'light' },
            { id: 'bright', text: 'Яркая', value: 'bright' },
            { id: 'neutral', text: 'Нейтральная', value: 'neutral' }
        ]},
        { question: 'Какой крой ты предпочитаешь?', order: 3, options: [
            { id: 'slim', text: 'Облегающий', value: 'slim' },
            { id: 'regular', text: 'Стандартный', value: 'regular' },
            { id: 'loose', text: 'Свободный', value: 'loose' },
            { id: 'oversized', text: 'Оверсайз', value: 'oversized' }
        ]},
        { question: 'Для какого случая чаще всего ищешь образ?', order: 4, options: [
            { id: 'work', text: 'На работу', value: 'work' },
            { id: 'date', text: 'На свидание', value: 'date' },
            { id: 'party', text: 'На вечеринку', value: 'party' },
            { id: 'daily', text: 'Повседневный', value: 'daily' }
        ]},
        { question: 'Какой материал тебе комфортнее?', order: 5, options: [
            { id: 'cotton', text: 'Хлопок', value: 'cotton' },
            { id: 'wool', text: 'Шерсть', value: 'wool' },
            { id: 'synthetic', text: 'Синтетика', value: 'synthetic' },
            { id: 'leather', text: 'Кожа', value: 'leather' }
        ]}
    ];
    const batch = db.batch();
    demo.forEach(q => {
        const ref = db.collection('questions').doc();
        batch.set(ref, q);
    });
    await batch.commit();
}

function renderPreviewStyles() {
    const container = document.getElementById('previewStylesContainer');
    if (!container) return;
    let stylesToShow = allStyles.slice(0, 4);
    if (!stylesToShow.length) {
        container.innerHTML = '<div class="scroll-reveal" style="text-align:center;">✨ Загрузка стилей...</div>';
        return;
    }
    container.innerHTML = stylesToShow.map(style => {
        let imgSrc = style.image?.trim() || '';
        if (!imgSrc || (!imgSrc.startsWith('http') && !imgSrc.startsWith('data'))) {
            const colors = { dark: '2a1f3d', light: 'e6dcf0', bright: 'b794d4', neutral: '9a8bbf' };
            const bg = colors[style.color] || '6a5a8a';
            imgSrc = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300'%3E%3Crect width='400' height='300' fill='%23${bg}'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' dy='.3em' fill='white' font-size='18'%3E${encodeURIComponent(style.name)}%3C/text%3E%3C/svg%3E`;
        }
        return `
            <div class="style-card-preview scroll-reveal" onclick="openImageModal('${imgSrc.replace(/'/g, "\\'")}')">
                <img src="${imgSrc}" alt="${style.name}">
                <div class="preview-content">
                    <h3>${escapeHtml(style.name)}</h3>
                    <p>${escapeHtml(style.description || 'Направление')}</p>
                </div>
            </div>
        `;
    }).join('');
    initScrollReveal();
}

function setupQuizButton() {
    document.getElementById('startQuizBtn')?.addEventListener('click', () => startQuiz());
}

function startQuiz() {
    if (!quizQuestions.length) {
        alert("Нет вопросов. Проверьте подключение к БД.");
        return;
    }
    currentQuestionIndex = 0;
    userAnswers = [];
    document.getElementById('quizContainer').innerHTML = '';
    document.getElementById('resultsContainer').innerHTML = '';
    showQuestion();
    document.getElementById('quiz-section').scrollIntoView({ behavior: 'smooth' });
}

function showQuestion() {
    const container = document.getElementById('quizContainer');
    if (!container) return;
    if (currentQuestionIndex >= quizQuestions.length) {
        showResults();
        return;
    }
    const q = quizQuestions[currentQuestionIndex];
    const progressPercent = (currentQuestionIndex / quizQuestions.length) * 100;
    const optionsHtml = q.options.map(opt => `
        <button class="option-button" data-value="${opt.value}">
            ${escapeHtml(opt.text)}
        </button>
    `).join('');
    container.innerHTML = `
        <div class="question-container">
            <div class="progress-bar"><div class="progress-fill" style="width: ${progressPercent}%;"></div></div>
            <h3>Вопрос ${currentQuestionIndex+1} из ${quizQuestions.length}</h3>
            <p style="font-size:1.2rem; margin-bottom:25px;">${escapeHtml(q.question)}</p>
            <div id="optionsList">${optionsHtml}</div>
        </div>
    `;
    document.querySelectorAll('.option-button').forEach(btn => {
        btn.addEventListener('click', () => {
            userAnswers.push({ questionId: q.id, answerValue: btn.dataset.value });
            currentQuestionIndex++;
            showQuestion();
        });
    });
    initRippleButtons();
}

function showResults() {
    const container = document.getElementById('quizContainer');
    const resultsDiv = document.getElementById('resultsContainer');
    if (!allStyles.length) {
        resultsDiv.innerHTML = `<div id="results"><p>Нет стилей в базе.</p></div>`;
        if (container) container.innerHTML = '';
        return;
    }
    const scores = allStyles.map(style => {
        let matchCount = 0;
        for (let ans of userAnswers) {
            if (style.style === ans.answerValue) matchCount++;
            if (style.color === ans.answerValue) matchCount++;
            if (style.fit === ans.answerValue) matchCount++;
            if (style.occasion === ans.answerValue) matchCount++;
            if (style.material === ans.answerValue) matchCount++;
        }
        return { style, score: matchCount };
    });
    scores.sort((a,b) => b.score - a.score);
    const best = scores[0];
    if (!best || best.score === 0) {
        resultsDiv.innerHTML = `<div id="results"><p>Не удалось подобрать. Попробуйте другие ответы.</p></div>`;
        if (container) container.innerHTML = '';
        return;
    }
    const style = best.style;
    let imgSrc = style.image?.trim() || '';
    if (!imgSrc || (!imgSrc.startsWith('http') && !imgSrc.startsWith('data'))) {
        const colors = { dark: '2a1f3d', light: 'e6dcf0', bright: 'b794d4', neutral: '9a8bbf' };
        const bg = colors[style.color] || '6a5a8a';
        imgSrc = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300'%3E%3Crect width='400' height='300' fill='%23${bg}'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' dy='.3em' fill='white' font-size='18'%3E${encodeURIComponent(style.name)}%3C/text%3E%3C/svg%3E`;
    }
    const matched = [];
    for (let ans of userAnswers) {
        const val = ans.answerValue;
        if (style.style === val) matched.push(`Тип: ${getStyleTypeText(style.style)}`);
        else if (style.color === val) matched.push(`Цвет: ${getColorText(style.color)}`);
        else if (style.fit === val) matched.push(`Крой: ${getFitText(style.fit)}`);
        else if (style.occasion === val) matched.push(`Случай: ${getOccasionText(style.occasion)}`);
        else if (style.material === val) matched.push(`Материал: ${getMaterialText(style.material)}`);
    }
    const uniqueMatches = [...new Set(matched)];
    resultsDiv.innerHTML = `
        <div id="results">
            <h2>Ваш идеальный стиль — ${escapeHtml(style.name)}</h2>
            <div class="result-card">
                <img src="${imgSrc}" alt="${style.name}">
                <div>
                    <p>${escapeHtml(style.description || 'Нет описания')}</p>
                    ${uniqueMatches.length ? `<div class="result-badges">${uniqueMatches.map(m => `<span class="result-badge">${m}</span>`).join('')}</div>` : ''}
                    <button id="retakeQuiz" class="primary-btn" style="margin-top:20px;">Пройти заново</button>
                </div>
            </div>
        </div>
    `;
    if (container) container.innerHTML = '';
    document.getElementById('retakeQuiz')?.addEventListener('click', () => {
        document.getElementById('resultsContainer').innerHTML = '';
        startQuiz();
    });
}

function getStyleTypeText(t) { const m={casual:'Повседневный',formal:'Деловой',sporty:'Спортивный',creative:'Творческий'}; return m[t]||t; }
function getColorText(c) { const m={dark:'Тёмная',light:'Светлая',bright:'Яркая',neutral:'Нейтральная'}; return m[c]||c; }
function getFitText(f) { const m={slim:'Облегающий',regular:'Стандартный',loose:'Свободный',oversized:'Оверсайз'}; return m[f]||f; }
function getOccasionText(o) { const m={work:'Работа',date:'Свидание',party:'Вечеринка',daily:'Повседневный'}; return m[o]||o; }
function getMaterialText(m) { const ma={cotton:'Хлопок',wool:'Шерсть',synthetic:'Синтетика',leather:'Кожа'}; return ma[m]||m; }
function escapeHtml(str) { if(!str) return ''; return str.replace(/[&<>]/g, m => ({ '&':'&amp;','<':'&lt;','>':'&gt;' }[m])); }

function initScrollReveal() {
    const reveals = document.querySelectorAll('.scroll-reveal');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); } });
    }, { threshold: 0.15 });
    reveals.forEach(el => observer.observe(el));
}
function initRippleButtons() {
    const buttons = document.querySelectorAll('button, .cta-button, .primary-btn, .option-button');
    buttons.forEach(btn => {
        if (btn.classList.contains('ripple-init')) return;
        btn.classList.add('ripple-init');
        btn.addEventListener('click', function(e) {
            const x = e.clientX - e.target.getBoundingClientRect().left;
            const y = e.clientY - e.target.getBoundingClientRect().top;
            const ripple = document.createElement('span');
            ripple.style.cssText = `position:absolute; left:${x}px; top:${y}px; width:0; height:0; border-radius:50%; background:rgba(255,255,255,0.3); transform:translate(-50%,-50%); pointer-events:none; transition:all 0.4s ease;`;
            this.style.position = 'relative';
            this.style.overflow = 'hidden';
            this.appendChild(ripple);
            setTimeout(() => { ripple.style.width = '300px'; ripple.style.height = '300px'; ripple.style.opacity = '0'; }, 10);
            setTimeout(() => ripple.remove(), 500);
        });
    });
}
window.openImageModal = function(src) {
    let modal = document.getElementById('imageModal');
    if (!modal) {
        const div = document.createElement('div');
        div.id = 'imageModal';
        div.className = 'modal-image';
        div.innerHTML = `<span class="close-modal">&times;</span><img id="modalImg" src="">`;
        document.body.appendChild(div);
        div.addEventListener('click', (e) => { if (e.target === div) div.style.display = 'none'; });
        document.querySelector('.close-modal')?.addEventListener('click', () => div.style.display = 'none');
        modal = div;
    }
    document.getElementById('modalImg').src = src;
    modal.style.display = 'flex';
};