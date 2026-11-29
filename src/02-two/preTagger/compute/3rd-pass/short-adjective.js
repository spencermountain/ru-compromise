// a short-form participle is the predicate of its clause - 'окно разбито', 'письма отправлены'
// these endings are shared with nouns ('стена', 'бананы'), so it must sit beside a subject
// that it agrees with, in a clause with no other verb - 'он купил штаны', 'был героем страны'

// the feminine, neuter and plural forms - a masculine one looks like any noun ('диван', 'студент')
const shortForm = /^[а-яё]{3,}(?:[аяеё]н|[ыу]т)([аоы])$/
const hasPunct = /[,;:.!?()«»"—–]/
// words that may sit between the subject and its predicate - 'дверь уже была закрыта'
const between = ['Negative', 'Copula', 'Adverb', 'Date', 'Particle']

// the subjects that each form agrees with, by their ending
const agrees = {
  а: { pronouns: ['она', 'я', 'ты'], ending: /[аяь]$/ },
  о: { pronouns: ['оно', 'всё', 'все'], ending: /[оеё]$/ },
  ы: { pronouns: ['они', 'мы', 'вы'], ending: /[ыиая]$/ },
}

const shortAdjective = function (terms, i, world) {
  const term = terms[i]
  const found = term.normal.match(shortForm)
  if (!found) {
    return null
  }
  // a plural in '-аны' is most often a noun - 'стаканы', 'бананы', 'страны' - so we must know its verb - 'сломаны'
  const fromVerb = term.normal.match(/^([а-яё]+[ая])ны$/)
  if (fromVerb && world.model.one.lexicon[fromVerb[1] + 'ть'] !== 'Infinitive') {
    return null
  }
  // it ends the clause, or a preposition follows - 'школа закрыта в августе'
  const after = terms[i + 1]
  if (after && !hasPunct.test(term.post) && !after.tags.has('Preposition') && !after.tags.has('Date')) {
    return null
  }
  // step back to the subject
  let n = i - 1
  while (n >= 0 && !hasPunct.test(terms[n].post) && between.some(tag => terms[n].tags.has(tag))) {
    n -= 1
  }
  const subject = terms[n]
  if (!subject || hasPunct.test(subject.post) || !subject.tags.has('Noun') || subject.tags.has('Possessive')) {
    return null
  }
  const { pronouns, ending } = agrees[found[1]]
  if (subject.tags.has('Pronoun') ? !pronouns.includes(subject.normal) : !ending.test(subject.normal)) {
    return null
  }
  // no other verb, in the clause before it
  for (let k = n - 1; k >= 0 && !hasPunct.test(terms[k].post); k -= 1) {
    if (terms[k].tags.has('Verb') && !terms[k].tags.has('Copula')) {
      return null
    }
  }
  world.methods.one.setTag([term], 'Adjective', world, false, '3-short-adjective')
  term.confidence = 0.6
  return true
}
export default shortAdjective
