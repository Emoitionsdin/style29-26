// admin.js – работа с Firebase Firestore (твои ключи)

let db;
let styleImages = [];
let editModeId = null;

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

firebase.initializeApp(firebaseConfig);
db = firebase.firestore();

// Загрузка стилей
async function loadStyles() {
    try {
        const snap = await db.collection('styles').get();
        if (snap.empty) {
            await seedDemoStyles();
            const newSnap = await db.collection('styles').get();
            styleImages = newSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        } else {
            styleImages = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        }
        renderStylesList();
    } catch (e) { console.error(e); }
}

async function seedDemoStyles() {
    const demo = [
        { name: 'Минимализм', style: 'casual', color: 'neutral', fit: 'regular', occasion: 'daily', material: 'cotton', description: 'Чистота форм, нейтральные тона.', image: '' },
        { name: 'Гранж', style: 'casual', color: 'dark', fit: 'loose', occasion: 'party', material: 'synthetic', description: 'Бунтарский дух.', image: '' },
        { name: 'Преппи', style: 'formal', color: 'light', fit: 'slim', occasion: 'work', material: 'wool', description: 'Классика с шармом.', image: '' },
        { name: 'Спорт-шик', style: 'sporty', color: 'bright', fit: 'regular', occasion: 'daily', material: 'synthetic', description: 'Комфорт и динамика.', image: '' },
        { name: 'Богема', style: 'creative', color: 'bright', fit: 'loose', occasion: 'party', material: 'cotton', description: 'Свобода, этника.', image: '' },
        { name: 'Авангард', style: 'creative', color: 'dark', fit: 'oversized', occasion: 'party', material: 'synthetic', description: 'Нестандартные формы.', image: '' },
        { name: 'Кэжуал', style: 'casual', color: 'neutral', fit: 'regular', occasion: 'daily', material: 'cotton', description: 'Повседневный комфорт.', image: '' },
        { name: 'Деловой', style: 'formal', color: 'dark', fit: 'slim', occasion: 'work', material: 'wool', description: 'Строгие костюмы.', image: '' },
        { name: 'Романтичный', style: 'creative', color: 'light', fit: 'regular', occasion: 'date', material: 'cotton', description: 'Нежные ткани.', image: '' },
        { name: 'Уличный', style: 'casual', color: 'bright', fit: 'loose', occasion: 'party', material: 'synthetic', description: 'Хип-хоп эстетика.', image: '' }
    ];
    const batch = db.batch();
    demo.forEach(style => { const ref = db.collection('styles').doc(); batch.set(ref, style); });
    await batch.commit();
}

