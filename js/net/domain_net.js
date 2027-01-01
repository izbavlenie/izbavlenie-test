// Сетевой домен: кооператив, рынок, общий проект и сезоны.
// Таблицы и RPC: supabase/migrations/2026122*_domains_*.sql.
// Клиент присылает только намерения: суммы, время и права считает сервер.
(function () {
    'use strict';

    const Net = window.Net = window.Net || {};
    const DomainNet = window.DomainNet = {};

    const CACHE_KEY = 'izb_domain_cache';
    const iconTag = function (file) { return `<img src="icons/${file}" class="ui-icon" alt="">`; };
    const TABS = [
        { id: 'overview', label: 'Обзор', icon: iconTag('card_scroll.png') },
        { id: 'neighbors', label: 'Соседи', icon: iconTag('icon_townhall.png') },
        { id: 'order', label: 'Орден', icon: iconTag('card_order.png') },
        { id: 'market', label: 'Рынок', icon: iconTag('card_path.png') },
        { id: 'project', label: 'Проект', icon: iconTag('card_blueprint.png') },
        { id: 'rank', label: 'Рейтинг', icon: iconTag('card_family_crest.png') }
    ];
    const BUILDING_NAMES = ['Лесопилка', 'Каменоломня', 'Кузница', 'Лаборатория', 'Часовня'];
    const BUILDING_ICONS = [iconTag('res_wood.png'), iconTag('res_stone.png'), iconTag('card_hammer.png'), iconTag('card_alchemy.png'), iconTag('card_candle.png')];
    const CREST_ICONS = { castle: iconTag('card_castle_gate.png'), shield: iconTag('spell_shield.jpg'), scales: iconTag('card_scroll.png'), candle: iconTag('card_candle.png'), wolf: iconTag('wolf.png'), bridge: iconTag('card_path.png') };
    const FRAME_COLORS = { gold: '#d4af37', silver: '#a9a9a9', crimson: '#c0504d', forest: '#5f8f4f' };
    const PRESTIGE_STAR = '<svg viewBox="0 0 24 24" width="1em" height="1em" style="vertical-align:-0.125em;fill:#ffd276;" aria-hidden="true"><path d="M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.2 5.9 20.6l1.4-6.9L2.2 9.1l6.9-.8z"/></svg>';

    const ERRORS = {
        'not authenticated': 'Сначала войди в профиль.',
        'account banned': 'Аккаунт заблокирован.',
        'not enough resources': 'Недостаточно ресурсов.',
        'build already in progress': 'Стройка уже идёт.',
        'max level': 'Постройка уже максимального уровня.',
        'cannot help yourself': 'Себе помочь нельзя.',
        'already helped': 'Ты уже помогал этой стройке.',
        'daily limit': 'Дневной лимит исчерпан.',
        'no more help': 'Стройке уже помогли 10 раз.',
        'build not found': 'Стройка не найдена.',
        'build already finished': 'Стройка уже завершилась.',
        'legacy already imported': 'Прогресс деревни уже перенесён.',
        'no active build': 'Нет активной стройки.',
        'domain not found': 'Домен не найден.',
        'market locked': 'Рынок откроется при сумме уровней построек 3.',
        'bad price': 'Слишком невыгодный курс. Держись в пределах 0.5–2× эталона.',
        'same resource': 'Нельзя менять ресурс на тот же самый.',
        'amount too small': 'Минимальная сумма лота — 5.',
        'too many listings': 'У тебя уже 3 открытых лота.',
        'listing not available': 'Лот уже недоступен.',
        'cannot buy own listing': 'Свой лот купить нельзя.',
        'listing not found': 'Лот не найден.',
        'listing not open': 'Лот уже закрыт.',
        'no active project': 'Сейчас нет активного проекта.',
        'bad amount': 'Укажи положительный вклад.',
        'already in order': 'Ты уже в ордене.',
        'order locked': 'Орден откроется при сумме уровней построек 3.',
        'bad name': 'Имя ордена: 2–24 символа.',
        'bad motto': 'Девиз: до 80 символов.',
        'order name taken': 'Такое имя ордена уже занято.',
        'not in order': 'Ты не в ордене.',
        'not leader': 'Это может только лидер ордена.',
        'cannot invite self': 'Себя пригласить нельзя.',
        'already invited': 'Приглашение уже отправлено.',
        'order full': 'В ордене уже 10 участников.',
        'no invite': 'Нет приглашения в этот орден.',
        'leader must transfer': 'Сначала передай лидерство.',
        'cannot kick self': 'Себя исключить нельзя.',
        'not a member': 'Это не участник ордена.',
        'message not found': 'Сообщение не найдено.',
        'not allowed': 'Нельзя удалить чужое сообщение.',
        'bad message': 'Сообщение: 1–280 символов.',
        'too fast': 'Слишком часто. Подожди пару секунд.',
        'order not found': 'Орден не найден.',
        'bad spec': 'Неизвестный путь домена.',
        'spec locked': 'Путь домена откроется при сумме уровней построек 3.',
        'already chosen': 'Этот путь уже выбран.',
        'cooldown': 'Сменить путь можно раз в 7 дней.',
        'bad cosmetic': 'Неизвестный предмет внешнего вида.',
        'cosmetic locked': 'Этот предмет откроется достижением.'
    };

    const data = {
        me: null,
        events: [],
        neighbors: [],
        neighborSort: 'help',
        search: '',
        market: [],
        mine: [],
        project: null,
        season: null,
        titles: [],
        visit: null,
        order: null,
        orderList: [],
        orderInvites: [],
        orderMessages: [],
        orderProject: null,
        orderView: null,
        orderSearch: [],
        tab: 'overview',
        marketLoaded: false,
        projectLoaded: false,
        seasonLoaded: false,
        orderLoaded: false,
        spec: null,
        specLoaded: false,
        achievements: [],
        cosmetics: null,
        seasonTheme: null
    };

    let loading = false;
    let lastPullAt = 0;
    let lastAutoPull = 0;
    let serverOffset = 0;
    let ticker = null;
    let ticks = 0;
    let chatBusy = false;

    // --- Утилиты ---------------------------------------------------------

    function tr(text) {
        return (window.GameLang && typeof window.GameLang.phrase === 'function') ? window.GameLang.phrase(text) : text;
    }

    function signedIn() {
        const s = (typeof Net.getSession === 'function') ? Net.getSession() : null;
        return !!(s && s.access_token);
    }

    function rpc(name, body) {
        if (typeof Net.api !== 'function') {
            return Promise.reject(new Error('Сетевой слой не готов'));
        }
        return Net.api('/rest/v1/rpc/' + name, { method: 'POST', body: body || {} });
    }

    function panel() {
        return document.getElementById('domain-net-panel');
    }

    function fmt(n) {
        return Math.floor(Number(n) || 0).toLocaleString('ru-RU');
    }

    function esc(s) {
        return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }

    function alertError(e) {
        const raw = String((e && e.message) || e || '');
        const msg = ERRORS[raw] || raw || 'Неизвестная ошибка';
        if (typeof showLootAlert === 'function') {
            showLootAlert('<b>Домен</b><br><small>' + esc(msg) + '</small>');
        }
    }

    function readCache() {
        try {
            const raw = localStorage.getItem(CACHE_KEY);
            const parsed = raw ? JSON.parse(raw) : null;
            return parsed && parsed.data ? parsed.data : null;
        } catch (e) {
            return null;
        }
    }

    function writeCache(payload) {
        try {
            localStorage.setItem(CACHE_KEY, JSON.stringify({ data: payload, savedAt: Date.now() }));
        } catch (e) { /* приватный режим или переполнение */ }
    }

    function syncClock(payload) {
        const t = payload && payload.serverTime ? new Date(payload.serverTime).getTime() : 0;
        serverOffset = t ? t - Date.now() : 0;
    }

    function serverNow() {
        return Date.now() + serverOffset;
    }

    function countdown(ms) {
        const total = Math.max(0, Math.floor(Number(ms) / 1000));
        const h = Math.floor(total / 3600);
        const m = Math.floor((total % 3600) / 60);
        const s = total % 60;
        return (h ? h + ':' : '') + String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
    }

    function resIcon(kind) {
        return iconTag(kind === 'stone' ? 'res_stone.png' : 'res_wood.png');
    }

    function specIcon(p) {
        const id = p && p.id;
        if (id === 'trade') return iconTag('card_scroll.png');
        if (id === 'fortress') return iconTag('spell_shield.jpg');
        return iconTag('card_candle.png');
    }

    function seasonIcon(t) {
        const title = String((t && t.title) || '');
        if (title.indexOf('урожая') !== -1) return iconTag('card_wood.png');
        if (title.indexOf('соседства') !== -1) return iconTag('icon_irismond.webp');
        if (title.indexOf('ярмарки') !== -1) return iconTag('card_path.png');
        if (title.indexOf('крепости') !== -1) return iconTag('spell_shield.jpg');
        return iconTag('card_hourglass.png');
    }

    function achievementIcon(a) {
        const id = a && a.id;
        const map = {
            first_build: 'card_bricks.png',
            all_built: 'card_village_rebuild.png',
            master_builder: 'card_hammer.png',
            helper_10: 'icon_irismond.png',
            helper_50: 'card_candle.png',
            trader_10: 'card_path.png',
            project_1: 'card_blueprint.png',
            order_member: 'card_order.png',
            sanctuary_keeper: 'card_candle.png',
            fortress_lord: 'card_castle_gate.png',
            trade_prince: 'card_path.png'
        };
        return iconTag(map[id] || 'icon_talents.png');
    }

    function hoursWord(n) {
        const v = Math.abs(Number(n) || 0) % 100;
        if (v >= 11 && v <= 14) return 'часов';
        const d = v % 10;
        if (d === 1) return 'час';
        if (d >= 2 && d <= 4) return 'часа';
        return 'часов';
    }

    function card(inner, border) {
        return `<div style="background:rgba(0,0,0,0.5); border:1px solid ${border || '#5a6e9c'}; border-radius:8px; padding:10px; margin-bottom:8px; text-align:left;">${inner}</div>`;
    }

    function empty(text) {
        return `<div style="color:#b0a595; font-size:0.85rem; text-align:center; padding:10px;">${text}</div>`;
    }

    function isTyping() {
        const el = document.activeElement;
        return !!(el && (el.tagName === 'INPUT' || el.tagName === 'SELECT' || el.tagName === 'TEXTAREA'));
    }

    // --- Таймеры и опрос ------------------------------------------------

    function ensureTicker() {
        if (ticker) return;
        ticker = setInterval(function () {
            const nodes = document.querySelectorAll('[data-finishes-at]');
            for (let i = 0; i < nodes.length; i++) {
                const at = Number(nodes[i].getAttribute('data-finishes-at')) || 0;
                const left = at - serverNow();
                nodes[i].textContent = left > 0 ? countdown(left) : 'готово';
                if (left <= 0 && Date.now() - lastAutoPull > 20000) {
                    lastAutoPull = Date.now();
                    DomainNet.refresh(false);
                }
            }

            ticks += 1;
            if (ticks % 5 === 0 && data.tab === 'order' && data.order && signedIn() && !loading) {
                refreshChat();
            }
            if (ticks % 30 === 0 && !loading && signedIn()) {
                const el = panel();
                if (el && el.offsetParent !== null && Date.now() - lastPullAt > 25000) {
                    DomainNet.refresh(false);
                }
            }
        }, 1000);
    }

    // --- Загрузка данных ------------------------------------------------

    async function pullState() {
        const payload = await rpc('pull_domain');
        applyPayload(payload);
        return payload;
    }

    function applyPayload(payload) {
        if (payload && payload.domain) {
            data.me = payload;
            syncClock(payload);
            writeCache(payload);
        }
    }

    async function loadEvents() {
        data.events = (await rpc('pull_events')) || [];
    }

    async function loadNeighbors() {
        data.neighbors = (await rpc('domain_list', { p_sort: data.neighborSort, p_limit: 12 })) || [];
    }

    async function loadMarket() {
        const res = await Promise.all([rpc('market_list', { p_limit: 20 }), rpc('market_mine')]);
        data.market = res[0] || [];
        data.mine = res[1] || [];
        data.marketLoaded = true;
    }

    async function loadProject() {
        data.project = await rpc('pull_project');
        data.projectLoaded = true;
    }

    async function loadSeason() {
        const res = await Promise.all([
            rpc('pull_season'),
            rpc('pull_titles'),
            rpc('pull_achievements'),
            rpc('pull_cosmetics'),
            rpc('pull_season_theme')
        ]);
        data.season = res[0];
        data.titles = res[1] || [];
        data.achievements = res[2] || [];
        data.cosmetics = res[3];
        data.seasonTheme = res[4];
        data.seasonLoaded = true;
    }

    async function loadSpec() {
        data.spec = await rpc('pull_spec');
        data.specLoaded = true;
    }

    async function loadOrder() {
        const res = await Promise.all([
            rpc('order_mine'),
            rpc('order_list', { p_limit: 20 }),
            rpc('order_invites_mine')
        ]);
        data.order = res[0];
        data.orderList = res[1] || [];
        data.orderInvites = res[2] || [];

        if (data.order) {
            const extra = await Promise.all([
                rpc('order_messages', { p_order: data.order.id }),
                rpc('pull_order_project')
            ]);
            data.orderMessages = extra[0] || [];
            data.orderProject = extra[1];
        } else {
            data.orderMessages = [];
            data.orderProject = null;
        }
        data.orderLoaded = true;
    }

    async function refreshChat() {
        if (!data.order || chatBusy) return;
        chatBusy = true;
        try {
            data.orderMessages = (await rpc('order_messages', { p_order: data.order.id })) || [];
            const log = document.getElementById('dn-chat-log');
            if (log) log.innerHTML = chatLog();
        } catch (e) {
            // Чат обновится следующим опросом.
        } finally {
            chatBusy = false;
        }
    }

    async function refreshCore() {
        await pullState();
        await Promise.allSettled([loadEvents(), loadNeighbors(), loadSpec()]);
        lastPullAt = Date.now();
    }

    async function run(fn) {
        if (loading) return;
        loading = true;
        try {
            await fn();
        } catch (e) {
            alertError(e);
        } finally {
            loading = false;
            render();
        }
    }

    // --- Рендер: шапка и вкладки ----------------------------------------

    function header() {
        const d = data.me.domain;
        const pending = data.me.pending || {};
        const rates = data.me.rates || {};
        const crest = CREST_ICONS[d.crest] || '';
        const frame = FRAME_COLORS[d.frame] || '#5a6e9c';
        return `
            <div class="sub-header">Общий мир</div>
            <div style="display:flex; justify-content:space-between; gap:10px; flex-wrap:wrap; background:rgba(0,0,0,0.5); border:1px solid ${frame}; border-radius:8px; padding:12px; margin-bottom:10px;">
                <div style="text-align:left;">
                    <div style="color:#ffd276; font-weight:bold;">${esc(data.me.nickname || 'Игрок')}</div>
                    <div style="color:#aaa; font-size:0.85rem;">${crest} ${esc(d.name || 'Домен')} · ${esc(data.me.neighborTitle || '')}</div>
                </div>
                <div style="text-align:right; color:#8fb3e0; font-size:0.85rem;">
                    <div>Ранг: <b>#${data.me.rank || '—'}</b> · ${PRESTIGE_STAR} ${Number(d.prestige) || 0}</div>
                    <div>Склад: ${fmt(rates.cap)}</div>
                </div>
            </div>
            <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:10px;">
                <div style="flex:1; min-width:120px; background:rgba(0,0,0,0.5); border:1px solid #5a6e9c; border-radius:8px; padding:8px; text-align:center;">
                    <div style="font-size:1.1rem;">${resIcon('wood')} <b>${fmt(d.wood)}</b></div>
                    <div style="font-size:0.75rem; color:#8fbf7f;">+${fmt(pending.wood)} к сбору</div>
                </div>
                <div style="flex:1; min-width:120px; background:rgba(0,0,0,0.5); border:1px solid #5a6e9c; border-radius:8px; padding:8px; text-align:center;">
                    <div style="font-size:1.1rem;">${resIcon('stone')} <b>${fmt(d.stone)}</b></div>
                    <div style="font-size:0.75rem; color:#8fbf7f;">+${fmt(pending.stone)} к сбору</div>
                </div>
            </div>`;
    }

    function tabsBar() {
        return '<div style="display:flex; gap:5px; flex-wrap:wrap; margin-bottom:10px;">' +
            TABS.map(function (t) {
                return `<button class="btn-quest ${data.tab === t.id ? 'active' : ''}" style="font-size:0.72rem; padding:6px 8px;" onclick="DomainNet.setTab('${t.id}')">${t.icon} ${t.label}</button>`;
            }).join('') + '</div>';
    }

    // --- Обзор ----------------------------------------------------------

    function eventIcon(kind) {
        const map = {
            helped: 'card_hammer.png',
            build_done: 'card_bricks.png',
            market: 'card_path.png',
            project: 'card_blueprint.png',
            season: 'card_hourglass.png'
        };
        return map[kind] ? iconTag(map[kind]) : '•';
    }

    function eventText(e) {
        const p = e.payload || {};
        if (e.kind === 'helped') {
            const mins = Math.max(1, Math.round((Number(p.seconds) || 0) / 60));
            return `${esc(p.helperNickname || 'Сосед')} помог со стройкой: −${mins} мин`;
        }
        if (e.kind === 'build_done') {
            return `${BUILDING_ICONS[p.buildingIdx] || ''} ${BUILDING_NAMES[p.buildingIdx] || 'Постройка'} достроена до ур. ${p.level}`;
        }
        if (e.kind === 'market') {
            return `Рынок: продан лот ${fmt(p.giveAmount)} ${resIcon(p.giveKind)} → ${fmt(p.wantAmount)} ${resIcon(p.wantKind)}`;
        }
        if (e.kind === 'project') {
            return `Проект «${esc(p.title || '')}» завершён`;
        }
        if (e.kind === 'season') {
            return 'Сезон завершён';
        }
        return esc(e.kind);
    }

    function eventsBlock() {
        const ev = data.events || [];
        const unread = ev.filter(function (e) { return !e.read_at; }).length;
        let html = `<div style="display:flex; justify-content:space-between; align-items:center; margin:12px 0 6px;">
            <div style="color:#d4af37; font-weight:bold;">Лента домена ${unread ? `<span style="color:#ff9c6b;">(${unread})</span>` : ''}</div>
            ${unread ? '<button class="btn-quest" style="font-size:0.7rem; padding:4px 8px;" onclick="DomainNet.markEvents()">Прочитать</button>' : ''}
        </div>`;
        if (!ev.length) return html + empty('Пока тихо.');
        return html + ev.slice(0, 8).map(function (e) {
            return `<div style="font-size:0.8rem; color:${e.read_at ? '#8a8a8a' : '#e0d7c7'}; padding:5px 0; border-bottom:1px solid rgba(90,110,156,0.25); text-align:left;">${eventIcon(e.kind)} ${eventText(e)}</div>`;
        }).join('');
    }

    function specBlock() {
        const s = data.spec;
        if (!s) return '';
        const active = s.active || {};

        if (s.current) {
            const path = (s.paths || []).find(function (p) { return p.id === s.current; }) ||
                { title: s.current, icon: '', effects: [], desc: '' };
            const changeAt = s.canChangeAt ? new Date(s.canChangeAt).getTime() : 0;
            const canChange = !changeAt || changeAt <= serverNow();
            return card(`
                <div style="display:flex; justify-content:space-between; gap:8px; flex-wrap:wrap;">
                    <div style="color:#d4af37; font-weight:bold;">${specIcon(path)} Путь домена: ${esc(path.title)}</div>
                    <div style="font-size:0.75rem; color:#8fb3e0;">Помощей в день: ${active.dailyHelps || 10}</div>
                </div>
                <div style="font-size:0.8rem; color:#b0a595; margin-top:4px;">${esc(path.desc || '')}</div>
                <ul style="margin:6px 0 0 16px; padding:0; font-size:0.8rem; color:#e0d7c7;">
                    ${(path.effects || []).map(function (x) { return `<li>${esc(x)}</li>`; }).join('')}
                </ul>
                <div style="margin-top:8px; font-size:0.75rem; color:${canChange ? '#8fbf7f' : '#8a8a8a'};">
                    ${canChange
                        ? 'Путь можно сменить сейчас.'
                        : `Смена пути через <span data-finishes-at="${changeAt}">${countdown(changeAt - serverNow())}</span>`}
                </div>
                ${canChange ? `<div style="display:flex; gap:6px; flex-wrap:wrap; margin-top:6px;">
                    ${(s.paths || []).filter(function (p) { return p.id !== s.current; }).map(function (p) {
                        return `<button class="btn-quest" style="font-size:0.7rem; padding:4px 8px;" onclick="DomainNet.chooseSpec('${p.id}')">${specIcon(p)} ${esc(p.title)}</button>`;
                    }).join('')}
                </div>` : ''}
            `, '#c8b273');
        }

        return card(`
            <div style="color:#d4af37; font-weight:bold; margin-bottom:6px;">Выбери путь домена</div>
            <div style="font-size:0.8rem; color:#b0a595; margin-bottom:8px;">Путь даёт постоянные бонусы. Сменить его можно раз в 7 дней.</div>
            ${(s.paths || []).map(function (p) {
                return `<div style="border:1px solid #4a3f35; border-radius:6px; padding:8px; margin-bottom:6px;">
                    <div style="display:flex; justify-content:space-between; gap:8px;">
                        <b style="color:#ffd276;">${specIcon(p)} ${esc(p.title)}</b>
                        <button class="btn-quest" style="font-size:0.7rem; padding:3px 8px;" onclick="DomainNet.chooseSpec('${p.id}')">Выбрать</button>
                    </div>
                    <div style="font-size:0.78rem; color:#b0a595;">${esc(p.desc)}</div>
                    <div style="font-size:0.75rem; color:#8fb3e0;">${(p.effects || []).map(esc).join(' · ')}</div>
                </div>`;
            }).join('')}
        `);
    }

    function bodyOverview() {
        const build = data.me.build;
        let html = '';

        if (build) {
            const at = new Date(build.finishesAt).getTime();
            const name = BUILDING_NAMES[build.buildingIdx] || 'Постройка';
            const icon = BUILDING_ICONS[build.buildingIdx] || '';
            html += card(`
                <div style="display:flex; justify-content:space-between; gap:8px; flex-wrap:wrap;">
                    <div>${icon} <b>${name}</b> → Ур. ${build.targetLevel}</div>
                    <div style="color:#ffd276; font-size:1.2rem;" data-finishes-at="${at}">${countdown(at - serverNow())}</div>
                </div>
                <div style="font-size:0.8rem; color:#aaa; margin:6px 0;">Помогли: ${build.helpCount}/${build.maxHelps} · каждая помощь ускоряет стройку</div>
                <button class="btn-quest" style="width:100%; font-size:0.8rem;" onclick="DomainNet.cancelBuild()">Отменить (вернёт 50% ресурсов)</button>
            `, '#c8b273');
        } else {
            const upgrades = (data.me.upgrades || []).map(function (u) {
                const label = u.maxed
                    ? `${BUILDING_ICONS[u.idx]} ${BUILDING_NAMES[u.idx]} ур.${u.level} · макс`
                    : `${BUILDING_ICONS[u.idx]} ${BUILDING_NAMES[u.idx]} ур.${u.level} · ${resIcon('wood')} ${u.costWood} ${resIcon('stone')} ${u.costStone} · ${Math.round(u.seconds / 60)} мин`;
                return `<button class="btn-quest" style="font-size:0.72rem; padding:6px 8px;" onclick="DomainNet.startBuild(${u.idx})" ${u.maxed ? 'disabled' : ''}>${label}</button>`;
            }).join(' ');
            html += card(`
                <div style="margin-bottom:8px; color:#fff;"><b>Очередь стройки свободна</b></div>
                <div style="display:flex; flex-wrap:wrap; gap:6px;">${upgrades}</div>
            `);
        }

        html += `<div style="display:flex; gap:8px; margin-bottom:10px;">
            <button class="btn-quest ${((Number((data.me.pending || {}).wood) || 0) + (Number((data.me.pending || {}).stone) || 0)) > 0 ? 'active' : 'disabled'}" style="flex:1; padding:8px;" onclick="DomainNet.collect()">Собрать ресурсы</button>
            <button class="btn-quest" style="flex:0 0 auto; padding:8px 12px;" onclick="DomainNet.refresh(true)">Обновить</button>
        </div>`;

        if (data.me.domain.legacy_imported === false) {
            html += `<div style="margin-bottom:12px;">
                <button class="btn-quest" style="width:100%; font-size:0.8rem;" onclick="DomainNet.importLegacy()">Перенести уровни локальной деревни (один раз)</button>
            </div>`;
        }

        html += specBlock();
        return html + eventsBlock();
    }

    // --- Соседи ---------------------------------------------------------

    function sortBtn(kind, label) {
        return `<button class="btn-quest ${data.neighborSort === kind ? 'active' : ''}" style="font-size:0.7rem; padding:4px 8px;" onclick="DomainNet.setNeighborSort('${kind}')">${label}</button>`;
    }

    function buildLine(b) {
        if (!b) return 'Очередь свободна';
        const at = new Date(b.finishesAt).getTime();
        return `${BUILDING_ICONS[b.buildingIdx] || ''} ${BUILDING_NAMES[b.buildingIdx] || 'Стройка'} → ур. ${b.targetLevel} · <span data-finishes-at="${at}">${countdown(at - serverNow())}</span> · помогли ${b.helpCount}/10`;
    }

    function neighborCard(n) {
        const canHelp = !!n.build_id && !n.already_helped && n.help_count < 10;
        const label = !n.build_id ? 'Не строит'
            : n.already_helped ? 'Уже помог'
            : n.help_count >= 10 ? 'Помощи достаточно'
            : 'Помочь';
        return card(`
            <div style="display:flex; justify-content:space-between; gap:8px; flex-wrap:wrap;">
                <div><b style="color:#ffd276;">${esc(n.nickname || 'Игрок')}</b> <span style="color:#aaa; font-size:0.8rem;">${esc(n.domain_name || 'Домен')}</span></div>
                <div style="color:#8fb3e0; font-size:0.8rem;">#${n.rank || '—'} · ${PRESTIGE_STAR} ${Number(n.prestige) || 0}</div>
            </div>
            <div style="font-size:0.8rem; color:#aaa; margin:4px 0;">
                ${n.build_id ? buildLine({ buildingIdx: n.building_idx, targetLevel: n.target_level, finishesAt: n.finishes_at, helpCount: n.help_count }) : 'Не строит'}
                ${n.helped_you ? ' · <span style="color:#8fbf7f;">помогал тебе</span>' : ''}
            </div>
            <div style="display:flex; gap:6px;">
                <button class="btn-quest" style="font-size:0.72rem; padding:5px 10px;" onclick="DomainNet.visitDomain('${n.domain_id}')">Осмотреть</button>
                ${n.build_id ? `<button class="btn-quest" style="font-size:0.72rem; padding:5px 10px;" onclick="DomainNet.helpBuild(${n.build_id})" ${canHelp ? '' : 'disabled'}>${label}</button>` : ''}
            </div>
        `);
    }

    function visitCard() {
        const v = data.visit;
        const d = v.domain;
        return card(`
            <div style="display:flex; justify-content:space-between; align-items:center;">
                <b style="color:#ffd276;">${esc(v.nickname || 'Игрок')}</b>
                <button class="btn-quest" style="font-size:0.7rem; padding:2px 8px;" onclick="DomainNet.closeVisit()">✕</button>
            </div>
            <div style="color:#aaa; font-size:0.8rem;">${esc(d.name || 'Домен')} · ${esc(d.title || '')} · #${d.rank || '—'}</div>
            <div style="color:#e0d7c7; font-size:0.85rem; margin:4px 0;">${esc(d.motto || 'Без девиза')}</div>
            <div style="font-size:0.8rem; color:#8fb3e0;">${buildLine(v.build)}</div>
            ${v.helpedYou ? '<div style="font-size:0.75rem; color:#8fbf7f; margin-top:4px;">Этот сосед уже помогал тебе.</div>' : ''}
        `, '#c8b273');
    }

    function bodyNeighbors() {
        const daily = data.me.daily || {};
        const dailyMax = (data.spec && data.spec.active && data.spec.active.dailyHelps) || 10;
        return `
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:8px;">
                <div style="font-size:0.8rem; color:#b0a595;">Помощь сегодня: <b style="color:#e0d7c7;">${daily.helpsGiven || 0}/${dailyMax}</b></div>
                <div style="display:flex; gap:4px;">${sortBtn('help', 'Помощь')}${sortBtn('top', 'Топ')}${sortBtn('active', 'Активные')}</div>
            </div>
            <div style="display:flex; gap:6px; margin-bottom:10px;">
                <input id="dn-search" value="${esc(data.search)}" placeholder="Ник соседа" style="flex:1; min-width:0; padding:7px 9px; background:#0e0d10; border:1px solid #4a3f35; color:#e0d7c7; border-radius:3px;" onkeydown="if(event.key==='Enter') DomainNet.searchNeighbors()">
                <button class="btn-quest" style="padding:6px 10px; font-size:0.8rem;" onclick="DomainNet.searchNeighbors()">Найти</button>
            </div>
            ${data.visit ? visitCard() : ''}
            ${(data.neighbors || []).map(neighborCard).join('') || empty('Никого нет. Попробуй другой фильтр или поиск.')}
        `;
    }

    // --- Рынок ----------------------------------------------------------

    function kindSelect(id, value) {
        return `<select id="${id}" style="flex:1; min-width:0; padding:7px 9px; background:#0e0d10; border:1px solid #4a3f35; color:#e0d7c7; border-radius:3px;">
            <option value="wood" ${value === 'wood' ? 'selected' : ''}>дерево</option>
            <option value="stone" ${value === 'stone' ? 'selected' : ''}>камень</option>
        </select>`;
    }

    function marketListing(l) {
        const at = new Date(l.expires_at).getTime();
        return card(`
            <div style="display:flex; justify-content:space-between; gap:8px; flex-wrap:wrap;">
                <div><b style="color:#ffd276;">${esc(l.seller_nickname || 'Игрок')}</b> <span style="color:#aaa; font-size:0.8rem;">${esc(l.seller_domain || '')}</span></div>
                <div style="color:#8fb3e0; font-size:0.75rem;">истекает через <span data-finishes-at="${at}">${countdown(at - serverNow())}</span></div>
            </div>
            <div style="margin:5px 0; font-size:0.95rem;">${resIcon(l.give_kind)} ${fmt(l.give_amount)} → ${resIcon(l.want_kind)} ${fmt(l.want_amount)}</div>
            <button class="btn-quest" style="font-size:0.72rem; padding:5px 10px;" onclick="DomainNet.buyListing(${l.id})">Купить</button>
        `);
    }

    function myListing(l) {
        const status = { open: 'открыт', done: 'продан', cancelled: 'отменён', expired: 'истёк' }[l.status] || l.status;
        const color = l.status === 'open' ? '#8fbf7f' : '#8a8a8a';
        return card(`
            <div style="display:flex; justify-content:space-between; gap:8px;">
                <span>${resIcon(l.give_kind)} ${fmt(l.give_amount)} → ${resIcon(l.want_kind)} ${fmt(l.want_amount)}</span>
                <span style="color:${color}; font-size:0.8rem;">${status}${l.buyer_nickname ? ' · ' + esc(l.buyer_nickname) : ''}</span>
            </div>
            ${l.status === 'open' ? `<button class="btn-quest" style="font-size:0.72rem; padding:4px 10px; margin-top:6px;" onclick="DomainNet.cancelListing(${l.id})">Снять с продажи</button>` : ''}
        `);
    }

    function bodyMarket() {
        const active = (data.spec && data.spec.active) || {};
        const fee = active.marketFeePct || 5;
        const hours = active.listingHours || 48;
        return `
            <div style="font-size:0.75rem; color:#b0a595; margin-bottom:8px;">Курс: 1 камень ≈ 1.5 дерева. Комиссия рынка ${fee}%, лот живёт ${hours} ${hoursWord(hours)}.</div>
            ${card(`
                <div style="display:flex; gap:6px; margin-bottom:6px;">${kindSelect('dn-give-kind', 'wood')}<input id="dn-give-amount" type="number" min="5" placeholder="Отдаю" style="flex:1; min-width:0; padding:7px 9px; background:#0e0d10; border:1px solid #4a3f35; color:#e0d7c7; border-radius:3px;"></div>
                <div style="display:flex; gap:6px; margin-bottom:6px;">${kindSelect('dn-want-kind', 'stone')}<input id="dn-want-amount" type="number" min="5" placeholder="Хочу" style="flex:1; min-width:0; padding:7px 9px; background:#0e0d10; border:1px solid #4a3f35; color:#e0d7c7; border-radius:3px;"></div>
                <button class="btn-quest" style="width:100%; font-size:0.8rem;" onclick="DomainNet.createListing()">Выставить лот</button>
            `)}
            <div style="color:#d4af37; font-weight:bold; margin:10px 0 6px;">Лоты</div>
            ${(data.market || []).map(marketListing).join('') || empty('Открытых лотов нет.')}
            <div style="color:#d4af37; font-weight:bold; margin:12px 0 6px;">Мои лоты</div>
            ${(data.mine || []).map(myListing).join('') || empty('Ты ещё ничего не выставлял.')}
        `;
    }

    // --- Проект ---------------------------------------------------------

    function progressBar(icon, value, goal, pct) {
        return `<div style="margin:6px 0;">
            <div style="display:flex; justify-content:space-between; font-size:0.8rem; color:#b0a595;">
                <span>${icon} ${fmt(value)} / ${fmt(goal)}</span><span>${pct}%</span>
            </div>
            <div style="height:8px; background:#0e0d10; border:1px solid #4a3f35; border-radius:4px; overflow:hidden;">
                <div style="height:100%; width:${pct}%; background:linear-gradient(90deg,#8b6914,#d4af37);"></div>
            </div>
        </div>`;
    }

    function bodyProject() {
        const p = data.project;
        if (!p) return empty('Нет активного проекта.');

        const wPct = Math.min(100, Math.round(100 * Number(p.fundedWood) / Math.max(1, Number(p.goalWood))));
        const sPct = Math.min(100, Math.round(100 * Number(p.fundedStone) / Math.max(1, Number(p.goalStone))));
        const at = new Date(p.endsAt).getTime();

        return `
            ${card(`
                <h4 style="color:#ffd276; margin:0 0 4px;">${esc(p.title)}</h4>
                <p style="font-size:0.85rem; color:#b0a595; margin:0 0 8px;">${esc(p.description || '')}</p>
                ${progressBar(resIcon('wood'), p.fundedWood, p.goalWood, wPct)}
                ${progressBar(resIcon('stone'), p.fundedStone, p.goalStone, sPct)}
                <div style="font-size:0.8rem; color:#8fb3e0;">До конца: <span data-finishes-at="${at}">${countdown(at - serverNow())}</span> · участников: ${p.contributors}</div>
                <div style="font-size:0.8rem; color:#b0a595; margin-top:4px;">Мой вклад: ${resIcon('wood')} ${fmt(p.myWood)} / ${resIcon('stone')} ${fmt(p.myStone)}</div>
                <div style="display:flex; gap:6px; margin-top:8px;">
                    <input id="dn-proj-wood" type="number" min="0" placeholder="Дерево" style="flex:1; min-width:0; padding:7px 9px; background:#0e0d10; border:1px solid #4a3f35; color:#e0d7c7; border-radius:3px;">
                    <input id="dn-proj-stone" type="number" min="0" placeholder="Камень" style="flex:1; min-width:0; padding:7px 9px; background:#0e0d10; border:1px solid #4a3f35; color:#e0d7c7; border-radius:3px;">
                    <button class="btn-quest" style="padding:6px 10px; font-size:0.8rem;" onclick="DomainNet.contributeProject()">Вложить</button>
                </div>
                <div style="display:flex; gap:6px; margin-top:6px;">
                    <button class="btn-quest" style="font-size:0.7rem; padding:4px 8px;" onclick="DomainNet.quickContribute(50, 0)">+50 ${resIcon('wood')}</button>
                    <button class="btn-quest" style="font-size:0.7rem; padding:4px 8px;" onclick="DomainNet.quickContribute(0, 50)">+50 ${resIcon('stone')}</button>
                </div>
            `, '#c8b273')}
            <div style="color:#d4af37; font-weight:bold; margin:10px 0 6px;">Вкладчики</div>
            ${(p.top || []).map(function (x, i) {
                return `<div style="display:flex; justify-content:space-between; font-size:0.82rem; padding:4px 0; border-bottom:1px solid rgba(90,110,156,0.25);">
                    <span>${i + 1}. <b style="color:#ffd276;">${esc(x.nickname || '')}</b> <span style="color:#aaa;">${esc(x.domain || '')}</span></span>
                    <span style="color:#8fb3e0;">${resIcon('wood')} ${fmt(x.wood)} · ${resIcon('stone')} ${fmt(x.stone)}</span>
                </div>`;
            }).join('') || empty('Пока никто не вложился.')}
        `;
    }

    // --- Рейтинг --------------------------------------------------------

    function seasonThemeBanner() {
        const t = data.seasonTheme;
        if (!t) return '';
        return card(`
            <div style="display:flex; justify-content:space-between; gap:8px;">
                <b style="color:#ffd276;">${seasonIcon(t)} ${esc(t.title || 'Сезон')}</b>
                <span style="font-size:0.75rem; color:#8fb3e0;">#${t.seasonId}</span>
            </div>
            <div style="font-size:0.8rem; color:#b0a595;">${esc(t.desc || '')}</div>
        `, '#c8b273');
    }

    function achievementsBlock() {
        const list = data.achievements || [];
        if (!list.length) return '';
        const done = list.filter(function (a) { return a.unlocked; }).length;
        return `<div style="color:#d4af37; font-weight:bold; margin:12px 0 6px;">Достижения <span style="color:#8fb3e0; font-size:0.8rem;">${done}/${list.length}</span></div>
            <div style="display:flex; flex-wrap:wrap; gap:6px;">
                ${list.map(function (a) {
                    return `<div title="${esc(a.desc)}" style="font-size:0.75rem; border:1px solid ${a.unlocked ? '#8b6914' : '#3a3a3a'}; background:${a.unlocked ? 'rgba(212,175,55,0.12)' : 'rgba(0,0,0,0.35)'}; color:${a.unlocked ? '#ffd276' : '#777'}; border-radius:10px; padding:3px 8px;">${achievementIcon(a)} ${esc(a.title)} <span style="color:#8fb3e0;">+${a.reward}</span></div>`;
                }).join('')}
            </div>`;
    }

    function cosmeticsBlock() {
        const c = data.cosmetics;
        if (!c) return '';
        const cur = c.current || {};
        function row(kind, list, current) {
            return `<div style="font-size:0.8rem; color:#b0a595; margin-top:6px;">${kind === 'crest' ? 'Герб' : 'Рамка'}</div>
                <div style="display:flex; flex-wrap:wrap; gap:5px;">
                    ${(list || []).map(function (x) {
                        const mark = kind === 'crest'
                            ? x.value
                            : `<span style="display:inline-block; width:10px; height:10px; border-radius:2px; background:${x.value};"></span>`;
                        return `<button class="btn-quest ${x.id === current ? 'active' : ''}" style="font-size:0.75rem; padding:3px 8px; ${x.unlocked ? '' : 'opacity:0.45;'}" onclick="DomainNet.setLook('${kind}','${x.id}')" ${x.unlocked ? '' : 'disabled'}>${mark} ${esc(x.label)}</button>`;
                    }).join('')}
                </div>`;
        }
        return `<div style="color:#d4af37; font-weight:bold; margin:12px 0 6px;">Вид домена</div>
            ${card(row('crest', c.crests, cur.crest) + row('frame', c.frames, cur.frame))}`;
    }

    function bodyRank() {
        const s = data.season;
        if (!s) return empty('Сезон загружается…');
        const at = new Date(s.season.endsAt).getTime();
        return seasonThemeBanner() + `
            ${card(`
                <div style="display:flex; justify-content:space-between; gap:8px; flex-wrap:wrap;">
                    <b style="color:#ffd276;">Сезон #${s.season.id}</b>
                    <span style="font-size:0.8rem; color:#8fb3e0;">до <span data-finishes-at="${at}">${countdown(at - serverNow())}</span></span>
                </div>
                <div style="font-size:0.85rem; color:#b0a595; margin-top:4px;">Моё место: <b style="color:#e0d7c7;">#${s.me.place || '—'}</b> · ${PRESTIGE_STAR} ${s.me.prestige || 0}</div>
            `)}
            <div style="color:#d4af37; font-weight:bold; margin:10px 0 6px;">Топ сезона</div>
            ${(s.top || []).map(function (x) {
                return `<div style="display:flex; justify-content:space-between; font-size:0.85rem; padding:5px 0; border-bottom:1px solid rgba(90,110,156,0.25);">
                    <span>${x.place}. <b style="color:#ffd276;">${esc(x.nickname || '')}</b> <span style="color:#aaa;">${esc(x.domain || '')}</span></span>
                    <span style="color:#8fb3e0;">${PRESTIGE_STAR} ${x.prestige}</span>
                </div>`;
            }).join('') || empty('Пока никого.')}
            <div style="color:#d4af37; font-weight:bold; margin:12px 0 6px;">Мои титулы</div>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
                ${(data.titles || []).map(function (t) {
                    return `<span style="font-size:0.75rem; color:#ffd276; background:rgba(212,175,55,0.12); border:1px solid #8b6914; border-radius:10px; padding:3px 8px;">${esc(t)}</span>`;
                }).join('') || '<span style="color:#b0a595; font-size:0.85rem;">Пока нет титулов.</span>'}
            </div>
            ${achievementsBlock()}
            ${cosmeticsBlock()}
            ${(s.last && s.last.length) ? `<div style="color:#d4af37; font-weight:bold; margin:12px 0 6px;">Прошлый сезон</div>` + s.last.map(function (x) {
                return `<div style="font-size:0.82rem; color:#b0a595; padding:3px 0;">${x.place}. ${esc(x.nickname || '')} · ${PRESTIGE_STAR} ${x.prestige} ${x.title ? '· ' + esc(x.title) : ''}</div>`;
            }).join('') : ''}
        `;
    }

    // --- Орден ----------------------------------------------------------

    function chatLog() {
        if (!data.orderMessages.length) {
            return '<div style="color:#777; font-size:0.8rem;">Сообщений пока нет.</div>';
        }
        return data.orderMessages.map(function (m) {
            return `<div style="font-size:0.82rem; padding:4px 0; border-bottom:1px solid rgba(90,110,156,0.2); color:${m.deleted ? '#777' : (m.mine ? '#bfe3ff' : '#e0d7c7')};">
                <b style="color:${m.mine ? '#8fb3e0' : '#ffd276'};">${esc(m.author_name || 'Игрок')}</b>:
                ${esc(m.body)}
                ${m.deleted ? '' : `<button class="btn-quest" style="font-size:0.6rem; padding:1px 5px; margin-left:4px;" onclick="DomainNet.deleteOrderMessage(${m.id})">✕</button>`}
            </div>`;
        }).join('');
    }

    function orderProjectBlock() {
        const p = data.orderProject;
        if (!p) return empty('Проект ордена недоступен.');
        const wPct = Math.min(100, Math.round(100 * Number(p.fundedWood) / Math.max(1, Number(p.goalWood))));
        const sPct = Math.min(100, Math.round(100 * Number(p.fundedStone) / Math.max(1, Number(p.goalStone))));
        return card(`
            <div style="color:#d4af37; font-weight:bold; margin-bottom:4px;">Проект ордена: ${esc(p.title)}</div>
            ${progressBar(resIcon('wood'), p.fundedWood, p.goalWood, wPct)}
            ${progressBar(resIcon('stone'), p.fundedStone, p.goalStone, sPct)}
            <div style="font-size:0.8rem; color:#b0a595;">Мой вклад: ${resIcon('wood')} ${fmt(p.myWood)} / ${resIcon('stone')} ${fmt(p.myStone)} · участников ${p.contributors}</div>
            <div style="display:flex; gap:6px; margin-top:6px;">
                <button class="btn-quest" style="font-size:0.7rem; padding:4px 8px;" onclick="DomainNet.contributeOrderProject(50, 0)">+50 ${resIcon('wood')}</button>
                <button class="btn-quest" style="font-size:0.7rem; padding:4px 8px;" onclick="DomainNet.contributeOrderProject(0, 50)">+50 ${resIcon('stone')}</button>
            </div>
        `);
    }

    function chatBlock() {
        return card(`
            <div style="color:#d4af37; font-weight:bold; margin-bottom:4px;">Чат ордена</div>
            <div id="dn-chat-log" style="max-height:220px; overflow-y:auto; margin-bottom:8px;">${chatLog()}</div>
            <div style="display:flex; gap:6px;">
                <input id="dn-chat-input" maxlength="280" placeholder="Сообщение" style="flex:1; min-width:0; padding:7px 9px; background:#0e0d10; border:1px solid #4a3f35; color:#e0d7c7; border-radius:3px;" onkeydown="if(event.key==='Enter') DomainNet.sendOrderMessage()">
                <button class="btn-quest" style="padding:6px 10px; font-size:0.8rem;" onclick="DomainNet.sendOrderMessage()">Отправить</button>
            </div>
        `);
    }

    function orderMemberBlock() {
        const o = data.order;
        const isLeader = o.myRole === 'leader';
        const others = (o.members || []).filter(function (m) { return m.domainId !== o.leaderDomainId; });

        let html = `<div style="display:flex; flex-wrap:wrap; gap:4px; margin-top:4px;">
            ${(o.members || []).map(function (m) {
                return `<span style="font-size:0.72rem; border:1px solid #4a3f35; border-radius:8px; padding:2px 6px; color:${m.role === 'leader' ? '#ffd276' : '#c8c8c8'};">${m.role === 'leader' ? '<img src="icons/arena_champion_crown.png" class="ui-icon" style="width:1em;height:1em;" alt=""> ' : ''}${esc(m.nickname || '')} ${m.prestige}</span>`;
            }).join('')}
        </div>`;

        if (isLeader && others.length) {
            html += `<div style="display:flex; gap:6px; margin-top:8px; flex-wrap:wrap;">
                <select id="dn-order-member" style="flex:1; min-width:0; padding:6px 8px; background:#0e0d10; border:1px solid #4a3f35; color:#e0d7c7; border-radius:3px;">
                    ${others.map(function (m) { return `<option value="${m.domainId}">${esc(m.nickname || '')}</option>`; }).join('')}
                </select>
                <button class="btn-quest" style="font-size:0.7rem; padding:4px 8px;" onclick="DomainNet.transferLeadership()">Лидерство</button>
                <button class="btn-quest" style="font-size:0.7rem; padding:4px 8px;" onclick="DomainNet.kickMember()">Исключить</button>
            </div>`;
        }

        if (isLeader) {
            html += `<div style="display:flex; gap:6px; margin-top:8px;">
                <input id="dn-invite-nick" placeholder="Ник игрока" style="flex:1; min-width:0; padding:7px 9px; background:#0e0d10; border:1px solid #4a3f35; color:#e0d7c7; border-radius:3px;">
                <button class="btn-quest" style="font-size:0.75rem; padding:5px 9px;" onclick="DomainNet.searchInvite()">Найти</button>
            </div>
            ${(data.orderSearch || []).map(function (x) {
                return `<div style="display:flex; justify-content:space-between; align-items:center; gap:6px; font-size:0.8rem; margin-top:4px;">
                    <span>${esc(x.nickname || '')} · ${esc(x.domain_name || '')}</span>
                    <button class="btn-quest" style="font-size:0.68rem; padding:3px 7px;" onclick="DomainNet.inviteMember('${x.domain_id}')">Пригласить</button>
                </div>`;
            }).join('')}`;
        }

        return html;
    }

    function orderCard() {
        const o = data.order;
        return card(`
            <div style="display:flex; justify-content:space-between; gap:8px; flex-wrap:wrap;">
                <div><b style="color:#ffd276; font-size:1.05rem;">${esc(o.name)}</b> <span style="color:#aaa; font-size:0.8rem;">${esc(o.motto || '')}</span></div>
                <div style="color:#8fb3e0; font-size:0.8rem;">Сила: ${fmt(o.score)} · ${o.memberCount}/10</div>
            </div>
            <div style="font-size:0.8rem; color:#b0a595; margin-top:4px;">Лидер: ${esc(o.leaderNickname || '')} · моя роль: ${o.myRole === 'leader' ? 'лидер' : 'участник'}</div>
            ${orderMemberBlock()}
            <div style="display:flex; gap:6px; margin-top:8px;">
                <button class="btn-quest" style="font-size:0.7rem; padding:4px 8px;" onclick="DomainNet.leaveOrder()">Покинуть орден</button>
                ${o.myRole === 'leader' ? `<button class="btn-quest" style="font-size:0.7rem; padding:4px 8px;" onclick="DomainNet.disbandOrder()">Распустить</button>` : ''}
            </div>
        `, '#c8b273');
    }

    function orderViewCard() {
        const o = data.orderView;
        return card(`
            <div style="display:flex; justify-content:space-between; align-items:center;">
                <b style="color:#ffd276;">${esc(o.name)}</b>
                <button class="btn-quest" style="font-size:0.7rem; padding:2px 8px;" onclick="DomainNet.closeOrderView()">✕</button>
            </div>
            <div style="font-size:0.8rem; color:#aaa;">${esc(o.motto || 'Без девиза')} · лидер ${esc(o.leaderNickname || '')} · ${o.memberCount}/10 · сила ${fmt(o.score)}</div>
            <div style="display:flex; flex-wrap:wrap; gap:4px; margin-top:4px;">
                ${(o.members || []).map(function (m) {
                    return `<span style="font-size:0.72rem; border:1px solid #4a3f35; border-radius:8px; padding:2px 6px; color:${m.role === 'leader' ? '#ffd276' : '#c8c8c8'};">${m.role === 'leader' ? '' : ''}${esc(m.nickname || '')}</span>`;
                }).join('')}
            </div>
            ${o.invited ? '<div style="color:#8fbf7f; font-size:0.8rem; margin-top:4px;">Тебя пригласили в этот орден.</div>' : ''}
        `, '#c8b273');
    }

    function bodyOrder() {
        if (data.order) {
            return orderCard() + orderProjectBlock() + chatBlock();
        }

        let html = '';

        if ((data.orderInvites || []).length) {
            html += '<div style="color:#d4af37; font-weight:bold; margin:0 0 6px;">Приглашения</div>';
            html += data.orderInvites.map(function (inv) {
                return card(`
                    <div style="font-size:0.85rem;">Орден <b style="color:#ffd276;">${esc(inv.name)}</b> приглашает тебя${inv.from_nickname ? ' · от ' + esc(inv.from_nickname) : ''}</div>
                    <div style="display:flex; gap:6px; margin-top:6px;">
                        <button class="btn-quest" style="font-size:0.72rem; padding:4px 10px;" onclick="DomainNet.acceptInvite(${inv.order_id})">Принять</button>
                        <button class="btn-quest" style="font-size:0.72rem; padding:4px 10px;" onclick="DomainNet.declineInvite(${inv.order_id})">Отклонить</button>
                    </div>
                `);
            }).join('');
        }

        html += card(`
            <div style="color:#d4af37; font-weight:bold; margin-bottom:6px;">Основать орден</div>
            <input id="dn-order-name" maxlength="24" placeholder="Имя ордена" style="width:100%; box-sizing:border-box; padding:7px 9px; margin-bottom:6px; background:#0e0d10; border:1px solid #4a3f35; color:#e0d7c7; border-radius:3px;">
            <input id="dn-order-motto" maxlength="80" placeholder="Девиз (необязательно)" style="width:100%; box-sizing:border-box; padding:7px 9px; margin-bottom:6px; background:#0e0d10; border:1px solid #4a3f35; color:#e0d7c7; border-radius:3px;">
            <button class="btn-quest" style="width:100%; font-size:0.8rem;" onclick="DomainNet.createOrder()">Основать</button>
        `);

        if (data.orderView) html += orderViewCard();

        html += '<div style="color:#d4af37; font-weight:bold; margin:10px 0 6px;">Ордена</div>';
        html += (data.orderList || []).map(function (o) {
            return card(`
                <div style="display:flex; justify-content:space-between; gap:8px;">
                    <div><b style="color:#ffd276;">#${o.rank} ${esc(o.name)}</b> <span style="color:#aaa; font-size:0.8rem;">${esc(o.motto || '')}</span></div>
                    <div style="color:#8fb3e0; font-size:0.8rem;">${o.member_count}/10 · сила ${fmt(o.score)}</div>
                </div>
                <div style="font-size:0.78rem; color:#b0a595;">Лидер: ${esc(o.leader_nickname || '')}</div>
                <button class="btn-quest" style="font-size:0.7rem; padding:4px 8px; margin-top:5px;" onclick="DomainNet.viewOrder(${o.order_id})">Осмотреть</button>
            `);
        }).join('') || empty('Орденов пока нет. Стань первым.');

        return html;
    }

    function body() {
        if (data.tab === 'neighbors') return bodyNeighbors();
        if (data.tab === 'order') return bodyOrder();
        if (data.tab === 'market') return bodyMarket();
        if (data.tab === 'project') return bodyProject();
        if (data.tab === 'rank') return bodyRank();
        return bodyOverview();
    }

    function renderSignedOut(el) {
        el.innerHTML = `
            <div class="sub-header">Общий мир</div>
            ${card(`
                <div style="text-align:center; color:#b0a595; font-size:0.9rem;">
                    Войди в профиль, чтобы построить общий домен, помогать соседям и попасть в рейтинг.
                    <div style="margin-top:10px;">
                        <button class="btn-quest" style="font-size:0.85rem;" onclick="DomainNet.openProfile()">Открыть профиль</button>
                    </div>
                </div>
            `)}`;
    }

    function render() {
        const el = panel();
        if (!el) return;

        if (!signedIn()) {
            renderSignedOut(el);
            return;
        }

        if (!data.me) {
            el.innerHTML = '<div class="sub-header">Общий мир</div>' + empty('Домен загружается…');
            return;
        }

        el.innerHTML = header() + tabsBar() + body();
        ensureTicker();
    }

    // --- Действия -------------------------------------------------------

    DomainNet.openProfile = function () {
        // MainMenu объявлен через const — в window его нет; берём по имени.
        const menu = (typeof MainMenu !== 'undefined') ? MainMenu : window.MainMenu;
        const modal = document.getElementById('menu-settings-modal');
        // В игре #main-menu-screen скрыт, а модалка лежит внутри него —
        // переносим её в body, чтобы профиль открывался и из хаба.
        if (modal && modal.parentNode !== document.body) {
            document.body.appendChild(modal);
            modal.style.position = 'fixed';
            modal.style.zIndex = '100000';
        }
        if (menu && typeof menu.openSettings === 'function') menu.openSettings();
    };

    DomainNet.refresh = async function (manual) {
        if (!signedIn()) {
            render();
            return;
        }
        if (loading) return;
        loading = true;
        try {
            await refreshCore();
        } catch (e) {
            if (!data.me) data.me = readCache();
            if (manual) alertError(e);
        } finally {
            loading = false;
            if (manual || !isTyping()) render();
        }
    };

    DomainNet.setTab = function (tab) {
        data.tab = tab;
        data.visit = null;
        render();
        const jobs = [];
        if (tab === 'order' && !data.orderLoaded) jobs.push(loadOrder());
        if (tab === 'market' && !data.marketLoaded) jobs.push(loadMarket());
        if (tab === 'project' && !data.projectLoaded) jobs.push(loadProject());
        if (tab === 'rank' && !data.seasonLoaded) jobs.push(loadSeason());
        if (jobs.length) Promise.allSettled(jobs).then(render);
    };

    DomainNet.collect = function () {
        return run(async function () {
            applyPayload(await rpc('collect_domain'));
            await loadNeighbors();
        });
    };

    DomainNet.startBuild = function (idx) {
        return run(async function () {
            applyPayload(await rpc('start_build', { p_idx: Number(idx) }));
            await loadNeighbors();
        });
    };

    DomainNet.cancelBuild = function () {
        return run(async function () {
            applyPayload(await rpc('cancel_build'));
            await loadNeighbors();
        });
    };

    DomainNet.helpBuild = function (buildId) {
        return run(async function () {
            await rpc('help_build', { p_build: Number(buildId) });
            await pullState();
            await Promise.allSettled([loadNeighbors(), loadEvents()]);
            if (typeof showLootAlert === 'function') {
                showLootAlert('<b>Помощь отправлена!</b><br><small>Стройка ускорится, а сосед увидит твою помощь.</small>');
            }
        });
    };

    DomainNet.markEvents = function () {
        return run(async function () {
            await rpc('mark_events_read');
            await loadEvents();
        });
    };

    DomainNet.setNeighborSort = function (sort) {
        data.neighborSort = sort;
        return run(loadNeighbors);
    };

    DomainNet.searchNeighbors = function () {
        const input = document.getElementById('dn-search');
        data.search = input ? input.value.trim() : '';
        return run(async function () {
            data.neighbors = data.search
                ? ((await rpc('domain_find', { p_nick: data.search })) || [])
                : ((await rpc('domain_list', { p_sort: data.neighborSort, p_limit: 12 })) || []);
        });
    };

    DomainNet.visitDomain = function (domainId) {
        return run(async function () {
            data.visit = await rpc('domain_view', { p_target: domainId });
        });
    };

    DomainNet.closeVisit = function () {
        data.visit = null;
        render();
    };

    DomainNet.importLegacy = function () {
        return run(async function () {
            const levels = (typeof window.villageLevels === 'function') ? window.villageLevels() : [0, 0, 0, 0, 0];
            applyPayload(await rpc('import_legacy_domain', { p_levels: levels.join(',') }));
            await loadNeighbors();
        });
    };

    DomainNet.chooseSpec = function (spec) {
        return run(async function () {
            applyPayload(await rpc('choose_specialization', { p_spec: spec }));
            await loadSpec();
        });
    };

    DomainNet.setLook = function (kind, id) {
        return run(async function () {
            const body = kind === 'crest' ? { p_crest: id } : { p_frame: id };
            applyPayload(await rpc('set_domain_look', body));
            data.cosmetics = await rpc('pull_cosmetics');
        });
    };

    DomainNet.createOrder = function () {
        const name = ((document.getElementById('dn-order-name') || {}).value || '').trim();
        const motto = ((document.getElementById('dn-order-motto') || {}).value || '').trim();
        return run(async function () {
            await rpc('order_create', { p_name: name, p_motto: motto || null });
            await loadOrder();
        });
    };

    DomainNet.acceptInvite = function (orderId) {
        return run(async function () {
            await rpc('order_accept', { p_order: Number(orderId) });
            await loadOrder();
        });
    };

    DomainNet.declineInvite = function (orderId) {
        return run(async function () {
            await rpc('order_decline', { p_order: Number(orderId) });
            await loadOrder();
        });
    };

    DomainNet.viewOrder = function (orderId) {
        return run(async function () {
            data.orderView = await rpc('order_view', { p_order: Number(orderId) });
        });
    };

    DomainNet.closeOrderView = function () {
        data.orderView = null;
        render();
    };

    DomainNet.searchInvite = function () {
        const nick = ((document.getElementById('dn-invite-nick') || {}).value || '').trim();
        return run(async function () {
            data.orderSearch = nick ? ((await rpc('domain_find', { p_nick: nick })) || []) : [];
        });
    };

    DomainNet.inviteMember = function (domainId) {
        return run(async function () {
            await rpc('order_invite', { p_domain: domainId });
            data.orderSearch = [];
        });
    };

    function memberSelectValue() {
        const el = document.getElementById('dn-order-member');
        return el ? el.value : '';
    }

    DomainNet.transferLeadership = function () {
        const target = memberSelectValue();
        if (!target) return;
        return run(async function () {
            await rpc('order_transfer', { p_domain: target });
            await loadOrder();
        });
    };

    DomainNet.kickMember = function () {
        const target = memberSelectValue();
        if (!target) return;
        return run(async function () {
            await rpc('order_kick', { p_domain: target });
            await loadOrder();
        });
    };

    DomainNet.leaveOrder = function () {
        return run(async function () {
            await rpc('order_leave');
            data.order = null;
            await loadOrder();
        });
    };

    DomainNet.disbandOrder = function () {
        return run(async function () {
            await rpc('order_disband');
            data.order = null;
            await loadOrder();
        });
    };

    DomainNet.sendOrderMessage = function () {
        const input = document.getElementById('dn-chat-input');
        const text = input ? input.value.trim() : '';
        if (!text) return;
        return run(async function () {
            await rpc('order_send', { p_text: text });
            await refreshChat();
        });
    };

    DomainNet.deleteOrderMessage = function (messageId) {
        return run(async function () {
            await rpc('order_delete_message', { p_message: Number(messageId) });
            await refreshChat();
        });
    };

    DomainNet.contributeOrderProject = function (wood, stone) {
        return run(async function () {
            applyPayload(await rpc('contribute_order_project', { p_wood: Number(wood) || 0, p_stone: Number(stone) || 0 }));
            data.orderProject = await rpc('pull_order_project');
        });
    };

    DomainNet.createListing = function () {
        const giveKind = (document.getElementById('dn-give-kind') || {}).value;
        const giveAmount = Number((document.getElementById('dn-give-amount') || {}).value);
        const wantKind = (document.getElementById('dn-want-kind') || {}).value;
        const wantAmount = Number((document.getElementById('dn-want-amount') || {}).value);
        return run(async function () {
            applyPayload(await rpc('market_create', {
                p_give_kind: giveKind,
                p_give_amount: giveAmount,
                p_want_kind: wantKind,
                p_want_amount: wantAmount
            }));
            await loadMarket();
        });
    };

    DomainNet.buyListing = function (listingId) {
        return run(async function () {
            applyPayload(await rpc('market_buy', { p_listing: Number(listingId) }));
            await loadMarket();
        });
    };

    DomainNet.cancelListing = function (listingId) {
        return run(async function () {
            applyPayload(await rpc('market_cancel', { p_listing: Number(listingId) }));
            await loadMarket();
        });
    };

    DomainNet.contributeProject = function () {
        const wood = Number((document.getElementById('dn-proj-wood') || {}).value) || 0;
        const stone = Number((document.getElementById('dn-proj-stone') || {}).value) || 0;
        return DomainNet.quickContribute(wood, stone);
    };

    DomainNet.quickContribute = function (wood, stone) {
        return run(async function () {
            applyPayload(await rpc('contribute_project', { p_wood: Number(wood) || 0, p_stone: Number(stone) || 0 }));
            await loadProject();
        });
    };

    // Вызывается из renderDomain() после перерисовки вкладки.
    DomainNet.onDomainRender = function () {
        if (!panel()) return;
        ensureTicker();

        if (!signedIn()) {
            render();
            return;
        }

        if (!data.me) {
            data.me = readCache();
            if (data.me) syncClock(data.me);
        }
        render();

        if (!loading && Date.now() - lastPullAt > 15000) {
            DomainNet.refresh(false);
        }
    };
})();
