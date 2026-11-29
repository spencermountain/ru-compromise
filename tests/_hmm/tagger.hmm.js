import test from 'tape'
import nlp from '../_lib.js'
import { checkSpec } from 'compromise/shared'
nlp.plugin(checkSpec)
const here = '[hmm/tagger] '

// one sentence per line, with one base tag for each term
// - a pronoun is a Noun (я, это, кто-то), and every verb form is Vb (infinitive, past, буду, imperative)
// - possessives are Poss (мой, наш, его, свой), and этот/эта/каждый/весь before a noun are Det
// - не and нет are Negative, никогда is Adv, никто/ничего are Noun
// - short adjectives are Adj (рад, готов, открыта), and нужно/можно are Vb
// - сегодня/завтра/вчера, weekdays and months are Date - утром, вечером, летом are Adv
// - холодно/тепло/жарко are Adv
// - hyphenated words are one term (по-русски), and a dash is punctuation
const spec = `
`

test('tagger:', function (t) {
  nlp.assertSpec(t, spec, here)
  t.end()
})
