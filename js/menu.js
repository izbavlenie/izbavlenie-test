// ==========================================
// ЛОГИКА ГЛАВНОГО МЕНЮ (js/menu.js)
// ==========================================

// Вводный эпизод «Сон» временно заперт: при «Новой игре» сразу открывается
// пролог-книга, как раньше. Код эпизода не удалён — чтобы вернуть, поставь false.
// Демо-сборка (window.__isDemo) не затрагивается — там эпизод и есть игра.
const INTRO_EPISODE_LOCKED = true;
function introEpisodeLocked() {
    return INTRO_EPISODE_LOCKED && !window.__isDemo;
}

const MainMenu = {
    SETTINGS_KEY: 'game_audio_settings',
    menuDismissedByAction: false,
    SHOW_LOCKED_CHAPTER_TITLES: false,
    chaptersIndex: 0,
    chaptersData: null,

    audioConfig: {
        music: 60,
        sfx: 80
    },

    particlesAnimId: null,

    init() {
        this.loadAudioSettings();
        this.refreshSaveStatus();
        this.initMenuMusic();
        this.initEmberParticles();
        this.bindEvents();
    },

    // Музыка главного меню. Пробуем сразу (если браузер разрешает автозапуск),
    // а если он ждёт жест игрока — запускаем с первого клика/клавиши, пока меню
    // открыто. После старта игры меню скрыто, обработчики снимаются.
    initMenuMusic() {
        const events = ['pointerdown', 'keydown', 'touchstart'];
        const attempt = () => {
            const menu = document.getElementById('main-menu-screen');
            if (!menu || menu.style.display === 'none' || menu.style.opacity === '0') return;
            if (window.activeCutscene) return;
            if (!window.AudioController) return;
            window.AudioController.play('bgm-menu-1', false);
            const track = window.AudioController.currentTrack;
            if (track && track.id === 'bgm-menu-1' && !track.paused) {
                events.forEach(ev => document.removeEventListener(ev, attempt, true));
            }
        };
        events.forEach(ev => document.addEventListener(ev, attempt, true));
        attempt();
    },

    bindEvents() {
        const modal = document.getElementById('menu-settings-modal');
        if (modal) {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) this.closeSettings();
            });
        }

        // Быстрая кнопка музыки: иконка и подсказка следуют за состоянием AudioController
        const soundOnSvg = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
        const soundOffSvg = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16.5 9.5l5 5m0-5l-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
        const soundBtn = document.getElementById('menu-sound-toggle');
        if (soundBtn) {
            const syncSound = () => {
                const muted = !!(window.AudioController && window.AudioController.isMuted);
                soundBtn.innerHTML = muted ? soundOffSvg : soundOnSvg;
                soundBtn.classList.toggle('is-muted', muted);
                soundBtn.title = MainMenu.tr(muted ? 'Включить музыку' : 'Выключить музыку');
                soundBtn.setAttribute('aria-label', soundBtn.title);
            };
            soundBtn.addEventListener('click', () => {
                if (!window.AudioController) return;
                window.AudioController.toggleMute();
                syncSound();
            });
            syncSound();
        }

        // Быстрая кнопка полноэкранного режима
        const fullscreenOnSvg = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
        const fullscreenOffSvg = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
        const fullscreenBtn = document.getElementById('menu-fullscreen-toggle');
        if (fullscreenBtn) {
            const syncFullscreen = () => {
                const active = !!document.fullscreenElement;
                fullscreenBtn.innerHTML = active ? fullscreenOffSvg : fullscreenOnSvg;
                fullscreenBtn.classList.toggle('is-active', active);
                fullscreenBtn.title = MainMenu.tr(active ? 'Выйти из полноэкранного режима' : 'Полноэкранный режим');
                fullscreenBtn.setAttribute('aria-label', fullscreenBtn.title);
            };
            fullscreenBtn.addEventListener('click', () => {
                if (document.fullscreenElement) {
                    if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
                } else if (document.documentElement.requestFullscreen) {
                    document.documentElement.requestFullscreen().catch(() => {});
                }
                syncFullscreen();
            });
            document.addEventListener('fullscreenchange', syncFullscreen);
            syncFullscreen();
        }

        const chaptersModal = document.getElementById('menu-chapters-modal');
        if (chaptersModal) {
            chaptersModal.addEventListener('click', (e) => {
                if (e.target === chaptersModal) this.closeChapters();
            });
        }
        document.addEventListener('keydown', (e) => {
            const cm = document.getElementById('menu-chapters-modal');
            if (!cm || cm.style.display === 'none') return;
            if (e.key === 'Escape') this.closeChapters();
            else if (e.key === 'ArrowLeft') { e.preventDefault(); this.stepChapter(-1); }
            else if (e.key === 'ArrowRight') { e.preventDefault(); this.stepChapter(1); }
        });
    },

    // Самый свежий валидный слот (по savedAt) — его грузит «Продолжить»
    latestSaveSlot() {
        let best = null, bestAt = -1;
        (window.SAVE_SLOT_NAMES || ['auto']).forEach(slot => {
            const rec = window.readSaveSlot ? window.readSaveSlot(slot) : null;
            if (!rec || !rec.data) return;
            const at = Number(rec.data.savedAt) || 0;
            if (at > bestAt) { bestAt = at; best = slot; }
        });
        return best;
    },

    // Проверяем наличие валидного сохранения игры (любой слот профиля)
    hasSaveData() {
        return !!this.latestSaveSlot();
    },

    // Есть ли хоть какой-то сейв (авто или ручной) — для подтверждения «Новой игры»
    hasAnySaveData() {
        const slots = window.SAVE_SLOT_NAMES || ['auto'];
        return slots.some(slot => {
            const rec = window.readSaveSlot ? window.readSaveSlot(slot) : null;
            return !!(rec && (rec.data || rec.corrupt));
        });
    },

    // Старый общий сейв подхватывается в профиль при первом входе
    migrateLegacySave() {
        const legacyKey = (window.__saveKeyPrefix || '') + 'izbavlenieSave';
        const key = window.saveStorageKey ? window.saveStorageKey('auto') : legacyKey;
        if (key === legacyKey) return;
        try {
            if (!localStorage.getItem(key)) {
                const legacy = localStorage.getItem(legacyKey);
                if (legacy) localStorage.setItem(key, legacy);
            }
        } catch (e) {}
    },

    tr(text) {
        return (window.GameLang && typeof window.GameLang.phrase === 'function') ? window.GameLang.phrase(text) : text;
    },

    // Человекочитаемая локация сейва для подписи слота.
    // Мир игры меняет место по мере глав, а currentLocation хранит только
    // базовую точку (midlock/village/irismond), поэтому уточняем по флагам:
    //  • вводный эпизод «Сон» → «Столица» (не спойлерим название «Сон»);
    //  • до прибытия в Мидлок идёт глава 1 (Деревня), хотя currentLocation = midlock;
    //  • в Мидлоке различаем Руины / Центр / Ратушу;
    //  • в Ирисмунде — район или финальную локацию (стена, Мглистая Пустыня).
    locationLabel(loc, data) {
        const d = data || {};
        if (d.introEpisodeActive === true && d.introEpisodeDone !== true) {
            return this.tr('Столица');
        }
        const place = loc || d.currentLocation || 'midlock';
        if (place === 'irismond') {
            if (d.act3CarriageWaiting) return this.tr('Мглистая Пустыня');
            if (d.act3MadnessAtWall && !d.act3FinaleDone) return this.tr('Крепостная стена');
            if (d.irismondDistrict === 'castle') return this.tr('Замок Вистерионов');
            if (d.irismondDistrict === 'lower') return this.tr('Нижний Ирисмунд');
            if (d.irismondDistrict === 'outskirts') return this.tr('Окраины Ирисмунда');
            if (d.irismondDistrict === 'rich') return this.tr('Богатый район');
            return this.tr('Ирисмунд');
        }
        if (place === 'village') return this.tr('Деревня');
        if (place === 'midlock') {
            if (d.burningVillageActive) return this.tr('Деревня');
            if (!d.midlockIntroDone) return this.tr('Деревня');
            if (d.atTownHallGates && d.townHallIllusionDone && !d.gerardDefeated) return this.tr('Ратуша Мидлока');
            if (d.midlockCenterUnlocked || d.gerardDefeated) return this.tr('Центр Мидлока');
            return this.tr('Руины Мидлока');
        }
        return this.tr(place);
    },

    // Модалка слотов: mode = 'load' из главного меню или 'save' из игры.
    openSavesMenu(mode) {
        this.savesMenuMode = mode === 'save' ? 'save' : 'load';
        this.cloudSaves = [];
        this.migrateLegacySave();
        const modal = document.getElementById('save-slots-modal');
        const title = document.getElementById('save-slots-title');
        if (title) title.textContent = this.tr(this.savesMenuMode === 'save' ? 'Сохранить игру' : 'Загрузить игру');
        if (modal) modal.style.display = 'flex';
        const adm = document.getElementById('save-slots-admin');
        if (adm) adm.style.display = this.adminIsOn() ? 'block' : 'none';
        this.renderSavesMenu();
        if (window.Net && typeof window.Net.listCloudSaves === 'function' && window.Net.getUser()) {
            window.Net.listCloudSaves().then(rows => {
                this.cloudSaves = rows || [];
                this.renderSavesMenu();
            }).catch(() => {});
        }
    },

    closeSavesMenu() {
        const modal = document.getElementById('save-slots-modal');
        if (modal) modal.style.display = 'none';
        this.updateChaptersBadge();
    },

    // --- Админ-инструменты поддержки --------------------------------------
    adminIsOn() {
        return !!(window.Net && window.Net.profile && window.Net.profile.role === 'admin');
    },

    async adminSearchSaves() {
        const box = document.getElementById('save-admin-results');
        const input = document.getElementById('save-admin-query');
        const q = input ? input.value.trim() : '';
        if (!box || !q) return;
        box.textContent = '…';
        try {
            const users = await window.Net.searchProfiles(q);
            if (!users || !users.length) { box.textContent = this.tr('Игрок не найден'); return; }
            const u = users[0];
            const rows = await window.Net.listSavesOf(u.id);
            box.innerHTML = '';
            const head = document.createElement('div');
            head.style.cssText = 'color:#8fb8d8; margin-bottom:6px;';
            head.textContent = (u.nickname || u.id) + ' · ' + ((rows || []).length) + ' ' + this.tr('сейв(ов)');
            box.appendChild(head);
            (rows || []).forEach(r => {
                const line = document.createElement('div');
                line.style.cssText = 'display:flex; align-items:center; gap:6px; flex-wrap:wrap; padding:4px 0; border-bottom:1px solid rgba(255,255,255,0.06);';
                const meta = r.meta || {};
                const label = document.createElement('span');
                label.style.cssText = 'flex:1; min-width:140px;';
                label.textContent = r.slot + ' · ' + (meta.playerName || '') + ' · ур. ' + (meta.playerLevel || 1) + ' · ' + new Date(r.updated_at).toLocaleString();
                line.appendChild(label);
                const dl = document.createElement('button');
                dl.className = 'start-btn glint-btn menu-btn menu-btn--secondary';
                dl.style.cssText = 'padding:4px 8px; font-size:0.75rem;';
                dl.textContent = this.tr('Скачать');
                dl.onclick = () => this.adminDownloadSave(u.id, r.slot);
                line.appendChild(dl);
                const del = document.createElement('button');
                del.className = 'start-btn glint-btn menu-btn menu-btn--secondary';
                del.style.cssText = 'padding:4px 8px; font-size:0.75rem; border-color:#7a2f2f; color:#e8b0b0;';
                del.textContent = this.tr('Удалить');
                del.onclick = () => this.adminDeleteSave(u.id, r.slot);
                line.appendChild(del);
                box.appendChild(line);
            });
        } catch (e) { box.textContent = 'Ошибка: ' + (e && e.message); }
    },

    async adminDownloadSave(userId, slot) {
        try {
            const data = await window.Net.pullSaveOf(userId, slot);
            if (!data) return;
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = 'izbavlenie_' + (data.playerName || 'player') + '_' + slot + '.json';
            document.body.appendChild(a); a.click(); a.remove();
            setTimeout(() => URL.revokeObjectURL(a.href), 2000);
        } catch (e) { console.warn('[ADMIN SAVE]', e && e.message); }
    },

    async adminDeleteSave(userId, slot) {
        if (!window.confirm(this.tr('Удалить облачный сейв ') + slot + '?')) return;
        try {
            await window.Net.adminDeleteSave(userId, slot);
            await this.adminSearchSaves();
        } catch (e) { console.warn('[ADMIN SAVE]', e && e.message); }
    },

    cloudSaveFor(slot) {
        return (this.cloudSaves || []).find(r => r.slot === slot) || null;
    },

    renderSavesMenu() {
        const list = document.getElementById('save-slots-list');
        if (!list) return;
        const cloudEl = document.getElementById('save-slots-cloud');
        if (cloudEl) {
            const signed = !!(window.Net && window.Net.getUser && window.Net.getUser());
            cloudEl.style.display = signed ? 'block' : 'none';
            if (signed) {
                const pending = !!(window.Net.cloudPending && window.Net.cloudPending());
                cloudEl.textContent = this.tr(pending ? 'Облако: синхронизация…' : 'Облако: подключено');
            }
        }
        const mode = this.savesMenuMode || 'load';
        const labels = { auto: 'Автосохранение', manual1: 'Ручной слот 1', manual2: 'Ручной слот 2', manual3: 'Ручной слот 3' };
        list.innerHTML = '';
        (window.SAVE_SLOT_NAMES || ['auto']).forEach(slot => {
            const rec = window.readSaveSlot ? window.readSaveSlot(slot) : null;
            const cloud = this.cloudSaveFor(slot);
            const row = document.createElement('div');
            row.style.cssText = 'border:1px solid #4a3f35; border-radius:4px; padding:10px; background:rgba(255,255,255,0.03);';

            const head = document.createElement('div');
            head.style.cssText = "color:#ffd276; font-family:'Kelly Slab', serif; font-size:0.95rem; margin-bottom:4px;";
            head.textContent = this.tr(labels[slot] || slot);

            const meta = document.createElement('div');
            meta.style.cssText = 'color:#b0a595; font-size:0.8rem; line-height:1.4; margin-bottom:8px;';
            if (rec && rec.data) {
                const d = rec.data;
                const parts = [];
                if (d.playerName) parts.push(d.playerName);
                if (d.selectedClass) parts.push(d.selectedClass);
                parts.push('ур. ' + (d.playerLevel || 1));
                parts.push((d.playerGold || 0) + ' золота');
                if (d.currentLocation) parts.push(this.locationLabel(d.currentLocation, d));
                if (d.savedAt) parts.push(new Date(d.savedAt).toLocaleString());
                meta.textContent = parts.join(' · ');
            } else if (rec && rec.corrupt) {
                meta.textContent = '' + this.tr('Сейв повреждён');
                meta.style.color = '#c96a6a';
            } else {
                meta.textContent = this.tr('Пусто');
            }
            if (cloud) {
                const c = document.createElement('div');
                c.style.cssText = 'color:#8fb8d8; font-size:0.75rem; margin-top:2px;';
                const cm = cloud.meta || {};
                c.textContent = '' + (cm.playerName || '') + (cm.playerLevel ? ' · ур. ' + cm.playerLevel : '') + ' · ' + new Date(cloud.updated_at).toLocaleString();
                meta.appendChild(c);
            }

            const btns = document.createElement('div');
            btns.style.cssText = 'display:flex; gap:6px; flex-wrap:wrap;';
            const mkBtn = (text, fn, danger) => {
                const b = document.createElement('button');
                b.className = 'start-btn glint-btn menu-btn menu-btn--secondary';
                b.style.cssText = 'padding:6px 10px; font-size:0.8rem;' + (danger ? ' border-color:#7a2f2f; color:#e8b0b0;' : '');
                b.textContent = this.tr(text);
                b.onclick = fn;
                btns.appendChild(b);
            };
            if (mode === 'save') {
                if (slot !== 'auto') mkBtn('Сохранить', () => this.saveToSlot(slot));
            } else if (rec && rec.data) {
                mkBtn('Загрузить', () => this.loadSaveSlot(slot));
            }
            if (rec && rec.data) mkBtn('Экспорт', () => this.exportSaveSlot(slot));
            if (cloud) mkBtn('Из облака', () => this.loadCloudSlot(slot));
            if ((slot !== 'auto' || (rec && rec.corrupt)) && (rec || cloud)) mkBtn('Удалить', () => this.deleteSaveSlot(slot), true);

            row.appendChild(head);
            row.appendChild(meta);
            row.appendChild(btns);
            list.appendChild(row);
        });

        if (mode === 'load') {
            const bak = window.readBackupSlot ? window.readBackupSlot() : null;
            if (bak) {
                const row = document.createElement('div');
                row.style.cssText = 'border:1px dashed #4a3f35; border-radius:4px; padding:10px; background:rgba(255,255,255,0.02);';
                const head = document.createElement('div');
                head.style.cssText = "color:#c8b273; font-family:'Kelly Slab', serif; font-size:0.95rem; margin-bottom:4px;";
                head.textContent = this.tr('Резервная копия автосейва');
                const meta = document.createElement('div');
                meta.style.cssText = 'color:#b0a595; font-size:0.8rem; margin-bottom:8px;';
                const d = bak.data;
                const bakParts = [d.playerName, d.selectedClass, 'ур. ' + (d.playerLevel || 1)];
                if (d.currentLocation) bakParts.push(this.locationLabel(d.currentLocation, d));
                if (d.savedAt) bakParts.push(new Date(d.savedAt).toLocaleString());
                meta.textContent = bakParts.filter(Boolean).join(' · ');
                const btns = document.createElement('div');
                const b = document.createElement('button');
                b.className = 'start-btn glint-btn menu-btn menu-btn--secondary';
                b.style.cssText = 'padding:6px 10px; font-size:0.8rem;';
                b.textContent = this.tr('Восстановить');
                b.onclick = () => this.restoreBackupSlot();
                btns.appendChild(b);
                row.appendChild(head);
                row.appendChild(meta);
                row.appendChild(btns);
                list.appendChild(row);
            }
        }
    },

    saveToSlot(slot) {
        if (typeof saveGame !== 'function') return;
        if (slot !== 'auto' && window.readSaveSlot(slot)) {
            if (!window.confirm(this.tr('Перезаписать этот слот?'))) return;
        }
        saveGame(slot);
        this.renderSavesMenu();
    },

    async loadSaveSlot(slot) {
        if (!window.confirm(this.tr('Загрузить это сохранение? Текущий прогресс будет потерян.'))) return;
        this.closeSavesMenu();
        await loadGame(slot);
        saveGame();
        this.openGameHub();
    },

    async loadCloudSlot(slot) {
        if (!window.Net || typeof window.Net.pullCloudSave !== 'function') return;
        if (!window.confirm(this.tr('Загрузить облачное сохранение? Текущий прогресс будет потерян.'))) return;
        try {
            const row = await window.Net.pullCloudSave(slot);
            if (!row || !row.data) return;
            localStorage.setItem(window.saveStorageKey(slot), JSON.stringify(row.data));
            this.closeSavesMenu();
            await loadGame(slot);
            saveGame();
            this.openGameHub();
        } catch (e) { console.warn('[CLOUD LOAD]', e && e.message); }
    },

    deleteSaveSlot(slot) {
        if (!window.confirm(this.tr('Удалить это сохранение?'))) return;
        try { localStorage.removeItem(window.saveStorageKey(slot)); } catch (e) {}
        if (window.Net && typeof window.Net.deleteCloudSave === 'function') {
            window.Net.deleteCloudSave(slot).catch(() => {});
        }
        this.renderSavesMenu();
    },

    // Экспорт слота в файл: бэкап и перенос между аккаунтами
    exportSaveSlot(slot) {
        const rec = window.readSaveSlot(slot || 'auto');
        if (!rec || !rec.data) return;
        try {
            // Подписываем копию при экспорте: старые сейвы без подписи тоже можно
            // будет импортировать обратно, а правка JSON в блокноте — уже нет.
            let exported = rec.data;
            try { exported = JSON.parse(JSON.stringify(rec.data)); } catch (eClone) { exported = rec.data; }
            if (typeof window.signSaveData === 'function' && exported && typeof exported === 'object') window.signSaveData(exported);
            const blob = new Blob([JSON.stringify(exported)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            const name = String(rec.data.playerName || 'save').replace(/[^\w\-]+/g, '_');
            a.href = url;
            a.download = 'izbavlenie_' + name + '_' + (slot || 'auto') + '_' + new Date().toISOString().slice(0, 10) + '.json';
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
        } catch (e) { console.warn('[EXPORT SAVE]', e && e.message); }
    },

    // Экспорт всех непустых слотов одним архивом
    exportAllSlots() {
        const slots = {};
        (window.SAVE_SLOT_NAMES || ['auto']).forEach(slot => {
            const rec = window.readSaveSlot(slot);
            if (rec && rec.data) {
                let copy = rec.data;
                try { copy = JSON.parse(JSON.stringify(rec.data)); } catch (eClone) { copy = rec.data; }
                if (typeof window.signSaveData === 'function' && copy && typeof copy === 'object') window.signSaveData(copy);
                slots[slot] = copy;
            }
        });
        if (!Object.keys(slots).length) return;
        try {
            const archive = { format: 'izb-saves', version: 1, exportedAt: Date.now(), slots: slots };
            const blob = new Blob([JSON.stringify(archive)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'izbavlenie_all_saves_' + new Date().toISOString().slice(0, 10) + '.json';
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
        } catch (e) { console.warn('[EXPORT ALL]', e && e.message); }
    },

    onImportFile(input) {
        const file = input && input.files && input.files[0];
        if (file) this.importSaveFile(file);
        if (input) input.value = '';
    },

    // Импорт файла в первый свободный ручной слот (слоты auto не трогаем)
    importSaveFile(file) {
        const reader = new FileReader();
        reader.onload = () => {
            try {
                const data = JSON.parse(String(reader.result || ''));
                if (data && data.slots && typeof data.slots === 'object') {
                    const entries = (window.SAVE_SLOT_NAMES || []).filter(s => data.slots[s] && data.slots[s].isSetupComplete === true);
                    if (!entries.length) throw new Error('empty archive');
                    const verified = entries.every(slot => typeof window.verifySaveData === 'function' && window.verifySaveData(data.slots[slot]));
                    if (!verified) {
                        window.alert(this.tr('Сейв не прошёл проверку целостности: файл изменён или создан старой версией игры.'));
                        return;
                    }
                    if (!window.confirm(this.tr('Импортировать слотов из архива: ') + entries.length + '?')) return;
                    entries.forEach(slot => {
                        if (window.readSaveSlot(slot) && !window.confirm(this.tr('Слот занят, перезаписать?') + ' (' + slot + ')')) return;
                        localStorage.setItem(window.saveStorageKey(slot), JSON.stringify(data.slots[slot]));
                        if (window.Net && typeof window.Net.queueCloudSave === 'function') window.Net.queueCloudSave(slot, data.slots[slot], true);
                    });
                    this.renderSavesMenu();
                    return;
                }
                if (!data || data.isSetupComplete !== true) throw new Error('not a save');
                if (typeof window.verifySaveData !== 'function' || !window.verifySaveData(data)) {
                    window.alert(this.tr('Сейв не прошёл проверку целостности: файл изменён или создан старой версией игры.'));
                    return;
                }
                let slot = (window.SAVE_SLOT_NAMES || []).find(s => s !== 'auto' && !window.readSaveSlot(s));
                if (!slot) {
                    if (!window.confirm(this.tr('Все ручные слоты заняты. Перезаписать слот 1?'))) return;
                    slot = 'manual1';
                }
                localStorage.setItem(window.saveStorageKey(slot), JSON.stringify(data));
                if (window.Net && typeof window.Net.queueCloudSave === 'function') window.Net.queueCloudSave(slot, data, true);
                this.renderSavesMenu();
            } catch (e) {
                window.alert(this.tr('Не удалось прочитать файл сейва.'));
            }
        };
        reader.readAsText(file);
    },

    restoreBackupSlot() {
        if (!window.confirm(this.tr('Восстановить резервную копию автосохранения? Текущий автосейв будет заменён.'))) return;
        try {
            const key = window.saveStorageKey('auto');
            let bak = null;
            ['.bak.1', '.bak.2', '.bak'].some(suffix => {
                bak = localStorage.getItem(key + suffix);
                return !!bak;
            });
            if (bak) localStorage.setItem(key, bak);
        } catch (e) {}
        this.renderSavesMenu();
    },

    // Обновление доступности кнопки «Продолжить»
    refreshSaveStatus() {
        this.updateChaptersBadge();
        const btnContinue = document.getElementById('btn-continue');
        const saveSummary = document.getElementById('save-summary');
        if (!btnContinue || !saveSummary) return;

        this.migrateLegacySave();

        const latest = this.latestSaveSlot();
        if (latest) {
            btnContinue.disabled = false;
            btnContinue.classList.remove('btn-disabled');
            const rec = window.readSaveSlot(latest);
            const d = (rec && rec.data) || {};
            const parts = [];
            if (d.currentLocation) parts.push(this.locationLabel(d.currentLocation, d));
            if (d.playerName) parts.push(d.playerName);
            parts.push('ур. ' + (d.playerLevel || 1));
            saveSummary.textContent = parts.join(' · ');
        } else {
            btnContinue.disabled = true;
            btnContinue.classList.add('btn-disabled');
            saveSummary.textContent = 'Нет сохраненных данных';
        }
    },

    // Кнопка «Продолжить»: переход сразу в игровой хаб без повторного пролога
    continueGame() {
        const slot = this.latestSaveSlot();
        if (!slot) return;

        // Аудит 07.12: клик до завершения async loadGame() показывал хаб с дефолтным
        // состоянием (0 золота, «Маг-бандит») на долю секунды. Ждём загрузку.
        if (!window.__gameLoaded) {
            if (window.__continuePending) return;
            window.__continuePending = true;
            window.addEventListener('game-loaded', () => { window.__continuePending = false; MainMenu.continueGame(); }, { once: true });
            return;
        }

        // «Продолжить» грузит самый свежий слот, если он не тот, что загружен при старте
        if (window.__loadedSaveSlot && window.__loadedSaveSlot !== slot) {
            loadGame(slot).then(() => { saveGame(); this.openGameHub(); });
            return;
        }

        this.openGameHub();
    },

    // Показать игровой хаб (после «Продолжить» или загрузки слота)
    openGameHub() {
        this.hideMenu();

        // Незавершённая катсцена возобновляется с того же слайда
        if (typeof window.resumePendingCutscene === 'function' && window.resumePendingCutscene()) return;

        // Незавершённый вводный эпизод (сон) возобновляется с текущей стадии
        if (!introEpisodeLocked() && typeof window.resumeIntroEpisode === 'function' && window.resumeIntroEpisode()) return;

        // Прячем экраны создания персонажа и пролога
        const screens = ['story-container', 'final-screen', 'name-screen', 'class-screen', 'dialogue-screen'];
        screens.forEach(id => {
            const el = document.getElementById(id);
            if (el) el.style.display = 'none';
        });

        // Открываем игровой хаб
        const hub = document.getElementById('game-hub');
        if (hub) {
            hub.style.display = 'flex';
            hub.style.opacity = '1';
        }

        window.isPrologueActive = false;
        const bg = document.getElementById('global-bg');
        if (bg) {
            bg.style.visibility = 'visible';
            bg.style.opacity = '1';
        }

        // Обновляем все панели интерфейса
        if (typeof updateResourceUI === 'function') updateResourceUI();
        if (typeof updateStatsUI === 'function') updateStatsUI();
        if (typeof updateMainCards === 'function') updateMainCards();
        if (typeof switchTab === 'function') switchTab('main', document.getElementById('nav-btn-main'));

        if (typeof window.updateDynamicBackground === 'function') {
            window.updateDynamicBackground(true);
        }
        if (typeof window.playCurrentHubMusic === 'function') {
            window.playCurrentHubMusic();
        }
    },

    // Кнопка «Новая игра»: возвращенцам из демо — предложение пропустить эпизод,
    // иначе сброс старого прогресса и запуск с вводного эпизода «Сон»
    startNewGame() {
        if (!introEpisodeLocked() && typeof window.hasDemoReturnerSave === 'function' && window.hasDemoReturnerSave()
            && typeof window.showIntroReturnerPrompt === 'function' && window.showIntroReturnerPrompt()) {
            return;
        }

        if (this.hasAnySaveData()) {
            const __newGameMsg = "Начать новую игру? Текущий прогресс будет безвозвратно удален!";
            if (!confirm(window.GameLang ? window.GameLang.phrase(__newGameMsg) : __newGameMsg)) {
                return;
            }
        }

        this.startFreshGame(true);
    },

    // Сброс и запуск игры. startWithIntro=true — с вводного эпизода,
    // false — сразу с пролога (возвращенцы из демо / повторный запуск).
    startFreshGame(startWithIntro) {
        // Вводный эпизод заперт — «Новая игра» идёт сразу в пролог-книгу.
        if (introEpisodeLocked()) startWithIntro = false;

        // 1. Полный сброс сохранений и глобального состояния игры
        if (typeof window.resetGameState === 'function') {
            window.resetGameState(true);
        } else {
            localStorage.removeItem(window.saveStorageKey ? window.saveStorageKey('auto') : 'izbavlenieSave');
        }

        // 2. Жестко прячем хаб, чтобы он не просвечивал сквозь пролог
        const hub = document.getElementById('game-hub');
        if (hub) {
            hub.style.display = 'none';
            hub.style.opacity = '0';
        }

        // 3. Прячем второстепенные экраны
        const screens = ['story-container', 'final-screen', 'name-screen', 'class-screen', 'dialogue-screen'];
        screens.forEach(id => {
            const el = document.getElementById(id);
            if (el) {
                el.style.display = 'none';
                el.style.opacity = '0';
            }
        });

        // 4. Скрываем главное меню
        this.hideMenu();

        // 5. Вводный эпизод «Сон» (общее открытие полной игры и демо)
        if (startWithIntro && typeof window.startIntroEpisode === 'function') {
            window.startIntroEpisode();
            return;
        }

        // 6. Катсцена пролога. Музыку пролога включает сам startPrologueCutscene,
        //    чтобы трек не играл в главном меню (убрано по фидбеку)
        window.isPrologueActive = true;

        if (typeof window.startPrologueCutscene === 'function') {
            window.startPrologueCutscene();
        } else if (typeof window.startGameHook === 'function') {
            window.startGameHook();
        } else if (typeof window.startGame === 'function') {
            window.startGame();
        }
    },

    hideMenu() {
        this.menuDismissedByAction = true;
        const menu = document.getElementById('main-menu-screen');
        if (!menu) return;

        menu.style.transition = 'opacity 0.4s ease';
        menu.style.opacity = '0';
        setTimeout(() => {
            menu.style.display = 'none';
            if (this.particlesAnimId) cancelAnimationFrame(this.particlesAnimId);
        }, 400);
    },

    showMenu() {
        this.menuDismissedByAction = false;
        const menu = document.getElementById('main-menu-screen');
        if (!menu) return;

        this.refreshSaveStatus();
        menu.style.display = 'flex';
        setTimeout(() => {
            menu.style.opacity = '1';
        }, 20);
        this.initEmberParticles();
    },

    openSettings() {
        const modal = document.getElementById('menu-settings-modal');
        if (modal) modal.style.display = 'flex';
    },

    closeSettings() {
        const modal = document.getElementById('menu-settings-modal');
        if (modal) modal.style.display = 'none';
    },

    chapterText(key, fallback) {
        if (window.GameLang && typeof window.GameLang.t === 'function') {
            const val = window.GameLang.t(key);
            if (val && val !== key) return val;
        }
        return fallback;
    },

    // Прогресс по главам текущего прохождения (меню персонажа — in-game,
    // поэтому читаем актуальные флаги, а не слоты сохранений).
    getChapterProgress() {
        const w = window;
        const ch3 = w.act3FinaleDone === true || w.act3DesertEndDone === true;
        const ch2 = w.gerardDefeated === true || w.irismondIntroDone === true
            || !!w.irismondGateResult || !!w.irismondDistrict
            || w.ballAct1Done === true || w.act2FinaleDone === true || ch3;
        const ch1 = w.chapter1Complete === true || w.midlockIntroDone === true || ch2;
        // Главы 4–11 (начиная с Мглистой пустыни) — будущий контент,
        // поэтому «пройденными» сейчас могут быть только первые три.
        const completed = [ch1, ch2, ch3].filter(Boolean).length;
        const nums = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
        const fallbackTitles = [
            'Начало',
            'Руины призраков',
            'Город интриг и света',
            'Мглистая пустыня',
            'Грохочущий город',
            'Подземелья отчаяния',
            'Монастырь Бланк-Ваам',
            'Храм Возвращения',
            'Трущобы столицы',
            'Королевские угодья',
            'Вершина'
        ];
        const list = nums.map((num, i) => {
            let state = 'locked';
            if (i < completed) state = 'done';
            else if (i === completed) state = 'current';
            return {
                num,
                titleKey: 'chapters.ch' + (i + 1) + 'Title',
                fallbackTitle: fallbackTitles[i],
                state
            };
        });
        return { list, done: completed, total: list.length };
    },

    updateChaptersBadge() {
        const el = document.getElementById('chapters-menu-meta');
        if (!el) return;
        const p = this.getChapterProgress();
        el.textContent = p.done + ' / ' + p.total;
    },

    openChapters() {
        this.updateChaptersBadge();
        const p = this.getChapterProgress();
        this.chaptersData = p;
        this.chaptersIndex = p.done < p.total ? p.done : p.total - 1;
        const modal = document.getElementById('menu-chapters-modal');
        if (modal) modal.style.display = 'flex';
        this.renderChapters();
    },

    closeChapters() {
        const modal = document.getElementById('menu-chapters-modal');
        if (modal) modal.style.display = 'none';
    },

    stepChapter(dir) {
        const p = this.chaptersData || this.getChapterProgress();
        this.chaptersData = p;
        const n = p.list.length;
        if (!n) return;
        const step = dir < 0 ? -1 : 1;
        this.chaptersIndex = (((this.chaptersIndex || 0) + step) % n + n) % n;
        this.renderChapters();
    },

    renderChapters() {
        const p = this.chaptersData || this.getChapterProgress();
        this.chaptersData = p;
        const idx = Math.max(0, Math.min(p.list.length - 1, this.chaptersIndex || 0));
        this.chaptersIndex = idx;
        const ch = p.list[idx];
        if (!ch) return;
        const t = (k, fb) => this.chapterText(k, fb);
        const locked = ch.state === 'locked';
        const label = t('chapters.chapter', 'Глава') + ' ' + ch.num;
        const hideTitle = locked && !this.SHOW_LOCKED_CHAPTER_TITLES;
        const title = hideTitle ? '???' : t(ch.titleKey, ch.fallbackTitle);
        const status = locked ? t('chapters.statusLocked', 'Закрыта')
            : (ch.state === 'done' ? t('chapters.statusDone', 'Пройдена') : t('chapters.statusCurrent', 'В процессе'));
        const slot = document.getElementById('chapters-banner-slot');
        if (slot) {
            slot.innerHTML = '<div class="chapter-banner chapter-banner--' + ch.state + '">'
                + '<div class="chapter-diamond"><div class="chapter-diamond-inner">'
                + '<div class="chapter-num">' + label + '</div>'
                + '<div class="chapter-title">' + title + '</div>'
                + '<div class="chapter-status">' + status + '</div>'
                + '</div></div></div>';
        }
        const prog = document.getElementById('chapters-progress');
        if (prog) {
            prog.textContent = t('chapters.progressLabel', 'Пройдено глав') + ': '
                + p.done + ' ' + t('chapters.of', 'из') + ' ' + p.total;
        }
        const counter = document.getElementById('chapters-counter');
        if (counter) counter.textContent = (idx + 1) + ' / ' + p.total;
    },

    updateMusicVolume(val) {
        this.audioConfig.music = parseInt(val, 10);
        const label = document.getElementById('label-music-val');
        if (label) label.textContent = `${this.audioConfig.music}%`;

        if (typeof window.updateVolume === 'function') {
            window.updateVolume(val);
        } else if (window.AudioController) {
            window.AudioController.setVolume(val);
        }

        this.saveAudioSettings();
    },

    updateSfxVolume(val) {
        this.audioConfig.sfx = parseInt(val, 10);
        const label = document.getElementById('label-sfx-val');
        if (label) label.textContent = `${this.audioConfig.sfx}%`;

        if (window.SoundManager) {
            window.SoundManager.setSfxVolume(this.audioConfig.sfx);
        }

        this.saveAudioSettings();
    },

    saveAudioSettings() {
        localStorage.setItem(this.SETTINGS_KEY, JSON.stringify(this.audioConfig));
    },

    loadAudioSettings() {
        const raw = localStorage.getItem(this.SETTINGS_KEY);
        if (raw) {
            try {
                const parsed = JSON.parse(raw);
                if (parsed.music !== undefined) this.audioConfig.music = parsed.music;
                if (parsed.sfx !== undefined) this.audioConfig.sfx = parsed.sfx;
            } catch (e) {}
        }

        const musicSlider = document.getElementById('slider-music');
        const sfxSlider = document.getElementById('slider-sfx');
        const musicLabel = document.getElementById('label-music-val');
        const sfxLabel = document.getElementById('label-sfx-val');

        if (musicSlider) musicSlider.value = this.audioConfig.music;
        if (sfxSlider) sfxSlider.value = this.audioConfig.sfx;
        if (musicLabel) musicLabel.textContent = `${this.audioConfig.music}%`;
        if (sfxLabel) sfxLabel.textContent = `${this.audioConfig.sfx}%`;

        if (typeof window.updateVolume === 'function') {
            window.updateVolume(this.audioConfig.music);
        }

        if (window.SoundManager) {
            window.SoundManager.setSfxVolume(this.audioConfig.sfx);
        }
    },

    initEmberParticles() {
        const canvas = document.getElementById('menu-particles-canvas');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        let width = canvas.width = window.innerWidth;
        let height = canvas.height = window.innerHeight;

        const particles = [];
        for (let i = 0; i < 45; i++) {
            particles.push({
                x: Math.random() * width,
                y: Math.random() * height,
                r: Math.random() * 2 + 0.5,
                speedY: -(Math.random() * 0.7 + 0.3),
                speedX: (Math.random() - 0.5) * 0.4,
                alpha: Math.random() * 0.6 + 0.2,
                decay: Math.random() * 0.003 + 0.002,
                color: Math.random() > 0.4 ? '255, 140, 40' : '180, 190, 210'
            });
        }

        const animate = () => {
            ctx.clearRect(0, 0, width, height);
            for (let i = 0; i < particles.length; i++) {
                const p = particles[i];
                p.y += p.speedY;
                p.x += p.speedX;
                p.alpha -= p.decay;

                if (p.alpha <= 0 || p.y < 0) {
                    p.x = Math.random() * width;
                    p.y = height + 10;
                    p.alpha = Math.random() * 0.6 + 0.3;
                }

                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(${p.color}, ${p.alpha})`;
                ctx.fill();
            }
            this.particlesAnimId = requestAnimationFrame(animate);
        };

        if (this.particlesAnimId) cancelAnimationFrame(this.particlesAnimId);
        animate();
    }
};

document.addEventListener('DOMContentLoaded', () => {
    MainMenu.init();
});