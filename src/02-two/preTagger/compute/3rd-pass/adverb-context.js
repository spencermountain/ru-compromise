// the adverb of an adjective ends in '-о' - 'осторожно', 'ловко', 'терпеливо' - and so does a neuter noun - 'окно', 'войско'.
// the adjectives that we know have their adverb in the lexicon.
// an unknown word is an adverb only when it ends like one, and sits where one does - beside a verb, or another adverb.

// '-дно', '-тно', '-чно' / '-вко', '-дко', '-рко' / '-иво', '-ево', '-ково' / '-имо', '-аемо'
const adverbEnd = /^[а-яё]{3,}([бвгджзклмнпрстхчшщь]но|[бвгджзлмнпрстхь]ко|[иеё]во|ково|[иае]мо)$/
// neuter nouns with these endings
const nouns = new Set([
  'окно', 'зерно', 'пятно', 'бревно', 'полотно', 'сукно', 'волокно', 'судно', 'звено', 'гумно', 'рядно',
  'войско', 'облако', 'яблоко', 'молоко', 'пиво', 'дерево', 'зарево', 'варево', 'месиво', 'чтиво', 'огниво', 'курево',
])
const hasPunct = /[,;:.!?()«»"—–]/
// words that an adverb does not follow - 'это окно', 'большое зерно', 'в войско', 'два пятна'
const beforeNoun = ['Determiner', 'Adjective', 'Possessive', 'Preposition', 'Value']
const joins = new Set(['и', 'но', 'или', 'а'])

const isVerb = term => term.tags.has('Verb') || term.tags.has('Modal')

const adverbContext = function (terms, i, world) {
  const term = terms[i]
  if (!adverbEnd.test(term.normal) || nouns.has(term.normal) || (i > 0 && /^[А-ЯЁ]/.test(term.text))) {
    return null
  }
  const before = hasPunct.test((terms[i - 1] || {}).post || ',') ? null : terms[i - 1]
  const after = hasPunct.test(term.post) ? null : terms[i + 1]
  if (before && beforeNoun.some(tag => before.tags.has(tag))) {
    return null
  }
  // 'бабушка [аккуратно] сложила', 'он [вежливо] ответил'
  let found = Boolean(after) && isVerb(after)
  // 'стало [прохладно]', 'она говорит [убедительно] о важном'
  if (!found && before && isVerb(before)) {
    found = !after || after.tags.has('Preposition') || after.tags.has('Conjunction') || after.tags.has('Adverb')
  }
  // 'очень [уютно]', '[неожиданно] быстро'
  if (!found) {
    found = Boolean(before && before.tags.has('Adverb')) || Boolean(after && after.tags.has('Adverb'))
  }
  // 'тихо и [уютно]'
  if (!found && before && joins.has(before.normal) && terms[i - 2]) {
    found = terms[i - 2].tags.has('Adverb')
  }
  if (!found) {
    return null
  }
  term.tags.clear()
  world.methods.one.setTag([term], 'Adverb', world, false, '3-adverb-context')
  term.confidence = 0.6
  return true
}
export default adverbContext
