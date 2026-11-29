// rules for any word that has this tag, by the word or tag on either side of it.
// '_' is our word - '_ бы -> #Conditional' means 'before the word "бы", tag this as a Conditional'
// the syntax is in ./README.md
export default {
  '#PastTense': [
    // conditional mood - 'я бы [хотел]', '[хотел] бы'
    '_ бы -> #Conditional',
    'бы _ -> #Conditional',
  ],
  '#Infinitive': [
    // compound-future - 'буду [читать]'
    '(буду|будешь|будет|будем|будете|будут) _ -> #FutureTense',
  ],
  '#Comparative': [
    // a comparative after a verb is its adverb - 'говори [громче]', 'он прыгнул [выше]'
    '(#PresentTense|#PastTense|#Imperative|#Infinitive) _ -> #Adverb',
  ],
}
