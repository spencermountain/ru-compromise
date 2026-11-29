// verbal prefixes - 'разносит', 'перебегает', 'вымой'
// (not 'с', 'у', 'в', 'о' - 'стекло', 'село', 'вина')
const prefixes = [
  'пере', 'недо', 'разо', 'подо', 'подъ', 'разъ', 'при', 'про', 'раз', 'рас', 'под', 'вос', 'воз', 'изо',
  'объ', 'отъ', 'изъ', 'за', 'ис', 'из', 'вы', 'по', 'от', 'об', 'на', 'до', 'съ', 'въ',
]

// short pasts that are the end of a noun, too
const notStems = new Set(['мок', 'сох'])

// a case of a noun in '-й' ends like an adjective, or a verb - 'сарая', 'музее', 'чаю', 'случаи'
const isNoun = tag => [].concat(tag || []).some(str => /Noun$/.test(str))
const softNoun = function (str, lexicon) {
  if (!/[аеиоуя][яюеи]$/.test(str)) {
    return false
  }
  return isNoun(lexicon[str.slice(0, -1) + 'й'])
}

// is this one of our verbs, with a prefix on it?
const prefixedVerb = function (str, verbForms) {
  for (let i = 0; i < prefixes.length; i += 1) {
    const prefix = prefixes[i]
    if (str.startsWith(prefix) && str.length - prefix.length >= 3) {
      const rest = str.slice(prefix.length)
      // 'замок' is not 'за' + 'мок', nor 'посох' 'по' + 'сох'
      if (notStems.has(rest)) {
        continue
      }
      if (verbForms.hasOwnProperty(rest)) {
        return verbForms[rest]
      }
    }
  }
  return null
}

// is this a form of a word that we know?
const adjectiveLookup = function (terms, i, world) {
  const term = terms[i]
  if (term.tags.size !== 0) {
    return null
  }
  const { adjectiveForms = {}, adverbForms = {}, verbForms = {}, comparativeForms = {} } = world.model.two
  const setTag = world.methods.one.setTag
  // 'под крышей сарая', 'в музее', 'чашка чаю'
  if (softNoun(term.normal, world.model.one.lexicon)) {
    setTag([term], 'Noun', world, false, '2-noun-case')
    term.confidence = 0.7
    return true
  }
  // a case of an adjective - 'красивой', 'синей', 'новом'
  if (adjectiveForms.hasOwnProperty(term.normal)) {
    setTag([term], 'Adjective', world, false, '2-adjective-form')
    term.confidence = 0.9
    return true
  }
  // the comparative of an adjective - 'быстрее', 'спокойнее'
  if (comparativeForms.hasOwnProperty(term.normal)) {
    setTag([term], ['Adjective', 'Comparative'], world, false, '2-comparative-form')
    term.confidence = 0.8
    return true
  }
  // the adverb of an adjective - 'жарко', 'холодно'
  if (adverbForms.hasOwnProperty(term.normal)) {
    setTag([term], 'Adverb', world, false, '2-adverb-form')
    term.confidence = 0.8
    return true
  }
  // a verb with a prefix - 'разносит', 'вымой'
  const tags = prefixedVerb(term.normal, verbForms)
  if (tags !== null) {
    setTag([term], tags, world, false, '2-prefixed-verb')
    term.confidence = 0.7
    return true
  }
  return null
}
export default adjectiveLookup
