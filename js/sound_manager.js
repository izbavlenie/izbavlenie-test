// ==========================================
// ЦЕНТРАЛИЗОВАННЫЙ АУДИО-МЕНЕДЖЕР (js/sound_manager.js)
// Воспроизведение реальных аудиофайлов из папки sfx/ через пул <audio>.
// Если файла в sfx/ еще нет — ошибка глушится, игра продолжает работать.
// ==========================================

window.SoundManager = {
    SETTINGS_KEY: 'game_audio_settings',

    unlocked: false,
    mute: false,
    sfxVolume: 0.8,

    // Сколько копий одного звука держим в пуле (для быстрых повторных кликов)
    POOL_SIZE: 4,

    // Карта звуков: ключ -> путь к файлу в папке sfx/
    samples: {
        // UI
        'ui_click': 'sfx/ui_click.wav',
        'ui_tab': 'sfx/ui_tab.wav',
        'ui_gold': 'sfx/ui_gold.ogg',
        'ui_quest_done': 'sfx/ui_quest.wav',
        // Магия
        'spell_fire': 'sfx/spell_fire.ogg',
        'spell_holy': 'sfx/spell_holy.ogg',
        'spell_dark': 'sfx/spell_dark.ogg',
        'spell_nature': 'sfx/spell_nature.ogg',
        'spell_physical': 'sfx/spell_physical.ogg'
    },

    // Пулы готовых аудио-элементов: ключ -> { items: [Audio], index: 0 }
    pools: {},

    // --- ИНИЦИАЛИЗАЦИЯ И РАЗБЛОКИРОВКА ---
    init() {
        this.loadSettings();
        this.preload();

        const unlockHandler = () => this.unlock();
        // Браузеры разрешают воспроизведение только после жеста пользователя
        document.addEventListener('pointerdown', unlockHandler, { passive: true });
        document.addEventListener('touchstart', unlockHandler, { passive: true });
        document.addEventListener('keydown', unlockHandler);
        document.addEventListener('click', unlockHandler, { passive: true });
    },

    loadSettings() {
        try {
            const raw = localStorage.getItem(this.SETTINGS_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed && parsed.sfx !== undefined) {
                    this.sfxVolume = Math.max(0, Math.min(1, Number(parsed.sfx) / 100));
                }
            }
        } catch (e) {
            // Настройки повреждены — остаемся на значении по умолчанию
        }
    },

    // Создаем пул элементов для каждого зарегистрированного звука
    preload() {
        Object.keys(this.samples).forEach(key => this.buildPool(key));
    },

    buildPool(key) {
        const url = this.samples[key];
        if (!url) return null;
        try {
            const items = [];
            for (let i = 0; i < this.POOL_SIZE; i++) {
                const el = new Audio();
                el.src = url;
                el.preload = 'auto';
                el.volume = this.mute ? 0 : this.sfxVolume;
                // Файла может не быть в sfx/ — глушим ошибку загрузки
                el.addEventListener('error', () => {});
                items.push(el);
            }
            this.pools[key] = { items: items, index: 0 };
            return this.pools[key];
        } catch (e) {
            return null;
        }
    },

    unlock() {
        this.unlocked = true;
        return true;
    },

    // --- ГРОМКОСТЬ И MUTE ---
    // value: 0..100 (как в ползунке настроек) либо 0..1
    setSfxVolume(value) {
        let v = Number(value);
        if (isNaN(v)) return;
        // Ползунок передаёт 0..100 целыми; 1 — это 1%, а не 100%.
        if (v > 1 || Number.isInteger(v)) v = v / 100;
        this.sfxVolume = Math.max(0, Math.min(1, v));
        this.applyVolume();
    },

    getSfxVolume() {
        return this.sfxVolume;
    },

    setMute(flag) {
        this.mute = !!flag;
        this.applyVolume();
    },

    toggleMute() {
        this.setMute(!this.mute);
        return this.mute;
    },

    // Текущая громкость применяется ко всем элементам пулов
    applyVolume() {
        const vol = this.mute ? 0 : this.sfxVolume;
        Object.keys(this.pools).forEach(key => {
            const pool = this.pools[key];
            if (!pool) return;
            pool.items.forEach(el => {
                try { el.volume = vol; } catch (e) {}
            });
        });
    },

    // --- РЕГИСТРАЦИЯ И ВОСПРОИЗВЕДЕНИЕ ФАЙЛОВ ---
    registerSample(key, url) {
        if (!key || !url) return;
        this.samples[key] = url;
        this.buildPool(key);
    },

    playSample(key) {
        if (!key || !this.samples[key]) return false;
        if (this.mute || this.sfxVolume <= 0) return true;

        let pool = this.pools[key];
        if (!pool) pool = this.buildPool(key);
        if (!pool || !pool.items.length) return false;

        try {
            const el = pool.items[pool.index];
            pool.index = (pool.index + 1) % pool.items.length;

            el.volume = this.mute ? 0 : this.sfxVolume;
            // Быстрый сброс, чтобы повторные клики звучали без задержек
            try { el.currentTime = 0; } catch (e) {}

            const p = el.play();
            if (p && typeof p.catch === 'function') p.catch(() => {});
            return true;
        } catch (e) {
            return false;
        }
    },

    // --- ЗВУКИ ИНТЕРФЕЙСА ---
    // type: 'click' | 'tab' | 'gold' | 'quest_done'
    playUI(type) {
        const key = type || 'click';
        if (this.playSample('ui_' + key)) return;
        // Неизвестный тип — используем базовый щелчок
        this.playSample('ui_click');
    },

    // --- ЗВУКИ ЗАКЛИНАНИЙ ---
    // spellType: 'fire' | 'holy' | 'dark' | 'nature' | 'physical'
    playSpell(spellType) {
        const key = spellType || 'physical';
        if (this.playSample('spell_' + key)) return;
        // Неизвестная стихия — падаем на физический удар
        this.playSample('spell_physical');
    },

    // Сопоставление id руны из игры со стихией звука
    SPELL_ELEMENTS: {
        'base': 'physical',
        'shield': 'holy',
        'constanta': 'holy',
        'heal': 'nature',
        'stun_undead': 'holy',
        'firestorm': 'fire',
        'anti_undead': 'fire',
        'blind': 'dark',
        'mind_control': 'dark',
        'spirit': 'nature',
        'release': 'nature',
        'dev_kill': 'dark',
        'tut_strike': 'physical',
        'tut_constanta': 'holy',
        'tut_meteor': 'fire'
    },

    // Удобная обертка: принимает id руны и сама подбирает стихию
    playSpellById(spellId) {
        const element = this.SPELL_ELEMENTS[spellId] || 'physical';
        this.playSpell(element);
    }
};

window.SoundManager.init();
