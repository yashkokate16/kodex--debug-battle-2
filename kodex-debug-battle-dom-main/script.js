const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

const balance = $('#total-balance');
const income = $('#total-income');
const expense = $('#total-expense');
const list = $('#transaction-list');
const form = $('#transaction-form');
const text = $('#text');
const amount = $('#amount');
const modal = $('#modalOverlay');
const openModalBtn = $('#openModal');
const closeModalBtn = $('#closeModal');       
const searchInput = $('#search-input');       
const filterBtns = $$('.filter-btn');

const categoryIcons = {
    salary: '💰',
    food: '🍔',
    entertainment: '🎬',
    shopping: '🛍️',
    utilities: '⚡',
    other: '📦'
};

let transactions = JSON.parse(localStorage.getItem('transactions')) || [];
let currentFilter = 'all';

function addTransaction(e) {
    e.preventDefault();                          

    const type = $('input[name="transaction-type"]:checked').value;
    const category = $('#category').value;      

    const transaction = {
        id: Math.floor(Math.random() * 100000000),
        text: text.value,
        amount: parseFloat(amount.value),
        type: type,                             
        date: new Date().toLocaleDateString()   
    };

    transactions.push(transaction);
    updateLocalStorage();
    init();
    form.reset();
    modal.classList.remove('active');
}

function removeTransaction(id) {
    transactions = transactions.filter(t => t.id !== id);
    updateLocalStorage();
    init();
}

function updateLocalStorage() {
    localStorage.setItem('transactions', JSON.stringify(transactions)); 
}

function updateValues() {
    let total = 0;
    let inc = 0;
    let exp = 0;

    for (let i = 0; i < transactions.length; i++) { 
        const amt = parseFloat(transactions[i].amount);
        if (transactions[i].type === 'income') {      
            inc += amt;
            total += amt;
        } else {
            exp += amt;
            total -= amt;
        }
    }

    balance.innerText = `$${total.toFixed(2)}`;
    income.innerText = `$${inc.toFixed(2)}`;
    expense.innerText = `$${exp.toFixed(2)}`;
}

function renderTransactions() {
    list.innerHTML = '';

    let filtered = transactions;

    const query = searchInput.value;
    if (query) {
        filtered = filtered.filter(t =>
            t.text.toLowerCase().includes(query.toLowerCase())
        );
    }

    if (currentFilter !== 'all') {
        filtered = filtered.filter(t => t.type === currentFilter);
    }

    filtered.forEach(transaction => {
        const sign = transaction.type === 'income' ? '+' : '-';
        const itemClass = transaction.type === 'income' ? 'amount-income' : 'amount-expense';
        const item = document.createElement('li');
        item.classList.add('transaction-item');
        item.innerHTML = `
            <div class="item-icon">${categoryIcons[transaction.category] || '📦'}</div>
            <div class="item-details">
                <p>${transaction.text}</p>
                <span>${transaction.date}</span>
            </div>
            <div class="item-amount ${itemClass}">
                ${sign}$${Math.abs(transaction.amount).toFixed(2)}
            </div>
            <button class="delete-btn" onclick="removeTransaction(${transaction.id})">
                🗑️
            </button>
        `;

        list.appendChild(item);
    });
}

function init() {
    renderTransactions();
    updateValues();
}

form.addEventListener('submit', addTransaction);
openModalBtn.addEventListener('click', () => modal.classList.add('active'));
closeModalBtn.addEventListener('click', () => modal.classList.remove('active'));

window.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.remove('active');
});

searchInput.addEventListener('input', renderTransactions);

filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        renderTransactions();
    });
});

init();