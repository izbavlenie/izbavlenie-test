/**
 * Русский словарь UI-строк. Ключи должны совпадать с en.js.
 * Строки подключаются через data-i18n в index.html или GameLang.t(key).
 */
(function () {
    if (!window.GameLang || typeof window.GameLang.registerDictionary !== 'function') return;
    window.GameLang.registerDictionary('ru', {
        'menu.title': 'История Избавления',
        'menu.subtitle': 'Хроники Ордена Галмонда',
        'menu.continue': 'Продолжить',
        'menu.searching': 'Поиск хроник...',
        'menu.newGame': 'Новая игра',
        'menu.settings': 'Настройки',
        'menu.loadGame': 'Загрузить игру',
        'menu.loadGameMeta': 'Сейвы профиля',
        'menu.soundOff': 'Выключить музыку',
        'menu.fullscreen': 'Полноэкранный режим',
        'menu.soundSettings': 'Настройки',
        'menu.bgm': 'Громкость музыки (BGM)',
        'menu.sfx': 'Эффекты боя и магии (SFX)',
        'menu.accept': 'Готово',
        'menu.language': 'Язык',
        'confirm.title': 'Подтвердите действие',
        'confirm.message': 'Вы уверены?',
        'common.cancel': 'Отмена',
        'common.confirm': 'Подтвердить',
        'common.ok': 'Отлично',
        'battle.duel': 'Поединок',
        'class.title': 'Выберите свой путь',
        'class.healer.name': 'Целитель',
        'class.healer.desc': 'Мастер восстановления. Почти неубиваем благодаря мощной регенерации, но слаб в атаке.',
        'class.annihilator.name': 'Аннигилятор',
        'class.annihilator.desc': 'Мастер разрушения. Уничтожает всё на пути, но почти не регенерирует.',
        'class.tempter.name': 'Искуситель',
        'class.tempter.desc': 'Мастер контроля. Ослепляет, уклоняется, но слаб в открытом бою.',
        'class.guardian.name': 'Защитник',
        'class.guardian.desc': 'Создаёт мощные барьеры, но уязвим при их пробитии.',
        'class.druid.name': 'Друид',
        'class.druid.desc': 'Сражается вместе с духами-спутниками, которые принимают урон на себя.',
        'class.confirm': 'Подтвердить',
        'nav.main': 'Главная',
        'nav.character': 'Персонаж',
        'nav.domain': 'Домен',
        'hub.settings': 'Настройки',
        'hub.domain': 'Ваш Домен',
        'hub.quests': 'Задания',
        'hub.today': 'На сегодня',
        'hub.vault': 'Копилка',
        'hub.aboutVault': 'О копилке',
        'hub.inventory': 'Ваш инвентарь',
        'hub.spellbook': 'Книга заклинаний',
        'hub.atlas': 'Атлас мира'
    });
})();
