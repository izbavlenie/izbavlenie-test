// Профиль игрока: вход через Supabase Auth (REST), без SDK и сборки.
// URL и publishable key лежат в js/net/config.js, сессия — в localStorage.
(function () {
    'use strict';

    const CFG = window.NET_CONFIG || {};
    const SESSION_KEY = 'izb_supabase_session';
    const Net = window.Net = window.Net || {};

    let session = null;

    function byId(id) { return document.getElementById(id); }
    function val(id) { const el = byId(id); return el ? el.value : ''; }

    // Перевод строки, если загружен языковой слой; в русском режиме возвращает как есть.
    function tr(text) {
        return (window.GameLang && typeof window.GameLang.phrase === 'function') ? window.GameLang.phrase(text) : text;
    }

    function setStatus(text, color) {
        const el = byId('net-status');
        if (!el) return;
        el.textContent = tr(text || '');
        el.style.color = color || '#b0a595';
    }

    function readSession() {
        try {
            const s = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
            return s && s.access_token ? s : null;
        } catch (e) { return null; }
    }

    function storeSession(s) {
        session = s;
        try {
            if (s) localStorage.setItem(SESSION_KEY, JSON.stringify(s));
            else localStorage.removeItem(SESSION_KEY);
        } catch (e) { /* приватный режим или переполнение — живём без сохранения */ }
        refreshUI();
    }

    function api(path, opts) {
        opts = opts || {};
        const headers = Object.assign({ apikey: CFG.supabaseKey }, opts.headers || {});
        if (opts.body !== undefined) headers['Content-Type'] = 'application/json';
        const token = (opts.auth === false || !session) ? CFG.supabaseKey : session.access_token;
        headers.Authorization = 'Bearer ' + token;
        return fetch(CFG.supabaseUrl + path, {
            method: opts.method || 'GET',
            headers: headers,
            body: opts.body === undefined ? undefined : JSON.stringify(opts.body)
        }).then(function (res) {
            return res.text().then(function (text) {
                let data = null;
                if (text) { try { data = JSON.parse(text); } catch (e) { data = text; } }
                if (!res.ok) {
                    const msg = (data && (data.msg || data.message || data.error_description || data.error)) || ('HTTP ' + res.status);
                    const err = new Error(msg);
                    err.status = res.status;
                    throw err;
                }
                return data;
            });
        });
    }

    const KNOWN_ERRORS = {
        'Invalid login credentials': 'Неверный email или пароль.',
        'User already registered': 'Такая почта уже зарегистрирована.',
        'Email not confirmed': 'Почта не подтверждена. Проверь письмо.',
        'Password should be at least 6 characters': 'Пароль — минимум 6 символов.'
    };

    function describeError(e) {
        const msg = String((e && e.message) || e);
        if (KNOWN_ERRORS[msg]) return KNOWN_ERRORS[msg];
        if (/duplicate key/i.test(msg)) return 'Этот ник уже занят.';
        if (/JWT expired|token is expired/i.test(msg)) return 'Сессия истекла, войди заново.';
        return `Ошибка: ${msg}`;
    }

    function applyAuth(data) {
        if (!data || !data.access_token) return data;
        storeSession({
            access_token: data.access_token,
            refresh_token: data.refresh_token,
            expires_at: Date.now() + (data.expires_in || 3600) * 1000,
            user: data.user || (session && session.user) || null
        });
        return data;
    }

    function consumeOAuthRedirect() {
        if (!location.hash || location.hash.indexOf('access_token=') === -1) return;
        const p = new URLSearchParams(location.hash.slice(1));
        if (!p.get('access_token')) return;
        storeSession({
            access_token: p.get('access_token'),
            refresh_token: p.get('refresh_token'),
            expires_at: Date.now() + (parseInt(p.get('expires_in') || '3600', 10)) * 1000,
            user: null
        });
        history.replaceState(null, '', location.pathname + location.search);
    }

    async function refreshSessionIfNeeded() {
        if (!session || !session.refresh_token) return;
        if (session.expires_at && session.expires_at - 60000 > Date.now()) return;
        try {
            const data = await api('/auth/v1/token?grant_type=refresh_token', {
                method: 'POST',
                auth: false,
                body: { refresh_token: session.refresh_token }
            });
            applyAuth(data);
        } catch (e) {
            // Оффлайн (нет ответа сервера) не должен разлогинивать: иначе сейв
            // под ключом профиля пропадает из меню. Сбрасываем сессию только
            // когда сервер явно отклонил refresh-токен, а не при 5xx/429.
            if (e && (e.status === 400 || e.status === 401 || e.status === 403)) storeSession(null);
        }
    }

    async function fetchUser() {
        const user = await api('/auth/v1/user');
        if (user && session) {
            session.user = user;
            storeSession(session);
        }
        return user;
    }

    async function loadProfile() {
        if (!session || !session.user) return null;
        const rows = await api('/rest/v1/profiles?id=eq.' + encodeURIComponent(session.user.id) +
            '&select=id,nickname,role,banned_at,ban_reason,banned_until');
        return (rows && rows[0]) || null;
    }

    function refreshUI() {
        const anonBox = byId('net-anon-box');
        const userBox = byId('net-user-box');
        if (!anonBox || !userBox) return;
        const signed = !!(session && session.access_token);
        anonBox.style.display = signed ? 'none' : 'block';
        userBox.style.display = signed ? 'block' : 'none';
        if (signed) setStatus('Вход выполнен.', '#8fbf7f');
    }

    async function showProfile() {
        if (!session) return;
        refreshUI();
        try {
            const p = await loadProfile();
            Net.profile = p || null;
            const label = byId('net-user-label');
            if (label) {
                const nick = (p && p.nickname) || (session.user && session.user.email) || tr('игрок');
                label.textContent = (p && p.role === 'admin') ? tr(`${nick} · админ`) : tr(nick);
            }
            const nickInput = byId('net-nickname');
            if (nickInput && p && p.nickname) nickInput.value = p.nickname;
            if (p && p.banned_at) {
                setStatus(p.ban_reason ? `Аккаунт заблокирован: ${p.ban_reason}` : 'Аккаунт заблокирован', '#c96a6a');
            }
        } catch (e) {
            setStatus(describeError(e), '#c96a6a');
        }
    }

    Net.signIn = async function () {
        const email = val('net-email').trim();
        const password = val('net-password');
        if (!email || !password) return setStatus('Введите email и пароль.');
        setStatus('Вхожу...');
        try {
            const data = await api('/auth/v1/token?grant_type=password', {
                method: 'POST', auth: false, body: { email: email, password: password }
            });
            applyAuth(data);
            setStatus('Вход выполнен.', '#8fbf7f');
            await showProfile();
            try { await Net.syncCloudSaves(); } catch (e) { /* оффлайн: остаёмся на локальных */ }
        } catch (e) { setStatus(describeError(e), '#c96a6a'); }
    };

    Net.signUp = async function () {
        const email = val('net-email').trim();
        const password = val('net-password');
        if (!email || !password) return setStatus('Введите email и пароль.');
        if (password.length < 6) return setStatus('Пароль — минимум 6 символов.');
        setStatus('Создаю аккаунт...');
        try {
            const data = await api('/auth/v1/signup', {
                method: 'POST', auth: false, body: { email: email, password: password }
            });
            if (data && data.access_token) {
                applyAuth(data);
                setStatus('Аккаунт создан, ты вошёл.', '#8fbf7f');
                await showProfile();
            } else {
                setStatus('Аккаунт создан. Проверь почту для подтверждения.', '#8fbf7f');
            }
        } catch (e) { setStatus(describeError(e), '#c96a6a'); }
    };

    Net.signOut = async function () {
        try { if (session) await api('/auth/v1/logout', { method: 'POST' }); } catch (e) { /* токен мог истечь */ }
        storeSession(null);
        setStatus('Вы вышли из профиля.');
    };

    Net.oauth = function (provider) {
        const redirect = encodeURIComponent(location.origin + location.pathname);
        location.href = CFG.supabaseUrl + '/auth/v1/authorize?provider=' + encodeURIComponent(provider) +
            '&redirect_to=' + redirect;
    };

    Net.saveNickname = async function () {
        const nick = val('net-nickname').trim();
        if (!session || !session.user) return setStatus('Сначала войди.');
        if (nick.length < 2 || nick.length > 24) return setStatus('Ник: от 2 до 24 символов.');
        try {
            await api('/rest/v1/profiles?id=eq.' + encodeURIComponent(session.user.id), {
                method: 'PATCH',
                headers: { Prefer: 'return=representation' },
                body: { nickname: nick }
            });
            setStatus('Ник сохранён.', '#8fbf7f');
        } catch (e) { setStatus(describeError(e), '#c96a6a'); }
    };

    Net.claimGifts = async function () {
        if (!session) return setStatus('Сначала войди.');
        try {
            const gifts = await api('/rest/v1/rpc/claim_gifts', { method: 'POST', body: {} });
            if (!gifts || !gifts.length) setStatus('Подарков нет.');
            else setStatus(`Получено подарков: ${gifts.length}`, '#8fbf7f');
        } catch (e) { setStatus(describeError(e), '#c96a6a'); }
    };

    // --- Админ-инструменты поддержки --------------------------------------
    Net.searchProfiles = function (q) {
        if (!session || !session.user) return Promise.resolve([]);
        const query = String(q || '').trim();
        if (!query) return Promise.resolve([]);
        const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(query);
        const filter = isUuid
            ? 'id=eq.' + encodeURIComponent(query)
            : 'nickname=ilike.' + encodeURIComponent('*' + query + '*');
        return api('/rest/v1/profiles?' + filter + '&select=id,nickname,role&limit=10', { auth: true });
    };

    Net.listSavesOf = function (userId) {
        if (!session || !session.user) return Promise.resolve([]);
        return api('/rest/v1/saves?user_id=eq.' + encodeURIComponent(userId) + '&select=slot,meta,updated_at&order=updated_at.desc', { auth: true });
    };

    Net.pullSaveOf = function (userId, slot) {
        if (!session || !session.user) return Promise.reject(new Error('Сначала войди.'));
        return api('/rest/v1/saves?user_id=eq.' + encodeURIComponent(userId) + '&slot=eq.' + encodeURIComponent(slot) + '&select=data', { auth: true })
            .then(function (rows) { return rows && rows[0] ? rows[0].data : null; });
    };

    Net.adminDeleteSave = function (userId, slot) {
        if (!session || !session.user) return Promise.reject(new Error('Сначала войди.'));
        return api('/rest/v1/rpc/admin_delete_save', { method: 'POST', auth: true, body: { target_user: userId, target_slot: slot } });
    };

    // MainMenu объявлен через const (лексическая глобальная переменная), поэтому
    // его может не быть в window — берём по имени, иначе fallback на window.
    function menuApi() {
        if (typeof MainMenu !== 'undefined') return MainMenu;
        return window.MainMenu || null;
    }

    Net.getUser = function () { return session && session.user ? session.user : null; };

    // Сетевой слой домена использует тот же транспорт и текущую сессию.
    Net.api = api;
    Net.getSession = function () { return session; };

    // --- Облачные сейвы (слоты auto/manual*) --------------------------------
    function cloudMeta(data) {
        return {
            playerName: (data && data.playerName) || '',
            selectedClass: (data && data.selectedClass) || '',
            playerLevel: Number(data && data.playerLevel) || 1,
            playerGold: Number(data && data.playerGold) || 0,
            savedAt: Number(data && data.savedAt) || null
        };
    }

    // «Пол» облака: самый свежий savedAt, который мы видели в облаке для слота.
    // Локальный сейв старше него не отправляем, чтобы не затереть чужой прогресс.
    const cloudFloor = {};
    Net.noteCloudSaves = function (rows) {
        (rows || []).forEach(function (r) {
            const t = Number(r && r.meta && r.meta.savedAt) || Date.parse(r && r.updated_at) || 0;
            if (t && t > (cloudFloor[r.slot] || 0)) cloudFloor[r.slot] = t;
        });
    };

    Net.listCloudSaves = function () {
        if (!session || !session.user) return Promise.resolve([]);
        return api('/rest/v1/saves?select=slot,meta,updated_at&order=updated_at.desc', { auth: true })
            .then(function (rows) { Net.noteCloudSaves(rows); return rows; });
    };

    Net.pullCloudSave = function (slot) {
        if (!session || !session.user) return Promise.reject(new Error('Сначала войди.'));
        return api('/rest/v1/saves?slot=eq.' + encodeURIComponent(slot) + '&select=data,meta,updated_at', { auth: true })
            .then(function (rows) { return rows && rows[0] ? rows[0] : null; });
    };

    Net.pushCloudSave = function (slot, data) {
        if (!session || !session.user || !data) return Promise.resolve(null);
        let size = 0;
        try { size = JSON.stringify(data).length; } catch (e) { size = 0; }
        if (size > 1000000) {
            console.warn('[CLOUD SAVE] сейв слишком большой (' + size + ' байт), облачная запись пропущена');
            return Promise.resolve(null);
        }
        return api('/rest/v1/saves?on_conflict=user_id,slot', {
            method: 'POST',
            auth: true,
            headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
            body: { user_id: session.user.id, slot: slot, data: data, meta: cloudMeta(data) }
        });
    };

    Net.deleteCloudSave = function (slot) {
        if (!session || !session.user) return Promise.resolve(null);
        return api('/rest/v1/saves?slot=eq.' + encodeURIComponent(slot), { method: 'DELETE', auth: true });
    };

    // Автосейв пишет часто, поэтому облако обновляется не чаще одного раза
    // в 4 секунды на слот (последняя запись побеждает). Ручные слоты
    // отправляются сразу, а неудачная отправка повторяется с паузой.
    const cloudTimers = {};
    function pushWithRetry(slot, data, attempt) {
        attempt = attempt || 0;
        Net.pushCloudSave(slot, data).catch(function (e) {
            if (attempt < 2) setTimeout(function () { pushWithRetry(slot, data, attempt + 1); }, 5000 * (attempt + 1));
            else console.warn('[CLOUD SAVE] не удалось отправить ' + slot + ':', e && e.message);
        });
    }

    Net.cloudPending = function () { return Object.keys(cloudTimers).length; };

    Net.queueCloudSave = function (slot, data, immediate) {
        if (!session || !session.user || !data) return;
        const s = slot || 'auto';
        const at = Number(data.savedAt) || 0;
        if (at && at < (cloudFloor[s] || 0)) {
            console.warn('[CLOUD SAVE] пропуск ' + s + ': в облаке запись новее');
            return;
        }
        if (cloudTimers[s]) clearTimeout(cloudTimers[s]);
        const send = function () {
            delete cloudTimers[s];
            cloudFloor[s] = Math.max(cloudFloor[s] || 0, at);
            pushWithRetry(s, data);
        };
        if (immediate) send();
        else cloudTimers[s] = setTimeout(send, 4000);
    };

    // Подтягивает облачные слоты, которые новее локальных. Автослот трогаем
    // только из главного меню: тогда его можно сразу применить через loadGame.
    Net.syncCloudSaves = async function () {
        if (!session || !session.user) return [];
        const menu = document.getElementById('main-menu-screen');
        const atMenu = !!(menu && menu.offsetParent !== null);
        const rows = await api('/rest/v1/saves?select=slot,data,meta,updated_at', { auth: true });
        Net.noteCloudSaves(rows);
        const pulled = [];
        (rows || []).forEach(function (row) {
            try {
                const key = window.saveStorageKey(row.slot);
                const raw = localStorage.getItem(key);
                const local = raw ? JSON.parse(raw) : null;
                const cloudAt = Number(row.data && row.data.savedAt) || Number(row.meta && row.meta.savedAt) || 0;
                const localAt = Number(local && local.savedAt) || 0;
                if (cloudAt > localAt && (row.slot !== 'auto' || atMenu)) {
                    localStorage.setItem(key, JSON.stringify(row.data));
                    pulled.push(row.slot);
                }
            } catch (e) { /* битый облачный слот пропускаем */ }
        });
        if (pulled.indexOf('auto') !== -1 && typeof window.loadGame === 'function') {
            try {
                await window.loadGame('auto');
                const menu = menuApi();
                if (menu && typeof menu.refreshSaveStatus === 'function') menu.refreshSaveStatus();
            } catch (e) { /* меню покажет локальный сейв как есть */ }
        }
        return pulled;
    };

    async function init() {
        consumeOAuthRedirect();
        // Сессию читаем до проверки конфига и сразу обновляем статус сейва в меню:
        // MainMenu.init() (DOMContentLoaded) регистрируется раньше и уже успел
        // прочитать слот под анонимным ключом, пока session была пуста.
        session = readSession();
        const menuBefore = menuApi();
        if (menuBefore && typeof menuBefore.refreshSaveStatus === 'function') {
            menuBefore.refreshSaveStatus();
        }
        if (!CFG.supabaseUrl || !CFG.supabaseKey) { refreshUI(); return; }
        refreshUI();
        if (!session) return;
        await refreshSessionIfNeeded();
        // refreshSessionIfNeeded мог сбросить протухшую сессию — пересчитываем слоты.
        const menuAfter = menuApi();
        if (menuAfter && typeof menuAfter.refreshSaveStatus === 'function') {
            menuAfter.refreshSaveStatus();
        }
        if (session && !session.user) {
            try { await fetchUser(); } catch (e) { /* покажем профиль без почты */ }
        }
        if (session) await showProfile();
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();
