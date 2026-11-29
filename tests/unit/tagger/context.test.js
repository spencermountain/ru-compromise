import test from 'tape'
import nlp from '../../_lib.js'
const here = '[context] '
nlp.verbose(false)

test('context-rules:', function (t) {
  // бы + past-tense → conditional mood
  t.equal(nlp('я бы хотел кофе').match('#Conditional').text(), 'хотел', here + 'бы-conditional')
  // honorific + titlecased name → person
  t.equal(nlp('господин Иванов пришёл').match('#Person+').text(), 'господин Иванов', here + 'господин Иванов')
  t.equal(nlp('мистер Смит пришёл').match('#Person+').text(), 'мистер Смит', here + 'мистер Смит')
  // first-name + surname
  t.equal(nlp('Иван Петров работает').match('#Person+').text(), 'Иван Петров', here + 'Иван Петров')
  t.end()
})

test('entities:', function (t) {
  const doc = nlp('Россия и Германия')
  t.equal(doc.match('#Place').length, 2, here + 'Россия + Германия are places')
  t.equal(nlp('мы поедем в США').match('#Place').text(), 'США', here + 'США is a place')
  t.equal(nlp('мы жили в Москве и Париже').match('#ProperNoun').length, 2, here + 'cities are proper-nouns')
  t.end()
})

test('oblique-pronouns:', function (t) {
  const arr = [
    ['у него есть дом', '#Preposition #Pronoun #Copula #Noun'],
    ['она говорила с ней обо мне', '#Pronoun #PastTense #Preposition #Pronoun #Preposition #Pronoun'],
    ['мы видели их вчера', '#Pronoun #PastTense #Pronoun #Date'],
  ]
  arr.forEach(function (a) {
    const [str, match] = a
    const doc = nlp(str)
    t.equal(doc.match(match).text(), doc.text(), here + str)
  })
  t.end()
})

test('word-classes:', function (t) {
  t.deepEqual(nlp('мой дом и твоя книга').match('#Possessive').out('array'), ['мой', 'твоя'], here + 'possessives')
  t.deepEqual(nlp('этот дом и каждый человек').match('#Determiner').out('array'), ['этот', 'каждый'], here + 'determiners')
  t.equal(nlp('спасибо и пока').match('#Expression').text(), 'спасибо', here + 'спасибо')
  t.equal(nlp('пять тысяч рублей').match('#Currency').text(), 'рублей', here + 'currency')
  t.equal(nlp('около двух часов').match('#Cardinal').text(), 'двух', here + 'oblique cardinal')
  t.equal(nlp('мы встретимся в январе').match('#Month').text(), 'январе', here + 'prepositional month')
  t.end()
})

test('participles-gerunds:', function (t) {
  // participles decline like adjectives
  t.equal(nlp('читающий человек').match('#Adjective').text(), 'читающий', here + 'present participle')
  t.equal(nlp('прочитанная книга').match('#Adjective').text(), 'прочитанная', here + 'passive participle')
  // perfective gerund
  t.equal(nlp('сделав работу он ушёл').match('#Gerund').text(), 'сделав', here + 'сделав')
  t.end()
})

test('е-spelling:', function (t) {
  // 'вернется' = 'вернётся' - tags + root survive the е-spelling
  const doc = nlp('он вернется завтра')
  t.equal(doc.has('#Pronoun #FutureTense #Date'), true, here + 'вернется is future')
  t.equal(doc.compute('root').json()[0].terms[1].root, 'вернуться', here + 'вернется → вернуться')
  t.end()
})

