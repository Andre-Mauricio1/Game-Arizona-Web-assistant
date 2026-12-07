// ============================================================
// STATE
// ============================================================
let currentScore = null;
let currentQuestionIndex = 0;
let currentCandidateId = null;
let currentCandidateName = null;

const questions = [
    'Что такое деморган?',
    'Какие бывают фракции на сервере?',
    'Что делать при нарушении правил?',
    'Как выдать варн игроку?'
];

const DEFAULT_FRACTION = 'Organ'; // под требования ScoreData.fractions

const $  = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

// ============================================================
// NOTIFICATIONS
// ============================================================
function showNotification(message, type = 'success') {
    const colors = {
        success: '#238636',
        error:   '#da3633',
        warning: '#d29922'
    };

    const existing = document.querySelector('.notification-toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = 'notification-toast';
    toast.textContent = message;
    toast.style.cssText = `
        position: fixed;
        bottom: 30px;
        right: 30px;
        background: ${colors[type] || colors.success};
        color: #fff;
        padding: 14px 28px;
        border-radius: 10px;
        font-weight: 500;
        font-size: 0.95rem;
        z-index: 9999;
        box-shadow: 0 8px 30px rgba(0,0,0,0.6);
        animation: slideIn 0.3s ease;
        max-width: 400px;
        word-wrap: break-word;
        border: 1px solid rgba(255,255,255,0.1);
    `;
    document.body.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transition = 'opacity 0.3s';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// ============================================================
// HELPERS
// ============================================================
function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = String(str ?? '');
    return div.innerHTML;
}

function setCurrentCandidate(id, username) {
    currentCandidateId = id;
    currentCandidateName = username;

    const display = $('#current-candidate');
    if (display) display.textContent = username || '—';

    $$('#candidates-body tr').forEach(tr => {
        tr.classList.toggle('row-active', String(tr.dataset.id) === String(id));
    });
}

function resetScoreSelection() {
    currentScore = null;
    const display = $('#score-display');
    if (display) display.textContent = 'Оценка: —';
    $$('.score-btn').forEach(b => {
        b.style.outline = 'none';
        b.style.boxShadow = 'none';
    });
}

// ============================================================
// SCORE
// ============================================================
async function sendScore(score) {
    if (!currentCandidateName) {
        showNotification('⚠️ Сначала выберите кандидата', 'warning');
        return;
    }

    currentScore = score;
    const display = $('#score-display');
    if (display) display.textContent = `Оценка: ${score}`;

    try {
        const res = await fetch('/add_sobes/score', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                candidate: currentCandidateName,
                score: score,
                fractions: DEFAULT_FRACTION
            })
        });

        if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            throw new Error(err.detail || `HTTP ${res.status}`);
        }

        // обновляем ячейку «Баллы» в таблице
        const row = $(`#candidates-body tr[data-id="${CSS.escape(String(currentCandidateId))}"]`);
        if (row) {
            const cell = row.querySelector('.score-cell');
            if (cell) cell.textContent = String(score);
        }

        showNotification(`✅ Оценка ${score} выставлена`, 'success');
    } catch (err) {
        console.error('Score error:', err);
        showNotification('❌ Ошибка при отправке оценки: ' + err.message, 'error');
    }
}

$$('.score-btn').forEach(btn => {
    btn.addEventListener('click', function () {
        const score = parseFloat(this.dataset.score);
        if (Number.isNaN(score)) return;

        $$('.score-btn').forEach(b => {
            b.style.outline = 'none';
            b.style.boxShadow = 'none';
        });
        this.style.outline = '3px solid #58a6ff';
        this.style.boxShadow = '0 0 15px #58a6ff40';

        sendScore(score);
    });
});

// ============================================================
// NEXT QUESTION
// ============================================================
$('#next-question')?.addEventListener('click', () => {
    currentQuestionIndex = (currentQuestionIndex + 1) % questions.length;
    const q = $('#question-text');
    if (q) q.textContent = questions[currentQuestionIndex];
    resetScoreSelection();
    showNotification(`📝 Вопрос ${currentQuestionIndex + 1} из ${questions.length}`, 'success');
});

// ============================================================
// NEXT CANDIDATE (перебор по таблице)
// ============================================================
$('#next-candidate')?.addEventListener('click', () => {
    const rows = $$('#candidates-body tr');
    if (!rows.length) {
        showNotification('⚠️ Список кандидатов пуст', 'warning');
        return;
    }

    let idx = rows.findIndex(r => String(r.dataset.id) === String(currentCandidateId));
    idx = (idx + 1) % rows.length;

    const row = rows[idx];
    setCurrentCandidate(row.dataset.id, row.dataset.username);
    resetScoreSelection();
    showNotification(`👤 Кандидат: ${row.dataset.username}`, 'success');
});

// ============================================================
// CANCEL / FINISH
// ============================================================
$('#cancel-interview')?.addEventListener('click', () => {
    if (!confirm('❌ Отменить собеседование?')) return;
    resetScoreSelection();
    setCurrentCandidate(null, null);
    showNotification('❌ Собеседование отменено', 'warning');
});

$('#finish-interview')?.addEventListener('click', () => {
    if (currentScore === null) {
        showNotification('⚠️ Сначала выставьте оценку!', 'warning');
        return;
    }
    if (!currentCandidateName) {
        showNotification('⚠️ Кандидат не выбран', 'warning');
        return;
    }
    if (!confirm(`✅ Завершить собеседование для ${currentCandidateName}?`)) return;

    showNotification(`✅ Собеседование завершено. Оценка: ${currentScore}`, 'success');
    resetScoreSelection();
});

