// =====================
// STATE
// =====================
let transactions = JSON.parse(localStorage.getItem('jinkus-transactions')) || [];
let selectedType = 'income';

// =====================
// DOM ELEMENTS
// =====================
const descInput = document.getElementById('descInput');
const amountInput = document.getElementById('amountInput');
const submitBtn = document.getElementById('submitBtn');
const transactionList = document.getElementById('transactionList');
const emptyState = document.getElementById('emptyState');
const balanceAmount = document.getElementById('balanceAmount');
const totalIncome = document.getElementById('totalIncome');
const totalExpense = document.getElementById('totalExpense');
const balanceCard = document.getElementById('balanceCard');
const clearAllBtn = document.getElementById('clearAllBtn');
const typeBtns = document.querySelectorAll('.type-btn');
const currentMonth = document.getElementById('currentMonth');

// =====================
// MONTH DISPLAY
// =====================
const now = new Date();
currentMonth.textContent = now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

// =====================
// FORMAT CURRENCY
// =====================
function formatAmount(amount) {
  return '₦' + Number(amount).toLocaleString('en-NG', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

// =====================
// FORMAT DATE
// =====================
function formatDate(dateStr) {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

// =====================
// SAVE
// =====================
function save() {
  localStorage.setItem('jinkus-transactions', JSON.stringify(transactions));
}

// =====================
// CALCULATE TOTALS
// =====================
function calculateTotals() {
  const income = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const expense = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const balance = income - expense;

  return { income, expense, balance };
}

// =====================
// UPDATE SUMMARY
// =====================
function updateSummary() {
  const { income, expense, balance } = calculateTotals();

  balanceAmount.textContent = formatAmount(balance);
  totalIncome.textContent = formatAmount(income);
  totalExpense.textContent = formatAmount(expense);

  if (balance < 0) {
    balanceAmount.classList.add('negative');
  } else {
    balanceAmount.classList.remove('negative');
  }
}

// =====================
// RENDER TRANSACTIONS
// =====================
function render() {
  transactionList.innerHTML = '';

  if (transactions.length === 0) {
    emptyState.classList.add('visible');
  } else {
    emptyState.classList.remove('visible');
  }

  // show newest first
  [...transactions].reverse().forEach(t => {
    const li = document.createElement('li');
    li.className = `transaction-item ${t.type}`;
    li.dataset.id = t.id;

    li.innerHTML = `
      <div class="transaction-left">
        <span class="transaction-desc">${escapeHTML(t.desc)}</span>
        <span class="transaction-date">${formatDate(t.date)}</span>
      </div>
      <div class="transaction-right">
        <span class="transaction-amount ${t.type}">
          ${t.type === 'income' ? '+' : '-'}${formatAmount(t.amount)}
        </span>
        <button class="delete-btn" data-id="${t.id}" title="Delete">✕</button>
      </div>
    `;

    transactionList.appendChild(li);
  });

  updateSummary();
}

// =====================
// ADD TRANSACTION
// =====================
function addTransaction() {
  const desc = descInput.value.trim();
  const amount = parseFloat(amountInput.value);

  if (!desc) {
    descInput.focus();
    descInput.style.borderColor = '#FF5F7E';
    setTimeout(() => descInput.style.borderColor = '', 1000);
    return;
  }

  if (!amount || amount <= 0) {
    amountInput.focus();
    amountInput.style.borderColor = '#FF5F7E';
    setTimeout(() => amountInput.style.borderColor = '', 1000);
    return;
  }

  const transaction = {
    id: Date.now(),
    type: selectedType,
    desc,
    amount,
    date: new Date().toISOString(),
  };

  transactions.push(transaction);
  save();
  render();

  descInput.value = '';
  amountInput.value = '';
  descInput.focus();
}

// =====================
// DELETE TRANSACTION
// =====================
function deleteTransaction(id) {
  transactions = transactions.filter(t => t.id !== id);
  save();
  render();
}

// =====================
// CLEAR ALL
// =====================
clearAllBtn.addEventListener('click', () => {
  if (transactions.length === 0) return;
  if (confirm('Clear all transactions? This cannot be undone.')) {
    transactions = [];
    save();
    render();
  }
});

// =====================
// TYPE TOGGLE
// =====================
typeBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    typeBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    selectedType = btn.dataset.type;
  });
});

// =====================
// EVENT DELEGATION - DELETE
// =====================
transactionList.addEventListener('click', (e) => {
  if (e.target.classList.contains('delete-btn')) {
    const id = parseInt(e.target.dataset.id);
    deleteTransaction(id);
  }
});

// =====================
// ENTER KEY
// =====================
[descInput, amountInput].forEach(input => {
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') addTransaction();
  });
});

submitBtn.addEventListener('click', addTransaction);

// =====================
// ESCAPE HTML
// =====================
function escapeHTML(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// =====================
// INIT
// =====================
render();
