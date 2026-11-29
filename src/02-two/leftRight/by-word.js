// rules for one word, by the word or tag on either side of it.
// '_' is our word - '#Value _ -> #Cardinal' means 'after a Value, tag this as a Cardinal'
// the syntax is in ./README.md
export default {
  // 'семью' is usually 'the family' - but it is 'seven', beside a number - 'двадцатью [семью]', '[семью] тысячами'
  семью: ['#Value _ -> #Cardinal | #TextValue', '_ #Value -> #Cardinal | #TextValue'],

  // 'из [стали]' is 'of steel' - but 'они стали друзьями'
  стали: ['(из|от|для|без|о) _ -> #Noun'],
  // 'я хочу [есть]' is 'to eat' - but 'у меня есть книга'
  есть: ['(хочу|хочешь|хочет|хотим|хотите|хотят|хотел|хотела|хотели|буду|будешь|будет|будем|будете|будут|пора|нечего) _ -> !#Copula | !#PresentTense | #Infinitive'],
  // 'около [дома]', 'у [дома]' is 'the house' - but 'он дома'
  дома: ['(около|у|возле|из|до|от|вокруг|напротив|внутри|позади|вне) _ -> #Noun'],
  // 'новые [вести]' is 'news' - but 'вести машину'
  вести: ['#Adjective _ -> #Noun'],
  // ==set phrases==
  // '[несмотря] на дождь'
  несмотря: ['_ на -> #Preposition'],
  // 'всё [равно]'
  равно: ['(всё|все) _ -> #Adverb'],
  // '[вряд] ли'
  вряд: ['_ ли -> #Adverb'],
  // '[прежде] всего', '[прежде] чем'
  прежде: ['_ (всего|чем) -> #Adverb'],

  // '[ввиду] дождя'
  ввиду: ['_ #Noun -> #Preposition'],
  // '[иначе] говоря'
  иначе: ['_ (говоря|#Verb) -> #Adverb'],
  // '[так] сказать'
  так: ['_ (сказать|#Verb|#Adjective|#Adverb) -> #Adverb'],
  // 'как [раз]'
  раз: ['как _ -> #Adverb'],
  // 'в [то] время как'
  то: ['_ время -> #Determiner'],
}
