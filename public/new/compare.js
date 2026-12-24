// All amounts are for the same starting lot. Accepted weight already excludes rejected stock.
(() => {
  const tool = document.querySelector('[data-lot]');
  if (!tool) return;
  const inputs = [...tool.querySelectorAll('input')];
  const cells = [...tool.querySelectorAll('dd')];
  const warning = tool.querySelector('[data-warning]');
  const mode = tool.querySelector('[data-mode]');
  const empty = mode.textContent;
  const money = new Intl.NumberFormat('en-IN', {style: 'currency', currency: 'INR', maximumFractionDigits: 2, minimumFractionDigits: 0});
  const example = {today: 16000, purchase: 17000, received: 100, lost: 10, days: 60, cost: 8000, kg: 32, price: 800};
  function show(label) {
    mode.textContent = label;
    cells.forEach(cell => { cell.textContent = '—'; });
    warning.textContent = '';
    if (inputs.some(el => !el.validity.valid)) {
      warning.textContent = inputs.some(el => !el.validity.valid && !el.validity.valueMissing)
        ? 'Check the amounts. Counts must be whole numbers and days must be positive.'
        : label === empty ? '' : 'Complete all eight fields to see the comparison.';
      return;
    }
    const {today,purchase,received,lost,days,cost,kg,price} =
      Object.fromEntries(inputs.map(el => [el.name, el.valueAsNumber]));
    const accepted = received - lost;
    if (accepted < 0 || (accepted === 0) !== (kg === 0)) {
      warning.textContent = 'Check the counts and accepted weight. Enter zero kg only if the entire lot was lost or rejected.';
      return;
    }
    const total = purchase + cost;
    const margin = kg * price - total;
    const values = [purchase - today, margin, kg ? total / kg : null, accepted, margin / (received * days)];
    if (values.some(v => v !== null && (!Number.isFinite(v) || Math.abs(v) > Number.MAX_SAFE_INTEGER))) {
      warning.textContent = 'Check the size of the amounts entered.';
      return;
    }
    cells.forEach((cell,i) => {
      const v = values[i];
      cell.textContent = v === null ? 'No sale' : i === 3 ? v + ' of ' + received : money.format(v);
    });
  }
  tool.addEventListener('input', () => show('Your scenario · estimates'));
  tool.querySelector('[data-try]').addEventListener('click', () => {
    inputs.forEach(el => { el.value = example[el.name]; });
    show('Illustrative figures only · edit any field');
  });
  tool.querySelector('[data-reset]').addEventListener('click', () => {
    inputs.forEach(el => { el.value = ''; });
    show(empty);
    inputs[0].focus();
  });
})();
