// rules that need more than a match can say - the end of the sentence, or the whole clause before a word

const hasComma = /[,:;—–]/
const isQuestion = /\?/

// these are a conjunction, a pronoun or a determiner too - 'я знаю, что он дома'
// they are a question-word when they lead a question - 'что ты читаешь?', 'с кем он говорит?'
const questionWords = new Set([
  'где', 'когда', 'как', 'что', 'чего', 'чему', 'чем', 'чём',
  'кто', 'кого', 'кому', 'кем', 'ком',
  'какой', 'какая', 'какое', 'какие', 'какого', 'какому', 'каким', 'какую', 'каком', 'каких', 'какими',
  'чей', 'чья', 'чьё', 'чье', 'чьи', 'чьего', 'чьей', 'чьему', 'чьим', 'чью', 'чьём', 'чьем', 'чьих', 'чьими',
])
// small words that may come before it - 'а где он?', 'ну и что?', 'о чём ты думаешь?'
const leadIn = new Set(['а', 'и', 'но', 'ну', 'так', 'же'])

// is this word the first real word of the sentence, or of its clause?
const leadsClause = function (terms, i) {
  let n = i - 1
  // step back over 'а', 'ну', and prepositions
  while (n >= 0 && !hasComma.test(terms[n].post) && (leadIn.has(terms[n].normal) || terms[n].tags.has('Preposition'))) {
    n -= 1
  }
  if (n < 0) {
    return true
  }
  if (!hasComma.test(terms[n].post)) {
    return false
  }
  // 'привет, где ты был?', 'мама, что это?' - but not 'ты знаешь, что он пришёл?'
  return !terms.slice(0, n + 1).some(t => t.tags.has('Verb') || t.tags.has('QuestionWord'))
}

const tagQuestions = function (terms, world) {
  const last = terms[terms.length - 1]
  if (!last || !isQuestion.test(last.post)) {
    return
  }
  const setTag = world.methods.one.setTag
  terms.forEach((term, i) => {
    if (questionWords.has(term.normal) && leadsClause(terms, i)) {
      setTag([term], 'QuestionWord', world, false, 'leads-question')
    }
  })
}

// 'его', 'её' and 'их' are 'him', 'her' and 'them' - but 'his', 'her' and 'their' before a noun
const thirdPerson = new Set(['его', 'её', 'ее', 'их'])

const isName = term => term.tags.has('ProperNoun') || term.tags.has('Person')

const tagPossessives = function (terms, world) {
  const setTag = world.methods.one.setTag
  terms.forEach((term, i) => {
    if (!thirdPerson.has(term.normal) || !term.tags.has('Pronoun') || /[,:;.!?—–]/.test(term.post)) {
      return
    }
    // 'его новая машина'
    let n = i + 1
    while (terms[n] && terms[n].tags.has('Adjective') && !hasComma.test(terms[n].post)) {
      n += 1
    }
    const noun = terms[n]
    if (!noun || !noun.tags.has('Noun') || noun.tags.has('Pronoun') || noun.tags.has('Date')) {
      return
    }
    // 'мы назвали его Максом'
    if (isName(noun) && terms[i - 1] && terms[i - 1].tags.has('Verb')) {
      return
    }
    setTag([term], 'Possessive', world, false, 'его-noun')
  })
}

// these are an interjection only when they stand alone - 'да, я знаю', 'пока!', 'простите, где банк?'
const loneWords = new Set(['да', 'пока', 'извините', 'извини', 'простите', 'прости'])
const endsClause = /[,:;.!?—–]/

const tagExpressions = function (terms, world) {
  const { setTag, unTag } = world.methods.one
  terms.forEach((term, i) => {
    if (!loneWords.has(term.normal) || !(i === terms.length - 1 || endsClause.test(term.post))) {
      return
    }
    if (i === 0 || endsClause.test(terms[i - 1].post)) {
      // nothing in the tagset says that an expression is not a conjunction
      unTag([term], 'Conjunction', world.model.one.tagSet)
      setTag([term], 'Expression', world, false, 'lone-expression')
    }
  })
}

