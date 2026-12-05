const knowledgeCheck = document.querySelector('.knowledge-check');
if (knowledgeCheck) {
  const feedback = knowledgeCheck.querySelector('.feedback');
  knowledgeCheck.hidden = false;
  knowledgeCheck.addEventListener('submit', event => {
    event.preventDefault();
    const answer = new FormData(knowledgeCheck).get('answer');
    feedback.textContent = answer === 'correct'
      ? 'Correct. ' + knowledgeCheck.dataset.feedback
      : 'Try again. Choose the other answer and check it.';
  });
}

const budgetForm = document.querySelector('#budget-form');
if (budgetForm) {
  const fields = Array.from(budgetForm.querySelectorAll('input[type=number]'));
  const error = document.getElementById('budget-error');
  const summary = document.getElementById('budget-summary').parentElement;
  const balanceLabel = document.getElementById('balance-label');
  const status = document.getElementById('budget-status');
  const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
  const format = cents => currency.format(cents / 100);

  function updateBudget() {
    const invalid = fields.find(field => !field.validity.valid);
    summary.hidden = Boolean(invalid);
    if (invalid) {
      const label = invalid.labels[0].textContent.trim();
      error.textContent = label + ' must be between $0 and $100,000,000 with up to two decimal places.';
      return;
    }

    error.textContent = '';
    const amounts = Object.fromEntries(fields.map(field => [field.name, Math.round(Number(field.value) * 100)]));
    const { income, savings, ...expenses } = amounts;
    const spending = Object.values(expenses).reduce((total, amount) => total + amount, 0);
    const balance = income - spending - savings;
    balanceLabel.textContent = balance < 0 ? 'Over budget by' : 'Left after spending and savings';
    document.getElementById('result-income').textContent = format(income);
    document.getElementById('result-spending').textContent = format(spending);
    document.getElementById('result-savings').textContent = format(savings);
    document.getElementById('result-balance').textContent = format(Math.abs(balance));
    status.textContent = balanceLabel.textContent + ' ' + format(Math.abs(balance));
  }

  budgetForm.addEventListener('submit', event => event.preventDefault());
  budgetForm.addEventListener('input', updateBudget);
  budgetForm.addEventListener('reset', () => setTimeout(updateBudget, 0));
  document.getElementById('budget-sample').addEventListener('click', () => {
    for (const field of fields) field.value = field.dataset.sample;
    updateBudget();
  });
  document.getElementById('budget-tool').hidden = false;
  updateBudget();
}

const puzzle = document.getElementById('payday-puzzle');
if (puzzle) {
  const options = document.getElementById('payday-options');
  const extra = document.getElementById('extra-spending');
  const results = document.getElementById('puzzle-results');
  const error = document.getElementById('puzzle-error');
  const summary = document.getElementById('puzzle-summary');
  const timeline = document.getElementById('puzzle-events');
  const comparison = document.getElementById('puzzle-comparison');
  const dollars = new Intl.NumberFormat('en-US', {
    style: 'currency', currency: 'USD', maximumFractionDigits: 0,
  });

  function scenario(rentDay, extraSpending) {
    const events = [
      { day: 1, label: 'Starting cash', amount: 200 },
      { day: rentDay, label: 'Rent', amount: -900 },
      { day: 10, label: 'Paycheck', amount: 1200 },
      { day: 15, label: 'Utilities', amount: -180 },
      { day: 20, label: 'Everyday and extra spending', amount: -220 - extraSpending },
    ].sort((a, b) => a.day - b.day);
    let balance = 0;
    const rows = events.map(event => {
      balance += event.amount;
      return { ...event, balance };
    });
    return { rows, end: balance, low: Math.min(...rows.map(row => row.balance)) };
  }

  function renderPuzzle() {
    results.hidden = !extra.validity.valid;
    error.textContent = extra.validity.valid ? '' : 'Enter a whole dollar amount between $0 and $2,000.';
    if (results.hidden) return;

    const rentDay = Number(new FormData(options).get('rent-day'));
    const spending = Number(extra.value);
    const current = scenario(rentDay, spending);
    const otherRentDay = rentDay === 5 ? 12 : 5;
    const alternative = scenario(otherRentDay, spending);
    summary.textContent = 'Lowest balance: ' + dollars.format(current.low)
      + '. End-of-month balance: ' + dollars.format(current.end) + '.';
    comparison.textContent = 'With rent due on the ' + otherRentDay
      + 'th, the lowest balance is ' + dollars.format(alternative.low)
      + '. The end-of-month balance is the same because the amounts stay the same.';
    timeline.replaceChildren(...current.rows.map(event => {
      const row = document.createElement('tr');
      row.insertCell().textContent = String(event.day);
      row.insertCell().textContent = event.label;
      const amount = row.insertCell();
      amount.textContent = dollars.format(event.balance);
      amount.toggleAttribute('data-shortfall', event.balance < 0);
      return row;
    }));
  }

  options.addEventListener('input', renderPuzzle);
  options.addEventListener('submit', event => event.preventDefault());
  puzzle.hidden = false;
  renderPuzzle();
}

const inquiry = document.forms['dss-inquiry'];
if (inquiry && !inquiry.elements.namedItem('form-name')) {
  inquiry.querySelector('button[type="submit"]').textContent = 'Prepare email draft';
  document.getElementById('inquiry-mode').hidden = false;
  const draft = document.getElementById('inquiry-draft');
  inquiry.addEventListener('input', () => draft.replaceChildren());
  inquiry.addEventListener('submit', event => {
    event.preventDefault();
    const details = new FormData(inquiry);
    const subject = 'DSS inquiry: ' + details.get('topic');
    const body = details.get('message') + '\r\n\r\n' + details.get('name') + '\r\n' + details.get('email');
    const link = document.createElement('a');
    link.href = document.getElementById('inquiry-email').href
      + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    link.textContent = 'Open draft in email app';
    draft.replaceChildren(link);
  });
}
