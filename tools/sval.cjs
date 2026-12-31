// Sval 0.6.12 overwrites a pending return with undefined after a normal
// finally block. Both interpreters must preserve it (including async generators).
module.exports = function fixFinally(source) {
  for (const call of ['yield* ce(e.finalizer, t)', 'fe(e.finalizer, t)']) {
    const original = `e.finalizer && (i = ${call});`;
    if (!source.includes(original)) throw new Error('Review Sval finally semantics before upgrading');
    source = source.replace(original, `e.finalizer && (i = (${call}) ?? i);`);
  }
  return source;
};