// ============================================================
// RENDER ROW
// ============================================================
function renderCandidateRow(user) {
    const tbody = $('#candidates-body');
    if (!tbody) return;

    const id   = user.id ?? 'tmp-' + Date.now();
    const name = user.username ?? '—';

    const tr = document.createElement('tr');
    tr.dataset.id = id;
    tr.dataset.username = name;
    tr.innerHTML = `
        <td>${escapeHtml(id)}</td>
        <td><span class="candidate-name">${escapeHtml(name)}</span></td>
        <td>${escapeHtml(user.rang ?? '—')}</td>
        <td>${escapeHtml(user.fraction ?? '—')}</td>
        <td>${escapeHtml(user.data_time ?? new Date().toLocaleString())}</td>
        <td class="score-cell">${escapeHtml(user.score ?? '—')}</td>
        <td><span class="status-badge status-waiting">⏳ Ожидает</span></td>
        <td>
            <button type="button" class="action-btn edit-btn" data-action="edit">✏️</button>
            <button type="button" class="action-btn danger" data-action="delete">🗑️</button>
        </td>
    `;
    tbody.appendChild(tr);
}

// ============================================================
// ADD CANDIDATE
// ============================================================
$('.interview-form')?.addEventListener('submit', async function (e) {
    e.preventDefault();

    const form = this;
    const formData = new FormData(form);
    const username = (formData.get('username') || '').trim();
    if (!username) return;

    try {
        const res = await fetch('/add_sobes/users', {
            method: 'POST',
            body: formData
        });

        if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            throw new Error(err.detail || `HTTP ${res.status}`);
        }

        const raw = await res.json();
        // бэкенд может вернуть кортеж (массив) или объект — поддерживаем оба
        const user = Array.isArray(raw) ? raw[0] : raw;
        if (!user) throw new Error('Пустой ответ от сервера');

        renderCandidateRow(user);
        form.reset();
        showNotification('✅ Кандидат добавлен!', 'success');

    } catch (err) {
        console.error('Add error:', err);
        showNotification('❌ Ошибка при добавлении: ' + err.message, 'error');
    }
});

// ============================================================
// EDIT / DELETE (делегирование)
// ============================================================
$('#candidates-body')?.addEventListener('click', async function (e) {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;

    const action = btn.dataset.action;
    const row    = btn.closest('tr');
    if (!row) return;

    const id   = row.dataset.id;
    const name = row.dataset.username;

    // ---------- DELETE ----------
    if (action === 'delete') {
        if (!confirm(`Удалить кандидата ${name}?`)) return;

        try {
            const res = await fetch(`/add_sobes/users/${encodeURIComponent(id)}`, {
                method: 'DELETE'
            });

            // 204 — успех без тела
            if (!res.ok && res.status !== 204) {
                const err = await res.json().catch(() => ({}));
                throw new Error(err.detail || `HTTP ${res.status}`);
            }

            row.remove();
            if (String(currentCandidateId) === String(id)) {
                setCurrentCandidate(null, null);
                resetScoreSelection();
            }
            showNotification('🗑️ Кандидат удалён', 'success');

        } catch (err) {
            console.error('Delete error:', err);
            showNotification('❌ Ошибка при удалении: ' + err.message, 'error');
        }
    }

    // ---------- EDIT ----------
    if (action === 'edit') {
        const newName = prompt('Введите новый никнейм:', name);
        if (!newName || newName === name) return;

        try {
            const res = await fetch(`/add_sobes/users/${encodeURIComponent(id)}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username: newName })
            });

            if (!res.ok) {
                const err = await res.json().catch(() => ({}));
                throw new Error(err.detail || `HTTP ${res.status}`);
            }

            row.dataset.username = newName;
            const nameCell = row.querySelector('.candidate-name');
            if (nameCell) nameCell.textContent = newName;

            if (String(currentCandidateId) === String(id)) {
                setCurrentCandidate(id, newName);
            }
            showNotification('✅ Никнейм обновлён!', 'success');

        } catch (err) {
            console.error('Edit error:', err);
            showNotification('❌ Ошибка при редактировании: ' + err.message, 'error');
        }
    }
});

// ============================================================
// SELECT CANDIDATE BY CLICKING ROW
// ============================================================
$('#candidates-body')?.addEventListener('click', function (e) {
    if (e.target.closest('[data-action]')) return;
    const row = e.target.closest('tr');
    if (!row) return;

    setCurrentCandidate(row.dataset.id, row.dataset.username);
    showNotification(`👤 Выбран: ${row.dataset.username}`, 'success');
});

// ============================================================
// LOAD CANDIDATES ON START
// ============================================================
async function loadCandidates() {
    try {
        const res = await fetch('/add_sobes');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);

        const data = await res.json();
        if (!Array.isArray(data)) return;

        const tbody = $('#candidates-body');
        if (!tbody) return;

        tbody.innerHTML = '';
        data.forEach(u => {
            if (u && u.id != null) renderCandidateRow(u);
        });

        // выбрать первого автоматически
        const first = tbody.querySelector('tr');
        if (first) setCurrentCandidate(first.dataset.id, first.dataset.username);

    } catch (err) {
        // бэкенд пока может отдавать не JSON — тихо оставляем демо-строки
        console.warn('Не удалось загрузить кандидатов:', err.message);
    }
}

if ($('#candidates-body')) loadCandidates();

// ============================================================
// ANIMATIONS
// ============================================================
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(50px); opacity: 0; }
        to   { transform: translateX(0);    opacity: 1; }
    }
    .action-btn, .score-btn { cursor: pointer; transition: all 0.15s ease; }
    .action-btn:hover, .score-btn:hover { transform: scale(1.05); }
    .action-btn:active, .score-btn:active { transform: scale(0.95); }
`;
document.head.appendChild(style);