function renderStylesList() {
    const container = document.getElementById('stylesList');
    if (!container) return;
    if (!styleImages.length) { container.innerHTML = '<div class="empty-state">✨ Нет стилей</div>'; return; }
    container.innerHTML = '';
    styleImages.forEach(style => {
        let imgSrc = style.image?.trim() || '';
        if (!imgSrc || (!imgSrc.startsWith('http') && !imgSrc.startsWith('data'))) {
            const colors = { dark: '2a1f3d', light: 'e6dcf0', bright: 'b794d4', neutral: '9a8bbf' };
            const bg = colors[style.color] || '6a5a8a';
            imgSrc = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300'%3E%3Crect width='400' height='300' fill='%23${bg}'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' dy='.3em' fill='white' font-size='18'%3E${encodeURIComponent(style.name)}%3C/text%3E%3C/svg%3E`;
        }
        const card = document.createElement('div');
        card.className = 'style-card-preview';
        card.innerHTML = `
            <img src="${imgSrc}" style="width:100%; height:200px; object-fit:cover; border-radius:20px 20px 0 0;" onclick="openImageModal('${imgSrc.replace(/'/g, "\\'")}')">
            <div class="preview-content">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                    <h3>${escapeHtml(style.name)}</h3>
                    <div><button class="edit-btn" data-id="${style.id}" style="background:var(--accent); padding:4px 12px; border-radius:30px;">✎</button>
                    <button class="delete-btn" data-id="${style.id}" style="background:#b84c4c; padding:4px 12px; border-radius:30px;">🗑</button></div>
                </div>
                <p>${escapeHtml(style.description || '')}</p>
                <div class="card-meta">
                    <span class="badge">${getStyleTypeText(style.style)}</span>
                    <span class="badge">${getColorText(style.color)}</span>
                    <span class="badge">${getFitText(style.fit)}</span>
                    <span class="badge">${getOccasionText(style.occasion)}</span>
                    <span class="badge">${getMaterialText(style.material)}</span>
                </div>
            </div>
        `;
        container.appendChild(card);
    });
    document.querySelectorAll('.delete-btn').forEach(btn => btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        if (confirm('Удалить?')) { await db.collection('styles').doc(btn.dataset.id).delete(); await loadStyles(); }
    }));
    document.querySelectorAll('.edit-btn').forEach(btn => btn.addEventListener('click', (e) => {
        e.stopPropagation();
        startEditStyle(btn.dataset.id);
    }));
}

function startEditStyle(id) {
    const style = styleImages.find(s => s.id === id);
    if (!style) return;
    editModeId = id;
    document.getElementById('styleName').value = style.name || '';
    document.getElementById('styleDescription').value = style.description || '';
    document.getElementById('styleType').value = style.style || '';
    document.getElementById('colorScheme').value = style.color || '';
    document.getElementById('fitType').value = style.fit || '';
    document.getElementById('occasion').value = style.occasion || '';
    document.getElementById('material').value = style.material || '';
    document.getElementById('imageUrl').value = (style.image && style.image.startsWith('http')) ? style.image : '';
    document.getElementById('addStyleBtn').textContent = 'Сохранить';
    document.getElementById('cancelEditBtn').style.display = 'inline-block';
    if (style.image) { document.getElementById('imagePreview').src = style.image; document.getElementById('imagePreviewContainer').style.display = 'block'; }
}
function cancelEdit() { editModeId = null; clearForm(); document.getElementById('addStyleBtn').textContent = 'Добавить стиль'; document.getElementById('cancelEditBtn').style.display = 'none'; document.getElementById('imagePreviewContainer').style.display = 'none'; }
async function saveStyle() {
    const name = document.getElementById('styleName').value.trim();
    if (!name) return alert('Введите название');
    const description = document.getElementById('styleDescription').value.trim();
    const styleType = document.getElementById('styleType').value;
    const color = document.getElementById('colorScheme').value;
    const fit = document.getElementById('fitType').value;
    const occasion = document.getElementById('occasion').value;
    const material = document.getElementById('material').value;
    const imageUrl = document.getElementById('imageUrl').value.trim();
    const imageFile = document.getElementById('imageFile').files[0];
    let finalImage = '';
    if (imageFile) finalImage = await fileToBase64(imageFile);
    else if (imageUrl && imageUrl.startsWith('http')) finalImage = imageUrl;
    else if (editModeId) { const existing = styleImages.find(s => s.id === editModeId); if (existing) finalImage = existing.image || ''; }
    const data = { name, description, style: styleType, color, fit, occasion, material, image: finalImage };
    try {
        if (editModeId) { await db.collection('styles').doc(editModeId).update(data); alert('Обновлено'); }
        else { await db.collection('styles').add(data); alert('Добавлено'); }
        cancelEdit();
        await loadStyles();
    } catch(e) { alert('Ошибка'); }
}
function clearForm() { ['styleName','styleDescription','styleType','colorScheme','fitType','occasion','material','imageUrl'].forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; }); document.getElementById('imageFile').value = ''; document.getElementById('imagePreviewContainer').style.display = 'none'; }
function fileToBase64(file) { return new Promise((resolve, reject) => { const reader = new FileReader(); reader.readAsDataURL(file); reader.onload = () => resolve(reader.result); reader.onerror = reject; }); }

// Вопросы
async function loadQuestions() {
    try {
        const snap = await db.collection('questions').orderBy('order').get();
        if (snap.empty) {
            await seedDemoQuestions();
            const newSnap = await db.collection('questions').orderBy('order').get();
            return newSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        }
        return snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch(e) { return []; }
}
async function seedDemoQuestions() {
    const demo = [
        { question: 'Какой стиль одежды тебе ближе?', order: 1, options: [{ id: 'casual', text: 'Повседневный', value: 'casual' }, { id: 'formal', text: 'Деловой', value: 'formal' }, { id: 'sporty', text: 'Спортивный', value: 'sporty' }, { id: 'creative', text: 'Творческий', value: 'creative' }] },
        { question: 'Какая цветовая гамма тебе нравится?', order: 2, options: [{ id: 'dark', text: 'Тёмная', value: 'dark' }, { id: 'light', text: 'Светлая', value: 'light' }, { id: 'bright', text: 'Яркая', value: 'bright' }, { id: 'neutral', text: 'Нейтральная', value: 'neutral' }] },
        { question: 'Какой крой ты предпочитаешь?', order: 3, options: [{ id: 'slim', text: 'Облегающий', value: 'slim' }, { id: 'regular', text: 'Стандартный', value: 'regular' }, { id: 'loose', text: 'Свободный', value: 'loose' }, { id: 'oversized', text: 'Оверсайз', value: 'oversized' }] },
        { question: 'Для какого случая чаще всего ищешь образ?', order: 4, options: [{ id: 'work', text: 'На работу', value: 'work' }, { id: 'date', text: 'На свидание', value: 'date' }, { id: 'party', text: 'На вечеринку', value: 'party' }, { id: 'daily', text: 'Повседневный', value: 'daily' }] },
        { question: 'Какой материал тебе комфортнее?', order: 5, options: [{ id: 'cotton', text: 'Хлопок', value: 'cotton' }, { id: 'wool', text: 'Шерсть', value: 'wool' }, { id: 'synthetic', text: 'Синтетика', value: 'synthetic' }, { id: 'leather', text: 'Кожа', value: 'leather' }] }
    ];
    const batch = db.batch();
    demo.forEach(q => { const ref = db.collection('questions').doc(); batch.set(ref, q); });
    await batch.commit();
}
async function displayQuestionsList() {
    const container = document.getElementById('questionsList');
    if (!container) return;
    const questions = await loadQuestions();
    if (!questions.length) { container.innerHTML = '<div class="empty-state">Нет вопросов</div>'; return; }
    container.innerHTML = '';
    questions.forEach((q, idx) => {
        const div = document.createElement('div');
        div.className = 'question-item';
        div.innerHTML = `<div class="question-header"><span class="question-text">${idx+1}. ${escapeHtml(q.question)}</span><button class="delete-question" data-id="${q.id}">Удалить</button></div><div class="question-options">${q.options.map(o => escapeHtml(o.text)).join(' · ')}</div>`;
        container.appendChild(div);
    });
    document.querySelectorAll('.delete-question').forEach(btn => btn.addEventListener('click', async () => { if (confirm('Удалить вопрос?')) { await db.collection('questions').doc(btn.dataset.id).delete(); await displayQuestionsList(); } }));
}
async function addQuestion() {
    const qtext = document.getElementById('questionText').value.trim();
    const optRaw = document.getElementById('answerOptions').value;
    if (!qtext) return alert('Введите вопрос');
    if (!optRaw.trim()) return alert('Введите варианты');
    const lines = optRaw.split(/\r?\n/);
    const options = [];
    for (let line of lines) {
        line = line.trim();
        if (!line) continue;
        const parts = line.split('-');
        if (parts.length >= 2) { const text = parts[0].trim(); const val = parts.slice(1).join('-').trim(); if (text && val) options.push({ id: val, text, value: val }); else { alert(`Ошибка: ${line}`); return; } }
        else { alert(`Формат: Текст - значение. Ошибка: ${line}`); return; }
    }
    if (!options.length) return alert('Нет вариантов');
    const existing = await loadQuestions();
    const nextOrder = existing.length + 1;
    await db.collection('questions').add({ question: qtext, order: nextOrder, options });
    alert('Вопрос добавлен');
    document.getElementById('questionText').value = '';
    document.getElementById('answerOptions').value = '';
    await displayQuestionsList();
}
async function exportDatabase() {
    const styles = styleImages;
    const questions = await loadQuestions();
    const data = { styles, questions };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'soulstyle_backup.json'; a.click(); URL.revokeObjectURL(blob);
}
async function importDatabase(file) {
    const reader = new FileReader();
    reader.onload = async (e) => {
        try {
            const data = JSON.parse(e.target.result);
            if (data.styles) {
                const snap = await db.collection('styles').get();
                const batch = db.batch();
                snap.docs.forEach(doc => batch.delete(doc.ref));
                data.styles.forEach(style => { const ref = db.collection('styles').doc(); batch.set(ref, style); });
                await batch.commit();
                await loadStyles();
            }
            if (data.questions) {
                const snap = await db.collection('questions').get();
                const batch = db.batch();
                snap.docs.forEach(doc => batch.delete(doc.ref));
                data.questions.forEach(q => { const ref = db.collection('questions').doc(); batch.set(ref, q); });
                await batch.commit();
                await displayQuestionsList();
            }
            alert('Импорт успешен');
        } catch(err) { alert('Ошибка импорта'); }
    };
    reader.readAsText(file);
}
function getStyleTypeText(t) { const m={casual:'Повседневный',formal:'Деловой',sporty:'Спортивный',creative:'Творческий'}; return m[t]||t; }
function getColorText(c) { const m={dark:'Тёмный',light:'Светлый',bright:'Яркий',neutral:'Нейтральный'}; return m[c]||c; }
function getFitText(f) { const m={slim:'Облегающий',regular:'Стандартный',loose:'Свободный',oversized:'Оверсайз'}; return m[f]||f; }
function getOccasionText(o) { const m={work:'Работа',date:'Свидание',party:'Вечеринка',daily:'Повседневный'}; return m[o]||o; }
function getMaterialText(m) { const ma={cotton:'Хлопок',wool:'Шерсть',synthetic:'Синтетика',leather:'Кожа'}; return ma[m]||m; }
function escapeHtml(str) { if(!str) return ''; return str.replace(/[&<>]/g, m => ({ '&':'&amp;','<':'&lt;','>':'&gt;' }[m])); }
function openImageModal(src) { const modal = document.getElementById('imageModal'); const modalImg = document.getElementById('modalImg'); if (modal && modalImg) { modalImg.src = src; modal.style.display = 'flex'; } }
function closeModal() { const modal = document.getElementById('imageModal'); if (modal) modal.style.display = 'none'; }
function initTabs() { document.querySelectorAll('.tab-btn').forEach(btn => btn.addEventListener('click', () => { const tab = btn.dataset.tab; document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active')); btn.classList.add('active'); document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active')); document.getElementById(`tab-${tab}`).classList.add('active'); })); }
document.getElementById('imageUrl')?.addEventListener('input', (e) => { const url = e.target.value; if (url && (url.startsWith('http') || url.startsWith('https'))) { document.getElementById('imagePreview').src = url; document.getElementById('imagePreviewContainer').style.display = 'block'; } else { document.getElementById('imagePreviewContainer').style.display = 'none'; } });
document.getElementById('imageFile')?.addEventListener('change', (e) => { if (e.target.files[0]) { const reader = new FileReader(); reader.onload = (ev) => { document.getElementById('imagePreview').src = ev.target.result; document.getElementById('imagePreviewContainer').style.display = 'block'; }; reader.readAsDataURL(e.target.files[0]); } });
document.addEventListener('DOMContentLoaded', async () => { initTabs(); await loadStyles(); await displayQuestionsList(); document.getElementById('addStyleBtn')?.addEventListener('click', saveStyle); document.getElementById('cancelEditBtn')?.addEventListener('click', cancelEdit); document.getElementById('addQuestionBtn')?.addEventListener('click', addQuestion); document.getElementById('exportDataBtn')?.addEventListener('click', exportDatabase); document.getElementById('importFileInput')?.addEventListener('change', (e) => { if (e.target.files[0]) importDatabase(e.target.files[0]); }); const modal = document.getElementById('imageModal'); const closeSpan = document.querySelector('.close-modal'); if (closeSpan) closeSpan.addEventListener('click', closeModal); if (modal) modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); }); window.openImageModal = openImageModal; });