// a word that could be two things is decided by the words beside it
test('weak-spots:', function (t) {
  const arr = [
    // 'тепло' is the adverb of 'тёплый', and a noun
    ['Тепло костра греет руки', '#Noun #Noun #PresentTense #Noun'],
    ['На улице тепло', '#Preposition #Noun #Adverb'],
    ['Это моё тепло', '#Pronoun #Possessive #Noun'],
    ['Сегодня очень холодно', '#Date #Adverb #Adverb'],
    // a clause with no verb in it - only an unknown word, or a verb, becomes the verb
    ['Я учителю', '#Pronoun #Noun'],
    ['Я Машу', '#Pronoun #ProperNoun'],
    ['Я вижу Машу и Колю', '#Pronoun #PresentTense #ProperNoun #Conjunction #ProperNoun'],
    ['Она кукла', '#Pronoun #Noun'],
    ['Он бандит', '#Pronoun #Noun'],
    ['Она фигла', '#Pronoun #Noun'],
    ['Я пылесошу ковёр', '#Pronoun #PresentTense #Noun'],
    ['Бабушка испекла пирог', '#Noun #PastTense #Noun'],
    // an adjective-noun is an adjective again, before its noun
    ['В прошлом году мы ездили на море', '#Preposition #Adjective #Noun #Pronoun #PastTense #Preposition #Noun'],
    ['В будущем году я поеду в Москву', '#Preposition #Adjective #Noun #Pronoun #Verb #Preposition #Noun'],
    ['Думай о будущем', '#Imperative #Preposition #Noun'],
    ['Сегодня рабочий день', '#Date #Adjective #Noun'],
    ['У меня больной зуб', '#Preposition #Pronoun #Adjective #Noun'],
    ['Ванная комната маленькая', '#Adjective #Noun #Adjective'],
    ['Мне нужна столовая ложка', '#Pronoun #Modal #Adjective #Noun'],
    ['Мы обедаем в столовой', '#Pronoun #Verb #Preposition #Noun'],
    ['Мы обедаем в столовой школы', '#Pronoun #Verb #Preposition #Noun #Noun'],
    // 'её' before a pronoun, or a determiner, is 'her' and not 'hers'
    ['Я дал её ему', '#Pronoun #PastTense #Pronoun #Pronoun'],
    ['Я вижу её каждый день', '#Pronoun #PresentTense #Pronoun #Determiner #Noun'],
    // verbs in 'ё', and spelled with 'е'
    ['Пекарь печёт свежий хлеб', '#Noun #PresentTense #Adjective #Noun'],
    ['Пекарь печет хлеб', '#Noun #PresentTense #Noun'],
    ['Они пекут блины', '#Pronoun #PresentTense #Noun'],
    ['Он идет домой', '#Pronoun #PresentTense #Adverb'],
    ['Она живет в Москве', '#Pronoun #PresentTense #Preposition #Noun'],
    ['Чай уже остыл', '#Noun #Adverb #PastTense'],
    // no verb follows a preposition
    ['Мы плывём к берегу', '#Pronoun #PresentTense #Preposition #Noun'],
    // the relative pronoun
    ['Книга, которую я читаю, интересная', '#Noun #Pronoun #Pronoun #PresentTense #Adjective'],
  ]
  arr.forEach(function (a) {
    const [str, match] = a
    const doc = nlp(str)
    t.equal(doc.match(match).text(), doc.text(), here + str)
  })
  // 'the bandit' is not a verb
  t.equal(nlp('Он бандит').has('#Verb'), false, here + 'no verb in он бандит')
  t.equal(nlp('Я Машу').has('#Verb'), false, here + 'no verb in я Машу')
  t.end()
})

