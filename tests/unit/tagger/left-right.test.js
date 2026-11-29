import test from 'tape'
import nlp from '../../_lib.js'
import { compile } from '../../../src/02-two/leftRight/_lib.js'
const here = '[left-right] '
nlp.verbose(false)

// rules for one word - ./src/02-two/leftRight/by-word.js
test('by-word:', function (t) {
  const arr = [
    ['двадцатью семью', '#Value #Cardinal'],
    ['семью тысячами', '^#Cardinal'],
    ['я люблю семью', 'люблю #Noun'],
  ]
  arr.forEach(function (a) {
    const [str, match] = a
    t.equal(nlp(str).has(match), true, here + `'${str}' has ${match}`)
  })
  t.end()
})

test('by-word, more:', function (t) {
  const arr = [
    ['из стали', 'из #Noun'],
    ['они стали друзьями', 'они #Verb'],
    ['я хочу есть', 'хочу #Infinitive'],
    ['у меня есть книга', 'меня #Copula'],
    ['около дома', 'около #Noun'],
    ['он дома', 'он #Adverb'],
    ['новые вести', 'новые #Noun'],
    ['вести машину', '^#Infinitive'],
    ['несмотря на дождь', '^#Preposition на'],
    ['всё равно', '#Adverb$'],
    ['вряд ли он придёт', '^#Adverb ли'],
    ['прежде всего', '^#Adverb'],
  ]
  arr.forEach(function (a) {
    const [str, match] = a
    t.equal(nlp(str).has(match), true, here + `'${str}' has ${match}`)
  })
  t.end()
})

// each of these fails without its rule
test('proven rules:', function (t) {
  const arr = [
    ['ввиду дождя', '^#Preposition'],
    ['иначе говоря', '^#Adverb'],
    ['так сказать', '^#Adverb'],
    ['как раз', 'как #Adverb'],
    ['в то время как', 'в #Determiner время'],
    ['вне дома', 'вне #Noun'],
    ['он дома', 'он #Adverb'],
  ]
  arr.forEach(function (a) {
    const [str, match] = a
    t.equal(nlp(str).has(match), true, here + `'${str}' has ${match}`)
  })
  t.end()
})

// rules for a tag - ./src/02-two/leftRight/by-tag.js
test('by-tag:', function (t) {
  const arr = [
    ['я бы хотел', 'бы #Conditional'],
    ['хотел бы', '#Conditional бы'],
    ['я буду читать', 'буду (#Infinitive && #FutureTense)'],
    ['говори громче', 'говори #Adverb'],
  ]
  arr.forEach(function (a) {
    const [str, match] = a
    t.equal(nlp(str).has(match), true, here + `'${str}' has ${match}`)
  })
  t.end()
})

test('a broken rule throws:', function (t) {
  const rule = compile({ 'foo|bar': ['^бы _ (b|#Noun)$ -> #Adverb | !#Adjective'] }).bar[0]
  t.deepEqual(rule.actions, [{ tag: 'Adverb' }, { unTag: 'Adjective' }], here + 'actions')
  t.equal(rule.start, 1, here + 'start')
  t.equal(rule.end, 1, here + 'end')
  t.throws(() => compile({ foo: ['a _ #Adverb'] }), here + 'no arrow')
  t.throws(() => compile({ foo: ['a b _ -> #Adverb'] }), here + 'two words before')
  t.throws(() => compile({ foo: ['a -> #Adverb'] }), here + 'no target')
  t.throws(() => compile({ foo: ['a _ -> Adverb'] }), here + 'no hash')
  t.end()
})
