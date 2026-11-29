// an unknown word falls-back to a noun - but a clause needs a verb.
// if there is none, and the word ends like one, and agrees with the subject beside it,
// then it is the verb - 'я пылесошу ковёр', 'звонок звенит', 'бабушка испекла пирог'
// these endings are shared with nouns ('кредит', 'кукла', 'рубли'), so the subject must agree.

const hasPunct = /[,;:.!?()«»"—–]/
// words that may sit between a subject and its verb - 'он не звенит', 'она уже испекла'
const between = ['Negative', 'Adverb', 'Particle', 'Date']
// words that come before a noun, in a noun-phrase
const beforeNoun = ['Adjective', 'Determiner', 'Possessive', 'Value']

const nominative = new Set(['я', 'ты', 'он', 'она', 'оно', 'мы', 'вы', 'они', 'кто', 'все', 'всё'])

// each ending, and the subjects that it agrees with
// 'nominal' endings are a nominative noun just as often - 'она кукла', 'он бандит', 'они рубли'
// 'needsAfter' endings are too common on nouns to stand alone - 'билет', 'полёт', 'приём'
const forms = [
  // 'я пылесошу' - but not the dative or accusative of a noun - 'я учителю', 'я Машу'
  { ending: /[а-яё]{3,}[ую]$/, tags: ['PresentTense', 'FirstPerson'], pronouns: ['я'], oblique: true },
  // 'звонок звенит', 'она молчит'
  { ending: /[а-яё]{2,}ит$/, tags: ['PresentTense', 'ThirdPerson'], pronouns: ['он', 'она', 'оно', 'кто'], noun: /[^ыи]$/, after: true, nominal: true },
  // 'пекарь печёт хлеб', 'он печет хлеб'
  { ending: /[а-яё]{2,}ёт$/, tags: ['PresentTense', 'ThirdPerson'], pronouns: ['он', 'она', 'оно', 'кто'], noun: /[^ыи]$/, nominal: true, needsAfter: true },
  { ending: /[а-яё]{2,}[бвгджзклмнпрстхчшщ]ет$/, tags: ['PresentTense', 'ThirdPerson'], pronouns: ['он', 'она', 'оно', 'кто'], noun: /[^ыи]$/, nominal: true, needsAfter: true },
  // 'мы печём хлеб'
  { ending: /[а-яё]{2,}ём$/, tags: ['PresentTense', 'FirstPersonPlural'], pronouns: ['мы'], needsAfter: true },
  // 'они молчат', 'дети кричат'
  { ending: /[а-яё]{2,}[ая]т$/, tags: ['PresentTense', 'ThirdPersonPlural'], pronouns: ['они'], noun: /[ыи]$/, nominal: true },
  // 'они пекут хлеб'
  { ending: /[а-яё]{2,}[ую]т$/, tags: ['PresentTense', 'ThirdPersonPlural'], pronouns: ['они'], noun: /[ыи]$/, nominal: true, needsAfter: true },
  // 'мальчик всхлипнул', 'кот фыркнул' - no noun ends in '-нул'
  { ending: /[а-яё]{2,}[бвгджзклмнпрстфхчшщ]нул$/, tags: ['PastTense'], pronouns: ['он', 'я', 'ты', 'кто'], noun: /[^аяоеёыиь]$/ },
  // 'чай уже остыл', 'он уронил чашку' - but 'журнал', 'вокзал' and 'стул' are nouns, so a noun needs more beside it
  { ending: /[а-яё]{2,}[аиыеяу]л$/, tags: ['PastTense'], pronouns: ['он', 'я', 'ты', 'кто'], noun: /[^аяоеёыиь]$/, nominal: true, strict: true },
  // 'бабушка испекла', 'колено опухло', 'дети замёрзли'
  { ending: /[а-яё]{2,}[бвгджзкпрстхчшщ]ла$/, tags: ['PastTense'], pronouns: ['она', 'я', 'ты'], noun: /[аяь]$/, nominal: true },
  { ending: /[а-яё]{2,}[бвгджзкпрстхчшщ]ло$/, tags: ['PastTense'], pronouns: ['оно', 'всё', 'все'], noun: /[оеё]$/, nominal: true },
  { ending: /[а-яё]{2,}[бвгджзкпрстхчшщ]ли$/, tags: ['PastTense'], pronouns: ['они', 'мы', 'вы'], noun: /[ыи]$/, nominal: true },
]

// is this a case of a noun that we know? - 'учителю' is 'учитель', 'сестру' is 'сестра'
const nounEnds = ['', 'ь', 'а', 'я', 'й', 'о', 'е']
const isNounCase = function (str, lexicon) {
  const stem = str.slice(0, -1)
  return nounEnds.some(end => {
    const found = lexicon[stem + end]
    return found !== undefined && [].concat(found).some(tag => /Noun$|Name$|^Person$/.test(tag))
  })
}

// 'упал и поцарапал', 'открыла, но не прочитала'
const joins = new Set(['и', 'а', 'но', 'или', 'да'])
const pastEnd = /[аиыеяу](л|ла|ло|ли)$/

// the first and last word of this clause
const clauseOf = function (terms, i) {
  let start = i
  while (start > 0 && !hasPunct.test(terms[start - 1].post)) {
    start -= 1
  }
  let end = i
  while (end < terms.length - 1 && !hasPunct.test(terms[end].post)) {
    end += 1
  }
  return [start, end]
}

// is this noun in the nominative? - not 'в доме', 'с моим братом'
const isSubject = function (terms, n, start) {
  let k = n - 1
  while (k >= start && beforeNoun.some(tag => terms[k].tags.has(tag))) {
    k -= 1
  }
  return k < start || !terms[k].tags.has('Preposition')
}

const agrees = function (subject, form) {
  if (subject.tags.has('Pronoun')) {
    return form.pronouns.includes(subject.normal)
  }
  return Boolean(form.noun) && form.noun.test(subject.normal)
}

const verbContext = function (terms, i, world) {
  const term = terms[i]
  const form = forms.find(obj => obj.ending.test(term.normal))
  if (!form) {
    return null
  }
  // a name is no verb - 'я Машу'
  if (i > 0 && /^[А-ЯЁ]/.test(term.text)) {
    return null
  }
  if (form.oblique && isNounCase(term.normal, world.model.one.lexicon)) {
    return null
  }
  const [start, end] = clauseOf(terms, i)
  // 'брат поэт' - these need an object, or a place, after them
  if (form.needsAfter && (i === end || terms[i + 1].tags.has('Conjunction'))) {
    return null
  }
  // a second verb, for the same subject - 'мальчик упал и [поцарапал] локоть'
  if (pastEnd.test(term.normal) && i > start && i < end && joins.has(terms[i - 1].normal)) {
    const ending = term.normal.match(pastEnd)[0].replace(/^[^л]*/, '')
    const first = terms.slice(start, i - 1).find(t => t.tags.has('PastTense') && !t.tags.has('Copula'))
    const after = terms[i + 1]
    const hasObject = after.tags.has('Noun') || after.tags.has('Adjective') || after.tags.has('Possessive') || after.tags.has('Preposition') || after.tags.has('Determiner')
    if (first && hasObject && first.normal.replace(/(ся|сь)$/, '').endsWith(ending)) {
      term.tags.clear()
      world.methods.one.setTag([term], 'PastTense', world, false, '3-second-verb')
      term.confidence = 0.6
      return true
    }
  }
  // the clause has its verb already
  for (let k = start; k <= end; k += 1) {
    if (k !== i && (terms[k].tags.has('Verb') || terms[k].tags.has('Modal'))) {
      return null
    }
  }
  // 'в кредит', 'мой визит', 'большой аппетит', 'два рубли'
  const before = terms[i - 1]
  if (i > start && (before.tags.has('Preposition') || beforeNoun.some(tag => before.tags.has(tag)))) {
    return null
  }
  // step back to the subject - 'звонок [звенит]'
  let n = i - 1
  while (n >= start && between.some(tag => terms[n].tags.has(tag))) {
    n -= 1
  }
  const subject = terms[n]
  // with nothing else to go on, 'она кукла' is a noun
  if (form.nominal && i === end && n === i - 1 && n >= start && subject.tags.has('Pronoun')) {
    return null
  }
  // 'брат генерал' - a noun and a noun
  if (form.strict && i === end && n === i - 1 && n >= start && !subject.tags.has('Pronoun')) {
    return null
  }
  let found = false
  // the subject is before a 'который' clause - 'молоко, которое я купил, уже [прокисло]'
  if (n < start && start > 1 && form.noun && !form.needsAfter) {
    let k = start - 1
    while (k > 0 && !hasPunct.test(terms[k - 1].post)) {
      k -= 1
    }
    const head = terms[k - 1]
    if (k > 0 && /^котор/.test(terms[k].normal) && head.tags.has('Noun') && !head.tags.has('Pronoun')) {
      found = form.noun.test(head.normal) && isSubject(terms, k - 1, 0)
    }
  }
  if (!found && n >= start && subject.tags.has('Noun')) {
    if (subject.tags.has('Pronoun')) {
      found = nominative.has(subject.normal) && agrees(subject, form)
    } else {
      found = agrees(subject, form) && isSubject(terms, n, start)
    }
  }
  // the subject comes after it - 'у меня [болит] спина'
  if (!found && form.after && n >= start && subject.tags.has('Pronoun') && !nominative.has(subject.normal)) {
    const after = terms[i + 1]
    found = i < end && after.tags.has('Noun') && !after.tags.has('Pronoun') && form.noun.test(after.normal)
  }
  if (!found) {
    return null
  }
  term.tags.clear()
  world.methods.one.setTag([term], form.tags, world, false, '3-verb-context')
  term.confidence = 0.6
  return true
}
export default verbContext
