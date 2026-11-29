import matches from './matches.js'
import context from './context.js'
let net = null

const postTagger = function (view) {
  const { world } = view
  const { methods, model } = world
  // rebuild this only lazily
  net = net || methods.one.buildNet(matches, world)
  // perform these matches on a comma-seperated document
  const document = methods.two.quickSplit(view.document)
  // one word, by its neighbours - 'хотел бы', 'буду читать'
  methods.two.leftRight(document, model.two.leftRight, world)
  const ptrs = document.map(terms => {
    const t = terms[0]
    return [t.index[0], t.index[1], t.index[1] + terms.length]
  })
  const m = view.update(ptrs)
  m.cache()
  m.sweep(net)
  view.uncache()
  // question-words, and 'его' as a possessive
  context(view)
  // view.cache()
  return view
}
export default postTagger