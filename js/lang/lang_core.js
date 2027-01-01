/**
 * ЯДРО ЛОКАЛИЗАЦИИ — переключение языка, словарь строк, fallback.
 * Архитектура: строки диалогов постепенно мигрируют из инлайн-кода
 * в словари lang/ru.js + lang/en.js. Пока мигрированы только UI-метки.
 * Диалоги переводятся в следующей сессии (глоссарий готов).
 * (04.10)
 */
(function () {

    const LANG_KEY = (window.__saveKeyPrefix || '') + 'izbavlenieLang';

    window.GameLang = window.GameLang || {};

    // Текущий язык ('ru' | 'en'), persisted в localStorage.
    // __forceLang (демка: только ru, en.js не грузится) блокирует выбор языка.
    let _lang = 'ru';
    if (!window.__forceLang) { try { _lang = localStorage.getItem(LANG_KEY) || 'ru'; } catch (e) {} }
    if (typeof document !== 'undefined' && document.documentElement) document.documentElement.lang = _lang;

    // Переключение языка (вызывается из настроек)
    window.GameLang.setLang = function (lang) {
        if (lang !== 'ru' && lang !== 'en') return;
        if (window.__forceLang && lang !== window.__forceLang) return;
        _lang = lang;
        try { localStorage.setItem(LANG_KEY, lang); } catch (e) {}
        if (document.documentElement) document.documentElement.lang = lang;
        if (typeof window.GameLang.applyToDom === 'function') window.GameLang.applyToDom(document);
        if (typeof updateMainCards === 'function') updateMainCards();
        if (typeof updateResourceUI === 'function') updateResourceUI();
        if (typeof updateStatsUI === 'function') updateStatsUI();
        // Перевод заменяет текст в DOM необратимо (обратно на русский не восстановить),
        // поэтому после смены языка перезагружаем страницу: выбор сохранён в localStorage.
        if (typeof location !== 'undefined' && typeof location.reload === 'function') location.reload();
    };

    // Текущий язык
    window.GameLang.getLang = function () { return _lang; };

    // Словари строк: lang/ru.js и lang/en.js регистрируют переводы здесь.
    window.GameLang.strings = window.GameLang.strings || { ru: {}, en: {} };
    window.GameLang.registerDictionary = function (lang, dict) {
        if (lang !== 'ru' && lang !== 'en') return;
        window.GameLang.strings[lang] = Object.assign(window.GameLang.strings[lang] || {}, dict || {});
    };

    // Применяет переводы к разметке: data-i18n (текст), data-i18n-title, data-i18n-aria.
    window.GameLang.applyToDom = function (root) {
        const scope = root || document;
        const tr = window.GameLang.t;
        scope.querySelectorAll('[data-i18n]').forEach(function (el) {
            const key = el.getAttribute('data-i18n');
            const val = tr(key);
            if (val !== key) el.textContent = val;
        });
        scope.querySelectorAll('[data-i18n-title]').forEach(function (el) {
            const key = el.getAttribute('data-i18n-title');
            const val = tr(key);
            if (val !== key) el.title = val;
        });
        scope.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
            const key = el.getAttribute('data-i18n-aria');
            const val = tr(key);
            if (val !== key) el.setAttribute('aria-label', val);
        });
    };

    /**
     * Перевод по ключу. Ищет в диалоговых словарях (когда будут), потом
     * в глоссарии. Fallback — русский оригинал.
     * @param {string} key — ключ типа 'char.galdik' или 'ui.btn.enter'
     * @returns {string} — текст на текущем языке
     */
    window.GameLang.t = function (key) {
        // Диалоговые словари (будут добавлены в lang/dialogs_ru.js + en.js)
        const dicts = window.GameLang.strings;
        if (dicts && dicts[_lang] && dicts[_lang][key] !== undefined) return dicts[_lang][key];
        if (dicts && dicts.ru && dicts.ru[key] !== undefined) return dicts.ru[key]; // fallback на русский
        // Глоссарий (имена и термины)
        const gl = window.GameLang.glossary;
        if (gl && gl[key]) return gl[key][_lang] || gl[key].ru;
        // Ключ не найден — возвращаем сам ключ (отладка)
        return key;
    };

    /**
     * Перевод строки с fallback: если перевод не найден — возвращает русский текст.
     * Удобно для постепенной миграции: оборачиваешь строку, а ключ генерируешь из контекста.
     * @param {string} ruText — русский оригинал
     * @param {string} key — ключ словаря
     * @returns {string}
     */
    window.GameLang.tr = function (ruText, key) {
        if (_lang === 'ru') return ruText;
        const dicts = window.GameLang.strings;
        if (dicts && dicts.en && key && dicts.en[key] !== undefined) return dicts.en[key];
        return ruText; // fallback: русский оригинал
    };

    // --- Фразовый слой для динамических карточек и тостов -------------------
    // Шаблоны пока не переводим: точные русские фразы заменяются по словарю.
    window.GameLang.phrases = window.GameLang.phrases || { en: {} };
    window.GameLang.registerPhrases = function (lang, map) {
        if (lang !== 'en' || !map) return;
        const out = {};
        Object.keys(map).forEach(function (k) {
            // Ключи из исходников могут содержать экранирование (\", \n) — приводим к реальному тексту.
            const nk = k.replace(/\\"/g, '"').replace(/\\'/g, "'").replace(/\\n/g, '\n');
            out[nk] = map[k];
        });
        Object.assign(window.GameLang.phrases.en, out);
    };

    // Dev-режим: сообщает о русских строках, которые не удалось перевести.
    const _untranslatedSeen = {};
    function _reportUntranslated(text) {
        if (!window.__isDevRuntime || _lang !== 'en' || !text) return;
        if (!/[А-Яа-яЁё]/.test(text)) return;
        const key = text.trim().slice(0, 200);
        if (!key || _untranslatedSeen[key]) return;
        _untranslatedSeen[key] = true;
        console.warn('[i18n] untranslated:', key);
    }

    window.GameLang.localizeDom = function (root) {
        if (_lang !== 'en') return;
        const scope = root || document;
        const map = window.GameLang.phrases.en;
        if (!scope || !map) return;
        const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT, null);
        const nodes = [];
        let n;
        while ((n = walker.nextNode())) nodes.push(n);
        nodes.forEach(function (node) {
            const raw = node.nodeValue;
            const key = raw.trim();
            if (!key) return;
            // Точный словарь, затем шаблоны с подстановками («Купить за 50»).
            let tr = map[key];
            if (tr === undefined) tr = window.GameLang.phrase(key);
            if (tr === undefined || tr === key) { _reportUntranslated(key); return; }
            const lead = raw.match(/^\s*/)[0];
            const tail = raw.match(/\s*$/)[0];
            node.nodeValue = lead + tr + tail;
        });
    };

    window.GameLang.localizeHtml = function (html) {
        if (_lang !== 'en' || typeof html !== 'string') return html;
        const map = window.GameLang.phrases.en;
        // Только длинные фразы: короткие слова (день, ночь) опасны как подстроки.
        const keys = Object.keys(map).filter(function (k) { return k.length >= 10; }).sort(function (a, b) { return b.length - a.length; });
        let out = html;
        keys.forEach(function (k) { if (out.indexOf(k) !== -1) out = out.split(k).join(map[k]); });
        // Если подстрочных замен не было, пробуем шаблон с подстановками.
        if (out === html) return window.GameLang.phrase(html);
        return out;
    };

    // Шаблоны с подстановками ${name}: точное совпадение для них невозможно.
    const _templates = { en: [] };
    window.GameLang.registerTemplate = function (lang, ruTpl, enTpl) {
        if (lang !== 'en' || typeof ruTpl !== 'string' || typeof enTpl !== 'string') return;
        // Поддерживаются оба стиля подстановок: ${name} и {name}.
        const names = [];
        let src = '^', srcLax = '^';
        let last = 0;
        let i = 0;
        while (i < ruTpl.length) {
            if (ruTpl[i] === '$' && ruTpl[i + 1] === '{') {
                let k = i + 2, depth = 1;
                while (k < ruTpl.length && depth > 0) {
                    if (ruTpl[k] === '{') depth++;
                    else if (ruTpl[k] === '}') depth--;
                    k++;
                }
                if (depth === 0) {
                    const lit = ruTpl.slice(last, i).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                    src += lit;
                    srcLax += lit;
                    names.push(ruTpl.slice(i + 2, k - 1));
                    src += '(.+?)';
                    srcLax += '(.*?)';
                    last = k;
                    i = k;
                    continue;
                }
            } else if (ruTpl[i] === '{') {
                const k = ruTpl.indexOf('}', i + 1);
                if (k !== -1) {
                    const lit = ruTpl.slice(last, i).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                    src += lit;
                    srcLax += lit;
                    names.push(ruTpl.slice(i + 1, k));
                    src += '(.+?)';
                    srcLax += '(.*?)';
                    last = k + 1;
                    i = k + 1;
                    continue;
                }
            }
            i++;
        }
        const tail = ruTpl.slice(last).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$';
        src += tail;
        srcLax += tail;
        // Сначала строгий проход (непустые захваты), затем запасной с пустыми
        // захватами: так широкие шаблоны не перехватывают строку раньше точных.
        _templates.en.push({ re: new RegExp(src, 's'), reLax: new RegExp(srcLax, 's'), names: names, en: enTpl });
    };

    // Перевод одной строки по фразовому словарю (для диалогов и тостов).
    // depth защищает от рекурсии, когда одно подставленное значение
    // само раскрывается другим шаблоном (например, «· День 2»).
    function _phrase(ruText, depth) {
        if (_lang !== 'en' || typeof ruText !== 'string') return ruText;
        const map = window.GameLang.phrases.en;
        if (map && map[ruText] !== undefined) return map[ruText];
        if (depth > 3) return ruText;
        for (let pass = 0; pass < 2; pass++) {
            for (let i = 0; i < _templates.en.length; i++) {
                const t = _templates.en[i];
                const m = (pass === 0 ? t.re : t.reLax).exec(ruText);
                if (m) {
                    let out = t.en;
                    t.names.forEach(function (n, j) {
                        const val = _phrase(m[j + 1], depth + 1);
                        out = out.split('${' + n + '}').join(val).split('{' + n + '}').join(val);
                    });
                    return out;
                }
            }
        }
        return ruText;
    }
    window.GameLang.phrase = function (ruText) { return _phrase(ruText, 0); };

    // Переводит элемент целиком: сначала пытается совпасть по innerHTML
    // (сохраняет разметку вроде <i>/<b>), затем рекурсивно обходит детей.
    window.GameLang.localizeElement = function (root) {
        if (_lang !== 'en' || !root) return;
        const map = window.GameLang.phrases.en;
        if (!map) return;
        const walk = function (el) {
            if (!el || el.nodeType !== 1) return;
            const key = el.innerHTML.trim();
            if (key && map[key] !== undefined) { el.innerHTML = map[key]; return; }
            // Лист без разметки: пробуем шаблоны с подстановками.
            if (el.children.length === 0 && key) {
                const translated = window.GameLang.phrase(key);
                if (translated !== key) { el.textContent = translated; return; }
                _reportUntranslated(key);
            }
            // Подписи в атрибутах (alt/title/placeholder/aria-label) тоже видны игроку.
            ['title', 'placeholder', 'alt', 'aria-label'].forEach(function (attr) {
                const v = el.getAttribute(attr);
                if (!v) return;
                const tv = map[v.trim()];
                if (tv !== undefined) el.setAttribute(attr, tv);
            });
            for (let i = 0; i < el.children.length; i++) walk(el.children[i]);
        };
        walk(root);
    };

    // Оборачиваем динамические рендеры после загрузки всех скриптов.
    document.addEventListener('DOMContentLoaded', function () {
        if (typeof window.updateMainCards === 'function') {
            const __cards = window.updateMainCards;
            window.updateMainCards = function () {
                const res = __cards.apply(this, arguments);
                window.GameLang.localizeDom(document.getElementById('game-hub'));
                return res;
            };
        }
        if (typeof window.showLootAlert === 'function') {
            const __alert = window.showLootAlert;
            window.showLootAlert = function (msg) {
                const args = Array.prototype.slice.call(arguments);
                args[0] = window.GameLang.localizeHtml(msg);
                return __alert.apply(this, args);
            };
        }
        if (typeof window.logBattle === 'function') {
            const __log = window.logBattle;
            window.logBattle = function (text) {
                const args = Array.prototype.slice.call(arguments);
                if (typeof text === 'string') args[0] = window.GameLang.localizeHtml(window.GameLang.phrase(text));
                return __log.apply(this, args);
            };
        }

        // Диалоги и книжные катсцены пишут текст напрямую в DOM (глава 1 и др.),
        // поэтому переводим их по факту изменения, не трогая сюжетные файлы.
        ['dialogue-screen', 'story-container', 'main-menu-screen', 'game-hub', 'loot-alert', 'atlas-toast', 'quest-toast', 'final-screen', 'name-screen', 'class-screen', 'black-screen-ending', 'gothic-confirm-modal', 'avatar-selector-modal', 'crystal-comm-modal', 'arena-shop-modal', 'res-shop-overlay', 'battle-intro-overlay', 'act3-failed-overlay', 'act3-flood-overlay'].forEach(function (id) {
            const el = document.getElementById(id);
            if (!el || typeof MutationObserver === 'undefined') return;
            let scheduled = false;
            const obs = new MutationObserver(function () {
                if (scheduled) return;
                scheduled = true;
                setTimeout(function () { scheduled = false; window.GameLang.localizeElement(el); window.GameLang.localizeDom(el); }, 0);
            });
            obs.observe(el, { childList: true, subtree: true, characterData: true });
        });

        // Модалки (магазин арены, выбор аватара, кристалл связи и др.) создаются
        // динамически уже после старта, поэтому фиксированный список их не ловит.
        // Наблюдаем body и переводим только новые поддеревья.
        if (typeof MutationObserver !== 'undefined') {
            const bodyObs = new MutationObserver(function (muts) {
                if (_lang !== 'en') return;
                const roots = [];
                muts.forEach(function (m) {
                    m.addedNodes.forEach(function (n) {
                        if (n.nodeType === 1) roots.push(n);
                        else if (n.nodeType === 3 && n.parentElement) roots.push(n.parentElement);
                    });
                });
                roots.filter(function (r, i) { return roots.indexOf(r) === i; }).forEach(function (root) {
                    if (!root.isConnected) return;
                    window.GameLang.localizeElement(root);
                    window.GameLang.localizeDom(root);
                });
            });
            bodyObs.observe(document.body, { childList: true, subtree: true });
        }

        // Статичная разметка не мутирует, поэтому при старте на английском
        // переводим уже отрисованные экраны один раз.
        if (_lang === 'en') {
            ['dialogue-screen', 'story-container', 'main-menu-screen', 'game-hub', 'loot-alert', 'atlas-toast', 'quest-toast', 'final-screen', 'name-screen', 'class-screen', 'black-screen-ending', 'gothic-confirm-modal', 'avatar-selector-modal', 'crystal-comm-modal', 'arena-shop-modal', 'res-shop-overlay', 'battle-intro-overlay', 'act3-failed-overlay', 'act3-flood-overlay'].forEach(function (id) {
                const el = document.getElementById(id);
                if (!el) return;
                window.GameLang.localizeElement(el);
                window.GameLang.localizeDom(el);
            });
        }
    });

    // Первичная локализация разметки после загрузки DOM.
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function () { window.GameLang.applyToDom(document); });
    } else {
        window.GameLang.applyToDom(document);
    }

})();
