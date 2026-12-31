// @ts-check
// The game already localizes and updates the countdown in the Eggs tab.
/**
 * @type {Element | undefined}
 */
let support;
pokevin.ui.observe('#pen-eggs .pen-nest.next small, #pen-sup .pen-guest', rows => {
  const next = rows.find(row => row.matches('small'))?.textContent?.trim();
  const ditto = rows.find(row => row.querySelector('img[data-id="132"]'))?.querySelector('.pen-does');
  if (support !== ditto || !next) support?.removeAttribute('data-pc-egg-next');
  support = ditto ?? undefined;
  if (support && next && support.getAttribute('data-pc-egg-next') !== next)
    support.setAttribute('data-pc-egg-next', next);
}, () => {
  support?.removeAttribute('data-pc-egg-next');
  support = undefined;
});