// an adjective with no noun to describe is the noun - 'говорит с рабочими', 'больной лежит в постели'
const fullForm = /(ый|ий|ой|ая|яя|ое|ее|ые|ие)$/
const isFinite = term => term.tags.has('Verb') && !term.tags.has('Copula') && !term.tags.has('Infinitive') && !term.tags.has('Imperative') && !term.tags.has('Gerund')

const subjects = new Set(['я', 'ты', 'он', 'она', 'оно', 'мы', 'вы', 'они'])

const tagSubstantives = function (terms, world) {
  const setTag = world.methods.one.setTag
  terms.forEach((term, i) => {
    if (!term.tags.has('Adjective') || term.tags.has('Comparative') || term.tags.has('Value')) {
      return
    }
    const before = terms[i - 1]
    const after = terms[i + 1]
    const isEnd = !after || endsClause.test(term.post)
    // 'за больными', 'с рабочими говорит' - but not 'в большом доме', 'в новом красном'
    if (before && before.tags.has('Preposition') && !endsClause.test(before.post)) {
      // 'по выходным мы катаемся'
      const isSubject = after && after.tags.has('Pronoun') && !after.tags.has('Possessive') && subjects.has(after.normal)
      if (isEnd || after.tags.has('Verb') || after.tags.has('Preposition') || isSubject) {
        setTag([term], 'Noun', world, false, 'preposition-adjective')
      }
      return
    }
    // 'пожарный тушит огонь', 'этот больной спит' - but not 'красивая была девушка'
    const leads = i === 0 || endsClause.test(before.post) || before.tags.has('Determiner') || before.tags.has('Possessive')
    // 'рабочие быстро отремонтировали дорогу'
    let n = i + 1
    while (terms[n] && terms[n].tags.has('Adverb') && !endsClause.test(terms[n - 1].post)) {
      n += 1
    }
    const verb = terms[n]
    if (leads && verb && !endsClause.test(terms[n - 1].post) && isFinite(verb) && fullForm.test(term.normal)) {
      setTag([term], 'Noun', world, false, 'adjective-verb')
    }
  })
}

// 'это' is 'this is..' at the start - 'это книга' - but a determiner after a verb - 'я хочу это пальто'
const neuter = /([ое]|мя)$/
const tagThis = function (terms, world) {
  terms.forEach((term, i) => {
    const before = terms[i - 1]
    if (term.normal !== 'это' || !before || endsClause.test(before.post) || endsClause.test(term.post)) {
      return
    }
    if (!isFinite(before) && !before.tags.has('Preposition') && !before.tags.has('Infinitive')) {
      return
    }
    // 'это серое пальто'
    let n = i + 1
    while (terms[n] && terms[n].tags.has('Adjective') && neuter.test(terms[n].normal) && !endsClause.test(terms[n].post)) {
      n += 1
    }
    const noun = terms[n]
    if (noun && noun.tags.has('Noun') && !noun.tags.has('Pronoun') && neuter.test(noun.normal)) {
      term.tags.clear()
      world.methods.one.setTag([term], 'Determiner', world, false, 'это-noun')
    }
  })
}

// 'утром' is an adverb - but a noun when a word describes it - 'этим утром', 'ранним утром', 'прошлой зимой'
// (the word must agree with it - not 'улица тихая ночью')
const timeOfDay = {
  утром: /[ыи]м$/, вечером: /[ыи]м$/, днём: /[ыи]м$/, днем: /[ыи]м$/, летом: /[ыи]м$/,
  ночью: /[оеё]й$/, зимой: /[оеё]й$/, весной: /[оеё]й$/, осенью: /[оеё]й$/,
}
const tagTimeOfDay = function (terms, world) {
  terms.forEach((term, i) => {
    const before = terms[i - 1]
    if (!before || !timeOfDay.hasOwnProperty(term.normal) || !term.tags.has('Adverb') || endsClause.test(before.post)) {
      return
    }
    if ((before.tags.has('Determiner') || before.tags.has('Adjective')) && timeOfDay[term.normal].test(before.normal)) {
      term.tags.clear()
      world.methods.one.setTag([term], 'Noun', world, false, 'этим-утром')
    }
  })
}

