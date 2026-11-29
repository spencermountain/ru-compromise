import lexData from './_data.js'
import { unpack } from 'efrt'
import methods from './methods/index.js'
import model from './methods/models.js'
import misc, { substantiveForms, commonNouns } from './misc.js'
import { properNouns } from 'compromise/shared'
import { lexicon as numbers } from '../../03-three/numbers/data.js'

const { toPresent, toPast, toImperative, toGerund } = methods.verb
// case-forms of our adjectives that are more often a noun - 'со злом', 'с долгом', 'золотом'
const nounLike = new Set(['добром', 'злом', 'долгом', 'золотом', 'правом', 'теплом', 'сыром', 'мелом', 'мелком'])
const perfective = model.perfective || {}
const lexicon = {}
// our adjectives are kept apart, for the tagger - see below
let adjectives = []

const personMap = {
  first: 'FirstPerson',
  second: 'SecondPerson',
  third: 'ThirdPerson',
  firstPlural: 'FirstPersonPlural',
  secondPlural: 'SecondPersonPlural',
  thirdPlural: 'ThirdPersonPlural',
}
// every form of our verbs, for finding a prefixed one - 'разносит' is 'раз' + 'носит'
const verbForms = {}
const addWords = function (obj, tag, lex, extraMap) {
  Object.keys(obj).forEach(k => {
    const w = obj[k]
    if (w && !verbForms[w]) {
      verbForms[w] = extraMap && extraMap[k] ? [tag, extraMap[k]] : [tag]
    }
    if (w && !lex[w]) {
      const tags = [tag]
      if (extraMap && extraMap[k]) {
        tags.push(extraMap[k])
      }
      lex[w] = tags
    }
  })
}

Object.keys(lexData).forEach(tag => {
  const wordsObj = unpack(lexData[tag])
  if (tag === 'Adjective') {
    adjectives = Object.keys(wordsObj)
    return
  }
  Object.keys(wordsObj).forEach(w => {
    // animacy stacks with a gender-tag (гусь is MaleNoun + AnimateNoun),
    // in either processing-order
    if (lexicon[w] && (tag === 'AnimateNoun' || [].concat(lexicon[w]).includes('AnimateNoun'))) {
      lexicon[w] = Array.from(new Set([].concat(lexicon[w], tag)))
    } else {
      lexicon[w] = tag
    }
    // add conjugations for our verbs
    if (tag === 'Infinitive') {
      // 'вынести' is 'вы' + 'нести'
      verbForms[w] = verbForms[w] || ['Infinitive']
      // perfective verbs' non-past conjugation is semantically future - 'скажу' = 'i will say'
      const tense = perfective[w] === true ? 'FutureTense' : 'PresentTense'
      addWords(toPresent(w), tense, lexicon, personMap)
      addWords(toPast(w), 'PastTense', lexicon)
      addWords(toImperative(w), 'Imperative', lexicon)
      // читая, прочитав - else the 'ая' adjective-rule would catch them
      addWords({ gerund: toGerund(w) }, 'Gerund', lexicon)
    }
  })
})

// every form of our number-words - 'пять', 'пяти', 'пятью', 'пятый', 'пятого'..
Object.keys(lexicon).forEach(w => {
  if (lexicon[w] === 'Cardinal' || lexicon[w] === 'Ordinal') {
    lexicon[w] = [lexicon[w], 'TextValue']
  }
})
Object.keys(numbers).forEach(w => {
  lexicon[w] = numbers[w]
})

// hand-curated entries win over generated ones
Object.keys(misc).forEach(w => {
  lexicon[w] = misc[w]
})
// ..but these are only a backstop
commonNouns.forEach(w => {
  lexicon[w] = lexicon[w] || 'Noun'
})

// russian text often spells 'ё' as 'е' - add spelling-variants (идёшь → идешь)
Object.keys(lexicon).forEach(w => {
  if (w.includes('ё')) {
    const plain = w.replace(/ё/g, 'е')
    if (!lexicon[plain]) {
      lexicon[plain] = lexicon[w]
    }
  }
})

// every case, gender and number of our adjectives - 'красивой', 'синей', 'новом', 'хорошему'.
// these endings are shared with nouns ('книгой', 'друзей', 'домом'), so there is no suffix-rule for them.
// they are looked-up after the lexicon and the titlecase-rule, so that a name stays a name - 'Максим Горький'
const adjectiveForms = {}
adjectives = adjectives.concat(Object.keys(misc).filter(w => misc[w] === 'Adjective'))
adjectives.forEach(w => {
  methods.adjective.all(w).forEach(form => {
    const plain = form.replace(/ё/g, 'е')
    if (!lexicon[form] && !nounLike.has(plain)) {
      adjectiveForms[form] = true
      if (!lexicon[plain]) {
        adjectiveForms[plain] = true
      }
    }
  })
})

// the short forms of a '-ный' adjective - 'полезна', 'полезны' - and its comparative - 'полезнее', 'быстрее'
// (not the short forms of the others - 'дороги' is 'roads', 'мелки' is 'chalks')
const comparativeForms = {}
adjectives.forEach(w => {
  const found = w.match(/^([а-яё]{3,})(ый|ой)$/)
  if (!found || /[гкхжчшщ]$/.test(found[1])) {
    return
  }
  const stem = found[1]
  const forms = [stem + 'ее', stem + 'ей']
  forms.forEach(form => {
    const plain = form.replace(/ё/g, 'е')
    if (!lexicon[form] && !adjectiveForms[form]) {
      comparativeForms[form] = true
    }
    if (!lexicon[plain] && !adjectiveForms[plain]) {
      comparativeForms[plain] = true
    }
  })
  if (found[2] === 'ый' && /[^аеёиоуыэюя]н$/.test(stem)) {
    ;[stem + 'а', stem + 'ы'].forEach(form => {
      const plain = form.replace(/ё/g, 'е')
      if (!lexicon[form] && !lexicon[plain]) {
        adjectiveForms[form] = true
        adjectiveForms[plain] = true
      }
    })
  }
})

// the adverb of an adjective is its short neuter form - 'жаркий' → 'жарко', 'холодный' → 'холодно'
// (a '-ский' adjective has none - 'русский' → 'по-русски')
const nounAdverb = new Set(['зло', 'золото', 'добро', 'право', 'судно', 'полотно', 'дно', 'лево'])
const adverbForms = {}
adjectives.forEach(w => {
  const found = w.match(/^([а-яё]{2,}[^сц]к|[а-яё]{2,}[гх])ий$/) || w.match(/^([а-яё]{3,})(?:ый|ой)$/)
  if (!found) {
    return
  }
  const adverb = found[1] + 'о'
  const plain = adverb.replace(/ё/g, 'е')
  if (!nounAdverb.has(plain)) {
    adverbForms[adverb] = true
    adverbForms[plain] = true
  }
})

// console.log(lexicon['бежать'])
// latin-script names of people and places, shared by every language - our own words win
Object.keys(properNouns).forEach(tag => {
  Object.keys(unpack(properNouns[tag])).forEach(w => {
    lexicon[w] = lexicon[w] || tag
  })
})

export { adjectiveForms, adverbForms, verbForms, substantiveForms, comparativeForms }
export default lexicon
