/**
 * ГЛОССАРИЙ ЛОКАЛИЗАЦИИ — канонические имена, названия, термины.
 * Единственный источник истины для перевода: все файлы lang/*.js
 * ссылаются на эти ключи. Новые термины добавлять сюда ПЕРВЫМИ,
 * потом использовать в переводах.
 * (04.10, канон пользователя)
 */
window.GameLang = window.GameLang || {};

window.GameLang.glossary = {
    // === Персонажи ===
    'char.rumis':          { ru: 'Румис',              en: 'Rumis' },
    'char.alicia':         { ru: 'Алисия Вистерион',   en: 'Alicia Visterion' },
    'char.heinrich':       { ru: 'Граф Генрих Ирисмунд', en: 'Count Heinrich Irismond' },
    'char.steizer':        { ru: 'Барон Штейзер',      en: 'Baron Steizer' },
    'char.galdik':         { ru: 'Брат Галдик',        en: 'Brother Galdik' },
    'char.lucian':         { ru: 'Люциан',             en: 'Lucian' },
    'char.lina':           { ru: 'Лина',               en: 'Lina' },
    'char.barto':          { ru: 'Барто',              en: 'Barto' },
    'char.durrian':        { ru: 'Дурриан',            en: 'Durrian' },
    'char.lewis':          { ru: 'Старый Льюис',       en: 'Old Lewis' },
    'char.koveant':        { ru: 'Ковеант',            en: 'Koveant' },
    'char.eleonora':       { ru: 'Элеонора',           en: 'Eleonora' },
    'char.kaspar':         { ru: 'Каспар',             en: 'Kaspar' },
    'char.lorian':         { ru: 'Лориан',             en: 'Lorian' },
    'char.spencer':        { ru: 'Спенсер',            en: 'Spencer' },
    'char.cassian':        { ru: 'Кассиан Грей',       en: 'Cassian Grey' },
    'char.kastoria':       { ru: 'Кастория Ральс',     en: 'Kastoria Rals' },
    'char.gustav':         { ru: 'Густав Ральс',       en: 'Gustav Rals' },
    'char.nox':            { ru: 'Нокс Вистерион',     en: 'Nox Visterion' },
    'char.fortas':         { ru: 'Фортас Вистерион',   en: 'Fortas Visterion' },
    'char.elena':          { ru: 'Елена Вистерион',    en: 'Elena Visterion' },
    'char.sigminda':       { ru: 'Сигминда Вистерион', en: 'Sigminda Visterion' },
    'char.gerard':         { ru: 'Жерар Лагар',        en: 'Gerard Lagar' },
    'char.blacksuit':      { ru: 'Мессир Блэксвит',    en: 'Messire Blacksuit' },
    'char.foreman':        { ru: 'Десятник Горм',      en: 'Foreman Gorm' },
    'char.spirit':         { ru: 'Таинственный Дух',   en: 'Mysterious Spirit' },

    // === Локации ===
    'loc.galmond':         { ru: 'Галмонд',            en: 'Galmond' },
    'loc.midlock':         { ru: 'Мидлок',             en: 'Midlock' },
    'loc.irismond':        { ru: 'Ирисмунд',           en: 'Irismond' },
    'loc.rich_district':   { ru: 'Богатый район',      en: 'Rich District' },
    'loc.lower_district':  { ru: 'Нижний Ирисмунд',    en: 'Lower Irismond' },
    'loc.outskirts':       { ru: 'Окраины',            en: 'The Outskirts' },
    'loc.castle':          { ru: 'Недостроенный замок', en: 'The Unfinished Castle' },
    'loc.misty_desert':    { ru: 'Мглистая Пустыня',   en: 'The Misty Desert' },
    'loc.thundering_city': { ru: 'Грохочущий Город',   en: 'The Thundering City' },
    'loc.galmond_depths':  { ru: 'Подземелья Галмонда', en: 'The Depths of Galmond' },
    'loc.blank_vaam':      { ru: 'Монастырь Бланк-Ваам', en: 'The Blank-Vaam Monastery' },
    'loc.return_temple':   { ru: 'Храм Возвращения',   en: 'The Temple of Return' },
    'loc.capital_slums':   { ru: 'Трущобы столицы',    en: 'The Capital Slums' },
    'loc.royal_lands':     { ru: 'Королевские угодья', en: 'The Royal Lands' },
    'loc.peak':            { ru: 'Вершина',            en: 'The Peak' },

    // === Организации ===
    'faction.order':       { ru: 'Орден Избавителей',  en: 'The Order of Deliverers' },
    'faction.inquisition': { ru: 'Столичная инквизиция', en: 'The Capital Inquisition' },
    'faction.sect':        { ru: 'Лишённые света',     en: 'The Lightless' },
    'faction.visterion':   { ru: 'Род Вистерион',      en: 'House Visterion' },

    // === Ключевые термины ===
    'term.deliverer':      { ru: 'Избавитель',         en: 'the Deliverer' },
    'term.gwendina':       { ru: 'Гвендина',           en: 'Gwendina' },
    'term.ring_judgment':  { ru: 'Кольцо приговора',   en: 'the Ring of Judgment' },
    'term.justice_gwendina': { ru: 'Правосудие Гвендины', en: 'Gwendina\'s Justice' },
    'term.light_gwendina': { ru: 'Свет Гвендины',      en: 'Gwendina\'s Light' },
    'term.candle_knives':  { ru: 'Свечные ножи',       en: 'the Candle Knives' },
    'term.crystal_bonds':  { ru: 'Кристалл Оков',      en: 'the Crystal of Bonds' },
    'term.illuminatos':    { ru: 'Иллюминатос',        en: 'the Illuminatos' },
    'term.dianor':         { ru: 'Дианор Третий',      en: 'Dianor the Third' },
    'term.weismar_wine':   { ru: 'Вейсмарское вино',   en: 'Weismar Wine' },
    'term.oath_gwendina':  { ru: 'Клятва Гвендины',    en: 'the Oath of Gwendina' },
    'term.blank_vaam':     { ru: 'Бланк-Ваам',         en: 'Blank-Vaam' },
    'term.smokey_death':   { ru: 'Дымчатая смерть',    en: 'the Smoky Death' },
    'term.lotus':          { ru: 'Избавитель Лотус',   en: 'Deliverer Lotus' },
    'term.vertices':       { ru: 'Вершины',            en: 'Vertices' }
};