// a capitalised word in the middle of a sentence is a name, not a verb - 'я вижу Машу' is not 'я машу'
const tagNames = function (terms, world) {
  terms.forEach((term, i) => {
    if (i === 0 || !isFinite(term) || !/^[А-ЯЁ][а-яё]+$/.test(term.text) || /[.!?:;«"„—–]/.test(terms[i - 1].post + term.pre)) {
      return
    }
    // (leave an all-titlecased headline alone)
    if (terms.length > 2 && terms.every(t => /^[^а-яё]/.test(t.text))) {
      return
    }
    term.tags.clear()
    world.methods.one.setTag([term], 'ProperNoun', world, false, 'titlecase-verb')
  })
}

// the prepositions that are never an adverb - not 'мимо', 'после', 'вокруг'
const corePrep = new Set([
  'в', 'во', 'на', 'к', 'ко', 'с', 'со', 'у', 'о', 'об', 'обо', 'от', 'ото', 'до', 'из', 'изо', 'за', 'по', 'под', 'подо',
  'над', 'при', 'про', 'для', 'без', 'безо', 'через', 'перед', 'передо', 'между', 'из-за', 'из-под', 'ради', 'среди',
])
const afterPrep = (terms, i) => i > 0 && corePrep.has(terms[i - 1].normal) && terms[i - 1].tags.has('Preposition') && !endsClause.test(terms[i - 1].post)

// no verb follows a preposition - 'к берегу' is not 'я берегу', 'о душе' is not 'души'
const tagPrepositionNoun = function (terms, world) {
  terms.forEach((term, i) => {
    if (afterPrep(terms, i) && isFinite(term) && !term.tags.has('Modal') && !term.tags.has('PastTense')) {
      term.tags.clear()
      world.methods.one.setTag([term], 'Noun', world, false, 'preposition-verb')
    }
    // ..nor an imperative - 'от грусти', 'без соли'
    if (afterPrep(terms, i) && term.tags.has('Imperative') && !term.tags.has('Copula')) {
      term.tags.clear()
      world.methods.one.setTag([term], 'Noun', world, false, 'preposition-imperative')
    }
  })
}

// an adjective-noun is an adjective again, before a noun that it agrees with -
//  'ванная комната', 'в столовой ложке', 'животное масло'
const agreement = [
  [/(ая|яя)$/, /[аяь]$/],
  [/(ую|юю)$/, /[уюь]$/],
  [/(ой|ей)$/, /(е|и|ой|ей|ью)$/],
  [/(ые|ие)$/, /[ыи]$/],
  [/(ое|ее)$/, /([оеё]|мя)$/],
]
const tagAdjectiveAgain = function (terms, world) {
  const forms = world.model.two.substantiveForms || {}
  terms.forEach((term, i) => {
    const after = terms[i + 1]
    if (!after || !forms.hasOwnProperty(term.normal) || !term.tags.has('Noun') || endsClause.test(term.post)) {
      return
    }
    if (!after.tags.has('Noun') || after.tags.has('Pronoun') || after.tags.has('ProperNoun') || after.tags.has('Date')) {
      return
    }
    // 'в столовой школы' is 'the cafeteria of the school'
    if (/(ой|ей)$/.test(term.normal) && /[ыи]$/.test(after.normal)) {
      return
    }
    if (agreement.some(a => a[0].test(term.normal) && a[1].test(after.normal))) {
      term.tags.clear()
      world.methods.one.setTag([term], 'Adjective', world, false, 'adjective-noun-again')
    }
  })
}

// the adverb of an adjective is its neuter short-form, and some are a noun too - 'тепло костра', 'моё добро'
// a noun, when a neuter word describes it, or after a preposition - 'это тепло', 'в тепло'
const nounToo = new Set(['тепло', 'худо', 'благо'])
const neuterWord = /(ое|ее|ё|то|это|ше|всё)$/
const tagAdverbNoun = function (terms, world) {
  const adverbs = world.model.two.adverbForms || {}
  terms.forEach((term, i) => {
    if (!term.tags.has('Adverb') || !(adverbs.hasOwnProperty(term.normal) || nounToo.has(term.normal))) {
      return
    }
    const before = terms[i - 1]
    const after = terms[i + 1]
    let isNoun = afterPrep(terms, i)
    if (!isNoun && before && !endsClause.test(before.post)) {
      const describes = before.tags.has('Determiner') || before.tags.has('Possessive') || before.tags.has('Adjective')
      isNoun = describes && neuterWord.test(before.normal)
    }
    // the subject of a verb - 'тепло костра греет руки'
    if (!isNoun && nounToo.has(term.normal) && (i === 0 || endsClause.test(before.post)) && after && !endsClause.test(term.post)) {
      const verb = terms[i + 2]
      const isGenitive = after.tags.has('Noun') && !after.tags.has('Pronoun') && /[аяыи]$/.test(after.normal)
      isNoun = isGenitive && !endsClause.test(after.post) && verb !== undefined && isFinite(verb)
    }
    if (isNoun) {
      term.tags.clear()
      world.methods.one.setTag([term], 'Noun', world, false, 'adverb-noun')
    }
  })
}

// 'весь' in its cases is a determiner before its noun - 'все окна', 'всей семьёй' - and a pronoun alone - 'все знают'
const allForms = new Set(['все', 'всё', 'всего', 'всей', 'всему', 'всем', 'всеми', 'всех', 'всю', 'всём'])
// the nouns that 'все' and 'всё' can go with
const allAgrees = { все: /[ыиая]$/, всё: /([оеёя]|мя)$/ }
const tagAll = function (terms, world) {
  terms.forEach((term, i) => {
    if (!allForms.has(term.normal) || !term.tags.has('Pronoun') || endsClause.test(term.post)) {
      return
    }
    // 'все новые книги', 'всей нашей семьёй'
    let n = i + 1
    while (terms[n] && (terms[n].tags.has('Adjective') || terms[n].tags.has('Possessive') || terms[n].tags.has('Determiner')) && !endsClause.test(terms[n].post)) {
      n += 1
    }
    const noun = terms[n]
    if (!noun || !noun.tags.has('Noun') || noun.tags.has('Pronoun') || noun.tags.has('ProperNoun')) {
      return
    }
    // 'всего' is 'only', before a number or a bare noun - 'всего час'
    if (term.normal === 'всего' && !/[аяыи]$/.test(noun.normal)) {
      return
    }
    const agrees = allAgrees[term.normal]
    if (agrees && !agrees.test(noun.normal)) {
      return
    }
    term.tags.clear()
    world.methods.one.setTag([term], 'Determiner', world, false, 'весь-noun')
  })
}

// 'многие', 'некоторые' and 'нескольких' are a determiner before their noun - 'многие люди' -
// and a pronoun alone - 'многие знают', 'некоторые из них'
const isQuantifier = /^(не)?мног(ие|их|им|ими)$|^некотор|^нескольк(их|им|ими)$|^остальн(ые|ых|ым|ыми)$/
const tagQuantifier = function (terms, world) {
  terms.forEach((term, i) => {
    if (!term.tags.has('Determiner') || !isQuantifier.test(term.normal)) {
      return
    }
    // 'многие новые книги', 'некоторые наши друзья'
    let n = i + 1
    if (!endsClause.test(term.post)) {
      while (terms[n] && (terms[n].tags.has('Adjective') || terms[n].tags.has('Possessive')) && !endsClause.test(terms[n].post)) {
        n += 1
      }
    }
    const noun = terms[n]
    const hasNoun = !endsClause.test(term.post) && noun && noun.tags.has('Noun') && !noun.tags.has('Pronoun')
    if (!hasNoun) {
      term.tags.clear()
      world.methods.one.setTag([term], 'Pronoun', world, false, 'многие-alone')
    }
  })
}

// 'то' is 'that' - a determiner before its noun ('в то утро'), and 'then' after an 'if' - 'если хочешь, то иди'
const tagThen = function (terms, world) {
  terms.forEach((term, i) => {
    if (term.normal !== 'то' || !term.tags.has('Pronoun')) {
      return
    }
    const before = terms[i - 1]
    const after = terms[i + 1]
    if (before && /,/.test(before.post) && terms.slice(0, i).some(t => t.normal === 'если' || t.normal === 'раз' || t.normal === 'когда')) {
      term.tags.clear()
      world.methods.one.setTag([term], 'Conjunction', world, false, 'если-то')
      return
    }
    // 'в то время', 'то окно'
    if (after && !endsClause.test(term.post) && after.tags.has('Noun') && !after.tags.has('Pronoun') && /([оеё]|мя)$/.test(after.normal)) {
      term.tags.clear()
      world.methods.one.setTag([term], 'Determiner', world, false, 'то-noun')
    }
  })
}

// 'дома' is 'at home' - but 'of the house' or 'houses' when a word describes it - 'нашего дома', 'высокие дома'
const tagHouse = function (terms, world) {
  terms.forEach((term, i) => {
    const before = terms[i - 1]
    if (term.normal !== 'дома' || !before || !term.tags.has('Adverb') || endsClause.test(before.post)) {
      return
    }
    const describes = before.tags.has('Adjective') || before.tags.has('Possessive') || before.tags.has('Determiner')
    if ((describes && /(ого|его|ые|ие|их|ых|ши|ти|ои)$/.test(before.normal)) || before.tags.has('Cardinal')) {
      term.tags.clear()
      world.methods.one.setTag([term], 'Noun', world, false, 'нашего-дома')
    }
  })
}

// an imperative has no place after the object of another verb - 'кладёт щепотку соли' is not 'соли!'
const tagImperativeNoun = function (terms, world) {
  terms.forEach((term, i) => {
    const before = terms[i - 1]
    if (!before || !term.tags.has('Imperative') || term.tags.has('Copula') || endsClause.test(before.post)) {
      return
    }
    if (!before.tags.has('Noun') || before.tags.has('Pronoun') || before.tags.has('ProperNoun')) {
      return
    }
    // the clause has its verb already
    let hasVerb = false
    for (let k = i - 2; k >= 0 && !endsClause.test(terms[k].post); k -= 1) {
      hasVerb = hasVerb || isFinite(terms[k])
    }
    if (hasVerb) {
      term.tags.clear()
      world.methods.one.setTag([term], 'Noun', world, false, 'object-imperative')
    }
  })
}

// these prepositions are an adverb, with no noun after them - 'она живёт напротив', 'он прошёл мимо'
const prepAdverb = new Set(['напротив', 'мимо', 'вокруг', 'около', 'рядом', 'внутри', 'снаружи', 'впереди', 'позади', 'сзади', 'вблизи', 'поблизости', 'после'])
const tagPrepAdverb = function (terms, world) {
  terms.forEach((term, i) => {
    if (!prepAdverb.has(term.normal) || !term.tags.has('Preposition')) {
      return
    }
    const after = terms[i + 1]
    if (!after || endsClause.test(term.post) || isFinite(after) || after.tags.has('Preposition') || after.tags.has('Conjunction')) {
      term.tags.clear()
      world.methods.one.setTag([term], 'Adverb', world, false, 'preposition-alone')
    }
  })
}

// a comparative ending its clause, after a verb and its object, says how it was done - 'купить вещи [дешевле]'
// - with no verb it describes the noun - 'эта книга дешевле'
const tagComparativeAdverb = function (terms, world) {
  terms.forEach((term, i) => {
    const before = terms[i - 1]
    const isLast = i === terms.length - 1 || endsClause.test(term.post)
    if (!term.tags.has('Comparative') || term.tags.has('Adverb') || !isLast || !before) {
      return
    }
    if (!before.tags.has('Noun') || endsClause.test(before.post)) {
      return
    }
    // look back through this clause for the verb
    for (let k = i - 2; k >= 0 && !endsClause.test(terms[k].post); k -= 1) {
      if (terms[k].tags.has('Verb') && !terms[k].tags.has('Copula') && !terms[k].tags.has('Modal')) {
        term.tags.clear()
        world.methods.one.setTag([term], 'Adverb', world, false, 'verb-object-comparative')
        return
      }
    }
  })
}

const context = function (view) {
  const world = view.world
  view.docs.forEach(terms => {
    tagExpressions(terms, world)
    tagNames(terms, world)
    tagPrepositionNoun(terms, world)
    tagAdjectiveAgain(terms, world)
    tagAdverbNoun(terms, world)
    tagAll(terms, world)
    tagQuantifier(terms, world)
    tagThen(terms, world)
    tagHouse(terms, world)
    tagImperativeNoun(terms, world)
    tagPrepAdverb(terms, world)
    tagComparativeAdverb(terms, world)
    tagQuestions(terms, world)
    tagPossessives(terms, world)
    tagSubstantives(terms, world)
    tagThis(terms, world)
    tagTimeOfDay(terms, world)
  })
}
export default context
