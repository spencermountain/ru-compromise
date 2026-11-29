// a word that was guessed as a verb, by its ending or its prefix, but sits where only a noun can -
//   'в постели' ~ 'по' + 'стели', 'на одеяле', 'это крыло' ~ 'открыло'

const hasPunct = /[,;:.!?()«»"—–]/

// the endings of an adjective that is not in the nominative - 'деревянных', 'нового', 'синему'
const oblique = /(ых|их|ого|его|ому|ему|ыми|ими)$/

const nounContext = function (terms, i, world) {
  const term = terms[i]
  const before = terms[i - 1]
  if (!before || hasPunct.test(before.post) || !term.tags.has('Verb') || term.tags.has('Infinitive')) {
    return null
  }
  // no verb follows a preposition - and none follows 'этот' or 'мой', but a past-tense one may ('эта упала')
  let isNoun = before.tags.has('Preposition') ||
    ((before.tags.has('Determiner') || before.tags.has('Possessive')) && !term.tags.has('PastTense'))
  // ..and none follows an adjective in an oblique case, or a number - 'два деревянных стула', 'пять одеял'
  if (!isNoun && before.tags.has('Adjective') && !before.tags.has('Comparative')) {
    isNoun = oblique.test(before.normal)
  }
  if (!isNoun && before.tags.has('Cardinal') && !/(ли|лись)$/.test(term.normal)) {
    isNoun = true
  }
  if (isNoun) {
    term.tags.clear()
    world.methods.one.setTag([term], 'Noun', world, false, '3-noun-context')
    term.confidence = 0.6
    return true
  }
  return null
}
export default nounContext