// longer sentences - an adverb, an adjective or a verb that the lexicon does not have
test('level-2:', function (t) {
  const arr = [
    // the adverb of an adjective
    ['Бабушка аккуратно сложила полотенца', '#Noun #Adverb #PastTense #Noun'],
    ['В спальне тихо и уютно', '#Preposition #Noun #Adverb #Conjunction #Adverb'],
    ['Белка ловко прыгнула на ветку', '#Noun #Adverb #PastTense #Preposition #Noun'],
    // ..and of one that we do not know - beside a verb, or an adverb
    ['Она неохотно согласилась', '#Pronoun #Adverb #PastTense'],
    ['Врач тщательно осмотрел пациента', '#Noun #Adverb #PastTense #Noun'],
    ['Стало невыносимо душно', '#PastTense #Adverb #Adverb'],
    // ..but a neuter noun is a noun
    ['Мы купили зерно', '#Pronoun #PastTense #Noun'],
    ['Он вступил в войско', '#Pronoun #PastTense #Preposition #Noun'],
    ['Он пьёт молоко', '#Pronoun #PresentTense #Noun'],
    ['Мальчик разбил окошко', '#Noun #PastTense #Noun'],
    // adverbs that are not made from an adjective
    ['Сосед сверху слушает музыку', '#Noun #Adverb #PresentTense #Noun'],
    ['Я давно не видел брата', '#Pronoun #Adverb #Negative #PastTense #Noun'],
    ['Тётя вышла замуж', '#Noun #PastTense #Adverb'],
    // a verb with a prefix
    ['Я хочу вынести мусор', '#Pronoun #PresentTense #Infinitive #Noun'],
    ['Он помог донести чемоданы', '#Pronoun #PastTense #Infinitive #Noun'],
    ['Водитель объехал яму', '#Noun #PastTense #Noun'],
    // a second verb, for the same subject
    ['Мальчик упал и поцарапал локоть', '#Noun #PastTense #Conjunction #PastTense #Noun'],
    // the subject is before a relative clause
    ['Молоко, которое я купил вчера, уже прокисло', '#Noun #Pronoun #Pronoun #PastTense #Date #Adverb #PastTense'],
    // 'болеть' is 'to hurt'
    ['У дедушки сильно болит колено', '#Preposition #Noun #Adverb #PresentTense #Noun'],
    ['У меня болят глаза', '#Preposition #Pronoun #PresentTense #Noun'],
    // an adjective, in a row of them
    ['Он съел тарелку горячей гречневой каши', '#Pronoun #PastTense #Noun #Adjective #Adjective #Noun'],
    ['Она работает в крупной торговой компании', '#Pronoun #PresentTense #Preposition #Adjective #Adjective #Noun'],
    ['Шерстяной шарф очень тёплый', '#Adjective #Noun #Adverb #Adjective'],
    ['Дети играют возле проезжей дороги', '#Noun #PresentTense #Preposition #Adjective #Noun'],
    // ..but the instrumental of a noun is a noun
    ['Она гордится страной', '#Pronoun #Verb #Noun'],
    ['Он кивнул головой', '#Pronoun #PastTense #Noun'],
    ['У ключей квартиры есть брелок', '#Preposition #Noun #Noun #Copula #Noun'],
    // the short form of an adjective
    ['Сон и воздух полезны для здоровья', '#Noun #Conjunction #Noun #Adjective #Preposition #Noun'],
    // 'весь' is a determiner before its noun, and a pronoun alone
    ['Мы закрываем все окна', '#Pronoun #PresentTense #Determiner #Noun'],
    ['Директор пригласил всех сотрудников', '#Noun #PastTense #Determiner #Noun'],
    ['Игрушки лежат по всей квартире', '#Noun #PresentTense #Preposition #Determiner #Noun'],
    ['Все знают это правило', '#Pronoun #PresentTense #Determiner #Noun'],
    ['Он бегает быстрее всех в команде', '#Pronoun #PresentTense #Adverb #Pronoun #Preposition #Noun'],
    ['Я видел всё', '#Pronoun #PastTense #Pronoun'],
    // an adjective with no noun is the noun
    ['Рабочие быстро отремонтировали дорогу', '#Noun #Adverb #PastTense #Noun'],
    ['Полицейский вежливо показал дорогу', '#Noun #Adverb #PastTense #Noun'],
    ['По выходным мы катаемся на лыжах', '#Preposition #Noun #Pronoun #Verb #Preposition #Noun'],
    // a noun in '-й', in its cases
    ['Птица свила гнездо под крышей сарая', '#Noun #PastTense #Noun #Preposition #Noun #Noun'],
    ['Он выпил чаю', '#Pronoun #PastTense #Noun'],
    // a weekday, in its cases
    ['Мне нужно закончить работу до пятницы', '#Pronoun #Modal #Infinitive #Noun #Preposition #WeekDay'],
    ['План будет готов к понедельнику', '#Noun #Copula #Adjective #Preposition #WeekDay'],
    // 'дома' is 'at home', or 'of the house'
    ['Мы живём возле нашего дома', '#Pronoun #PresentTense #Preposition #Possessive #Noun'],
    ['В городе строят высокие дома', '#Preposition #Noun #PresentTense #Adjective #Noun'],
    ['Он сегодня дома', '#Pronoun #Date #Adverb'],
    // a comparative after a verb is its adverb
    ['Поезд идёт быстрее', '#Noun #PresentTense #Adverb'],
    ['Она стала спокойнее', '#Pronoun #PastTense #Adverb'],
    // no verb follows a number, or an oblique adjective
    ['На балконе стоят два деревянных стула', '#Preposition #Noun #PresentTense #Value #Adjective #Noun'],
    // ..and an imperative does not follow the object of a verb
    ['Бабушка кладёт в тесто щепотку соли', '#Noun #PresentTense #Preposition #Noun #Noun #Noun'],
    // a preposition with no noun is an adverb
    ['Девочка, которая живёт напротив, учится в школе', '#Noun #Pronoun #PresentTense #Adverb #Verb #Preposition #Noun'],
    ['Мы прошли мимо старого парка', '#Pronoun #PastTense #Preposition #Adjective #Noun'],
    ['Напротив дома есть аптека', '#Preposition #Noun #Copula #Noun'],
  ]
  arr.forEach(function (a) {
    const [str, match] = a
    const doc = nlp(str)
    t.equal(doc.match(match).text(), doc.text(), here + str)
  })
  t.end()
})

