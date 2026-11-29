const num = ['Cardinal', 'TextValue']

export default [
  // 'семью' is usually 'the family' - but it is 'seven', before a plural instrumental
  // ('двадцатью семью' and 'семью тысячами' are done in ../leftRight/by-word.js)
  { match: '[семью] /[а-яё](ами|ями|ьми)$/', group: 0, tag: num, reason: 'семью-книгами' },

  // мистер Кузнецов
  { match: '(мистер|миссис|господин|госпожа|товарищ|доктор|профессор) #ProperNoun', tag: 'Person', reason: 'honorific-name' },

  // имя + фамилия
  { match: '#FirstName #ProperNoun', tag: 'Person', reason: 'first-last' },

  // ('буду читать', 'хотел бы' and 'говори громче' are done in ../leftRight/by-tag.js)

  // 'самый + adjective' superlative stays adjective
  { match: '(самый|самая|самое|самые) [#Noun]', group: 0, tag: 'Adjective', reason: 'самый-adj' },
]
