// Educational calculators only; values stay in the browser.
(function () {
  const form = document.querySelector('[data-cost-tool]');
  if (!form) return;
  const money = new Intl.NumberFormat('en-US', {style:'currency', currency:'USD', maximumFractionDigits:0});
  const outputs = [...form.querySelectorAll('[data-result]')];
  const error = form.querySelector('[data-error]');
  function calculate() {
    outputs.forEach(el => el.textContent = '—');
    error.textContent = '';
    if (!form.checkValidity()) { error.textContent = 'Enter valid values in all fields.'; return; }
    const v = Object.fromEntries([...new FormData(form)].map(([key,value]) => [key, Number(value)]));
    let result;
    if (form.dataset.costTool === 'closing') {
      const downAmount = v.price * v.down / 100;
      const cash = downAmount + v.costs - v.deposits - v.credits;
      if (v.credits > v.costs || cash < 0) {
        error.textContent = 'Credits or deposits exceed this simplified estimate. Ask your lender or attorney to reconcile the actual settlement figures.';
        return;
      }
      result = {downAmount, cash, withReserve: cash + v.reserve};
    } else {
      const principal = v.price * (1 - v.down / 100);
      const n = v.years * 12;
      const r = v.rate / 1200;
      const payment = r === 0 ? principal / n : principal * r / (1 - Math.pow(1+r,-n));
      const own = payment + (v.tax + v.insurance)/12 + v.hoa + v.mi + v.maintenance + v.other;
      result = {payment, own, difference: own - v.rent};
    }
    outputs.forEach(el => el.textContent = money.format(result[el.dataset.result]));
  }
  form.addEventListener('submit', event => {event.preventDefault(); calculate();});
  form.addEventListener('input', calculate);
  calculate();
})();