test('quantity-words, small words, and everyday verbs:', function (t) {
  const arr = [
    // 'несколько' is an adverb, like 'много' - its cases are a determiner
    ['Продавец показал нам несколько красивых ваз', '#Noun #PastTense #Pronoun #Adverb #Adjective #Noun'],
    ['У меня много друзей', '#Preposition #Pronoun #Adverb #Noun'],
    ['В нескольких домах нет света', '#Preposition #Determiner #Noun #Negative #Noun'],
    // 'многие' and 'некоторые' are a determiner before their noun, and a pronoun alone
    ['Многие люди знают это', '#Determiner #Noun #PresentTense #Pronoun'],
    ['Многие знают это', '#Pronoun #PresentTense #Pronoun'],
    ['Некоторые из них ушли', '#Pronoun #Preposition #Pronoun #PastTense'],
    ['Он пришёл позже остальных', '#Pronoun #PastTense #Adverb #Pronoun'],
    ['У меня нет никаких проблем', '#Preposition #Pronoun #Negative #Determiner #Noun'],
    ['Какой-то человек звонил', '#Determiner #Noun #PastTense'],
    // small adverbs
    ['Почему ты так рано ушёл', '#QuestionWord #Pronoun #Adverb #Adverb #PastTense'],
    ['Тогда я ушёл', '#Adverb #Pronoun #PastTense'],
    ['Иначе мы опоздаем', '#Adverb #Pronoun #FutureTense'],
    ['Мне некогда', '#Pronoun #Adverb'],
    ['Он гораздо выше', '#Pronoun #Adverb #Adjective'],
    ['Вряд ли он придёт', '#Adverb #Particle #Pronoun #FutureTense'],
    ['Он вяло ответил', '#Pronoun #Adverb #PastTense'],
    // ..conjunctions, and pronouns
    ['Поскольку шёл дождь, мы остались дома', '#Conjunction #PastTense #Noun #Pronoun #PastTense #Adverb'],
    ['Если хочешь, то иди', '#Conjunction #PresentTense #Conjunction #Imperative'],
    ['В то утро шёл дождь', '#Preposition #Determiner #Noun #PastTense #Noun'],
    ['Ему нечего сказать', '#Pronoun #Pronoun #Infinitive'],
    ['Он кое-что знает', '#Pronoun #Pronoun #PresentTense'],
    ['О чём ты думаешь?', '#Preposition #QuestionWord #Pronoun #PresentTense'],
    // everyday verbs, with a past that drops its '-ну-'
    ['Ребёнок уснул, пока мама читала ему сказку', '#Noun #PastTense #Conjunction #Noun #PastTense #Pronoun #Noun'],
    ['Ребёнок уснул', '#Noun #PastTense'],
    ['Суп прокис', '#Noun #PastTense'],
    ['Свет погас', '#Noun #PastTense'],
    ['Он промок под дождём', '#Pronoun #PastTense #Preposition #Noun'],
    ['Бельё высохло на солнце', '#Noun #PastTense #Preposition #Noun'],
    ['Она испекла пирог', '#Pronoun #PastTense #Noun'],
    ['Кошка мурлычет на диване', '#Noun #PresentTense #Preposition #Noun'],
    ['Я учу стихи', '#Pronoun #PresentTense #Noun'],
    ['Мы проснёмся рано', '#Pronoun #FutureTense #Adverb'],
    // an unknown verb in '-нул' needs only its subject
    ['Мальчик всхлипнул', '#Noun #PastTense'],
    ['Кот фыркнул', '#Noun #PastTense'],
    // ..but these are nouns
    ['Замок стоит на холме', '#Noun #PresentTense #Preposition #Noun'],
    ['Старик взял посох', '#Noun #PastTense #Noun'],
    ['Отец купил бокал', '#Noun #PastTense #Noun'],
    ['Брат генерал', '#Noun #Noun'],
    ['Сын журнал на стол', '#Noun #Noun #Preposition #Noun'],
    ['На столе лежит стих', '#Preposition #Noun #PresentTense #Noun'],
    // no imperative follows a preposition
    ['Она плачет от грусти', '#Pronoun #PresentTense #Preposition #Noun'],
  ]
  arr.forEach(function (a) {
    const [str, match] = a
    const doc = nlp(str)
    t.equal(doc.match(match).text(), doc.text(), here + str)
  })
  // the new verbs conjugate from their own rows
  const { toPast, toPresent } = nlp.methods().two.transform.verb
  t.equal(toPast('прокиснуть').masc, 'прокис', here + 'прокис')
  t.equal(toPast('испечь').fem, 'испекла', here + 'испекла')
  t.equal(toPast('замёрзнуть').plural, 'замёрзли', here + 'замёрзли')
  t.equal(toPresent('уснуть').third, 'уснёт', here + 'уснёт')
  t.equal(toPresent('мурлыкать').thirdPlural, 'мурлычут', here + 'мурлычут')
  t.end()
})

test('comparative-adverb:', function (t) {
  // after a verb and its object, a clause-final comparative is an adverb
  t.equal(nlp('можно купить хорошие вещи дешевле').match('#Adverb').text(), 'дешевле', here + 'купить вещи дешевле')
  t.equal(nlp('я хочу читать книги чаще').match('#Adverb').text(), 'чаще', here + 'читать книги чаще')
  // with no verb, it describes the noun
  t.equal(nlp('эта книга дешевле').match('#Adjective').text(), 'дешевле', here + 'книга дешевле')
  t.equal(nlp('она старше брата').match('#Adjective').text(), 'старше', here + 'старше брата')
  t.end()
})
