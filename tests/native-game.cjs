// Keep the official preamble and modules intact for independent engine parity checks.
function nativeCore(source, stop = 'Underground') {
  const namespace = source.match(/([\w$]+)\.POKEDEX=/)?.[1];
  const end = namespace ? source.indexOf(`,${namespace}.${stop}=`) : -1;
  if (end < 0) throw new Error('Native game modules not found');
  return source.slice(0, end) + `;globalThis.Reference=${namespace};})();`;
}
function nativeSaveWire(source) {
  const match = /([\w$]+)\.SaveWire=(function\(\).*?\}\(\)),(?:[\w$]+\.SaveBlob=|function\(\))/s.exec(source);
  if (!match) throw new Error('Native SaveWire not found');
  return require('node:vm').runInNewContext('(' + match[2] + ')', { t: {}, [match[1]]: {} });
}
module.exports = { nativeCore, nativeSaveWire };
