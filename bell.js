(() => {
  const figure = document.getElementById('bell-slice');
  const slider = figure.querySelector('#strength');
  const score = figure.querySelector('#score');
  const buttons = figure.querySelectorAll('button[data-score]');
  const marker = figure.querySelector('.cursor');
  const trace = figure.querySelector('.trace');
  const note = figure.querySelector('#interpretation');

  function render() {
    const tick = slider.valueAsNumber;
    // Use the exact quantum limit at its nearest slider tick.
    const value = tick === 2828 ? 2 * Math.SQRT2 : tick / 1000;
    const delta = 120 * value / 4;
    marker.setAttribute('cx', 144 + delta);
    marker.setAttribute('cy', 144 - delta);
    trace.setAttribute('d', 'M144 144 L' + (144 + delta) + ' ' + (144 - delta));
    score.value = tick === 2828 ? '2√2 ≈ 2.828' : value.toFixed(3);
    slider.setAttribute('aria-valuetext', 'CHSH value ' + (tick === 2828 ? 'two times the square root of two' : score.value));
    const text = tick < 2000 ? 'A local model can reproduce this point.' :
      tick === 2000 ? 'This is the largest CHSH value a local model can produce.' :
      tick < 2828 ? 'Quantum measurements can produce this point. A local model cannot.' :
      tick === 2828 ? 'This is the largest CHSH value quantum theory allows.' :
      tick < 4000 ? 'This point obeys no-signaling but lies outside the quantum set.' :
      'The Popescu–Rohrlich box reaches the no-signaling limit of 4.';
    if (note.textContent !== text) note.textContent = text;
    for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.score === slider.value));
  }

  slider.addEventListener('input', render);
  for (const b of buttons) b.addEventListener('click', () => {
    slider.value = b.dataset.score;
    render();
  });
  render();
  figure.querySelector('.interactive').hidden = false;
})();
