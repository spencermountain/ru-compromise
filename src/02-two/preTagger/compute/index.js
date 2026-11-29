// 1st pass
import checkRegex from './1st-pass/regex.js'
import titleCase from './1st-pass/titlecase.js'
import checkYear from './1st-pass/year.js'
// 2nd pass
import acronym from './2nd-pass/acronym.js'
import adjectiveLookup from './2nd-pass/adjective-lookup.js'
import fallback from './2nd-pass/fallback.js'
import suffixCheck from './2nd-pass/suffix-lookup.js'
// 3rd pass
import adjectiveContext from './3rd-pass/adjective-context.js'
import shortAdjective from './3rd-pass/short-adjective.js'
import verbContext from './3rd-pass/verb-context.js'
import nounContext from './3rd-pass/noun-context.js'
import adverbContext from './3rd-pass/adverb-context.js'
// import guessNounGender from './3rd-pass/noun-gender.js'
// import guessPlural from './3rd-pass/noun-plural.js'
// import adjPlural from './3rd-pass/adj-plural.js'
// import adjGender from './3rd-pass/adj-gender.js'
// import verbForm from './3rd-pass/verb-form.js'


// these methods don't care about word-neighbours
const firstPass = function (terms, world) {
  for (let i = 0; i < terms.length; i += 1) {
    //  is it titlecased?
    titleCase(terms, i, world) ||
      // try look-like rules
      checkRegex(terms, i, world)
    // turn '1993' into a year
    checkYear(terms, i, world)
  }
}
// returns the words that nothing was known about, and the words that were only guessed-at
const secondPass = function (terms, world) {
  const unknown = []
  const guessed = []
  for (let i = 0; i < terms.length; i += 1) {
    const hadTag = terms[i].tags.size > 0
    const found = acronym(terms, i, world) || adjectiveLookup(terms, i, world) || suffixCheck(terms, i, world)
    // neighbours(terms, i, world) ||
    if (!found && fallback(terms, i, world)) {
      unknown.push(i)
    } else if (found && !hadTag) {
      guessed.push(i)
    }
  }
  return { unknown, guessed }
}

// these methods look at word-neighbours, for our unknown words.
// right-to-left, so that the word after is already decided - 'с картой звёздной системы'
const thirdPass = function (terms, unknown, guessed, world) {
  // 'в постели' is no verb
  guessed.forEach(i => nounContext(terms, i, world))
  for (let n = unknown.length - 1; n >= 0; n -= 1) {
    adjectiveContext(terms, unknown[n], world) || shortAdjective(terms, unknown[n], world) || adverbContext(terms, unknown[n], world)
  }
  // a clause with no verb - left-to-right, so that the subject is decided first
  unknown.forEach(i => {
    if (terms[i].tags.has('Noun') && terms[i].tags.size === 1) {
      verbContext(terms, i, world)
    }
  })
}

// const thirdPass = function (terms, world) {
//   for (let i = 0; i < terms.length; i += 1) {
//     guessNounGender(terms, i, world)
//     guessPlural(terms, i, world)
//     adjPlural(terms, i, world)
//     adjGender(terms, i, world)
//     verbForm(terms, i, world)
//   }
// }


const tagger = function (view) {
  const world = view.world
  view.docs.forEach(terms => {
    firstPass(terms, world)
    const { unknown, guessed } = secondPass(terms, world)
    thirdPass(terms, unknown, guessed, world)
  })
  return view
}
export default tagger