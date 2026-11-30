/** Types and erases each word in a loop. Honors prefers-reduced-motion by showing words statically. */
export function createTypewriter(el, srEl, { typeMs = 90, eraseMs = 45, holdMs = 1400 } = {}) {
  let timer;
  let words = [];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const stop = () => clearTimeout(timer);

  function run(index = 0) {
    const word = words[index % words.length];
    let i = 0;
    const type = () => {
      el.textContent = word.slice(0, ++i);
      if (i < word.length) timer = setTimeout(type, typeMs);
      else timer = setTimeout(erase, holdMs);
    };
    const erase = () => {
      el.textContent = word.slice(0, --i);
      if (i > 0) timer = setTimeout(erase, eraseMs);
      else timer = setTimeout(() => run(index + 1), 250);
    };
    type();
  }

  return {
    start(list) {
      stop();
      words = list.filter(Boolean);
      if (srEl) srEl.textContent = words.join(', ');
      if (!words.length) return;
      if (reduced) {
        el.textContent = words.join(' · ');
        return;
      }
      el.textContent = '';
      run(0);
    },
    stop
  };
}
