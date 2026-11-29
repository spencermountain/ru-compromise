import lexicon, { adjectiveForms, adverbForms, verbForms, substantiveForms, comparativeForms } from './lexicon.js'
import methods from './methods/index.js'
import root from './compute/root.js'

export default {
  words: lexicon,
  compute: { root: root },
  model: {
    two: { adjectiveForms, adverbForms, verbForms, substantiveForms, comparativeForms }
  },
  methods: {
    two: {
      transform: methods
    }
  },
}