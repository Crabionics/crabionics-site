// A fictional identifier keeps this walkthrough separate from staff and farm data.
(() => {
  const record = document.querySelector('[data-sample-record]');
  if (!record) return;
  const steps = [
    ['Pond history', '92 days', 'Record type', 'Batch',
      'The grower logs stocking, feed and water checks for the pond batch. Individual weights are still unknown.',
      'Crabee  /  Pond batch B'],
    ['Transfer interval', '2 days', 'Intake weight', '425.1 g',
      'The receiving team links the source batch to an individual box and weighs the crab for the first time.',
      'AquaOS  /  Batch B to Box A'],
    ['Intake weight', '425.1 g', 'Latest weight', '475.9 g',
      'Across 52 days in the finishing unit, the operator recorded one moult. The two readings show a 50.8 g change in weight.',
      'CrabDesk  /  Box A, weight and moult records']
  ];
  const tabs = record.querySelector('.trace-tabs');
  const buttons = [...tabs.querySelectorAll('button')];
  const fields = [...record.querySelectorAll('[data-reading]')];
  const output = record.querySelector('[aria-live]');
  function show(index) {
    buttons.forEach((button, i) => {
      button.setAttribute('aria-pressed', String(i === index));
      button.toggleAttribute('data-seen', i <= index);
    });
    tabs.style.setProperty('--travel', index / (buttons.length - 1));
    fields.forEach((field, i) => { field.textContent = steps[index][i]; });
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      output.animate?.([{ opacity: .3, transform: 'translateY(5px)' }, { opacity: 1, transform: 'none' }], {duration: 300});
    }
  }
  buttons.forEach((button, i) => button.addEventListener('click', () => show(i)));
})();
