// DOM Elements
const form = document.getElementById("transactionForm");
const description = document.getElementById("description");
const amount = document.getElementById("amount");
const category = document.getElementById("category");
const type = document.getElementById("type");
const date = document.getElementById("date");

const transactionList = document.getElementById("transactionList");

const balance = document.getElementById("balance");
const income = document.getElementById("income");
const expense = document.getElementById("expense");

const search = document.getElementById("search");
const filterCategory = document.getElementById("filterCategory");
const filterType = document.getElementById("filterType");

const clearAll = document.getElementById("clearAll");
const themeBtn = document.getElementById("themeBtn");

const sortDate = document.getElementById("sortDate");
const exportCSV = document.getElementById("exportCSV");

// Local Storage
let transactions = JSON.parse(localStorage.getItem("transactions")) || [];
let editIndex = -1;

// Save Data
function saveData() {
    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );
}


// Add Transaction
form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (
        description.value.trim() === "" ||
        amount.value === "" ||
        category.value === "" ||
        type.value === "" ||
        date.value === ""
    ) {
        alert("Please fill all fields.");
        return;
    }

    const transaction = {
        description: description.value,
        amount: Number(amount.value),
        category: category.value,
        type: type.value,
        date: date.value
    };

    if (editIndex === -1) {
        transactions.push(transaction);
    } else {
        transactions[editIndex] = transaction;
        editIndex = -1;
    }

    saveData();
    displayTransactions();
    form.reset();
});

// Start App
displayTransactions();


// Display Transactions
function displayTransactions() {
    transactionList.innerHTML = "";
    let totalIncome = 0;
    let totalExpense = 0;
    // Create a copy of transactions
    let filteredTransactions = [...transactions];
    // Sort by date
    filteredTransactions.sort((a, b) => {
        if (sortDate.value === "newest") {
            return new Date(b.date) - new Date(a.date);
        }
        return new Date(a.date) - new Date(b.date);
    });

    filteredTransactions.forEach((transaction, index) => {
        if (
            search.value &&
            !transaction.description
                .toLowerCase()
                .includes(search.value.toLowerCase())
        ) {
            return;
        }
        if (
            filterCategory.value !== "All" &&
            transaction.category !== filterCategory.value
        ) {
            return;
        }
        if (
            filterType.value !== "All" &&
            transaction.type !== filterType.value
        ) {
            return;
        }
        if (transaction.type === "Income") {
            totalIncome += transaction.amount;
        } else {
            totalExpense += transaction.amount;
        }
        const div = document.createElement("div");
        div.className = "transaction";
        div.innerHTML = `
            <div class="transaction-info">
                <h3>${transaction.description}</h3>
                <p>${transaction.category} | ${transaction.date}</p>
            </div>

            <div class="transaction-amount ${
                transaction.type === "Income"
                    ? "income-text"
                    : "expense-text"
            }">

                ${transaction.type === "Income" ? "+" : "-"}
                ₹${transaction.amount}

            </div>

            <div class="actions">

                <button class="edit-btn"
                    onclick="editTransaction(${index})">
                    <i class="fa-solid fa-pen"></i>
                </button>

                <button class="delete-btn"
                    onclick="deleteTransaction(${index})">
                    <i class="fa-solid fa-trash"></i>
                </button>

            </div>
        `;
        transactionList.appendChild(div);
    });

    income.textContent = "₹" + totalIncome;
    expense.textContent = "₹" + totalExpense;
    balance.textContent = "₹" + (totalIncome - totalExpense);
}

// Edit Transaction
function editTransaction(index) {
    const t = transactions[index];
    description.value = t.description;
    amount.value = t.amount;
    category.value = t.category;
    type.value = t.type;
    date.value = t.date;
    editIndex = index;
    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

// Delete Transaction
function deleteTransaction(index) {
    const confirmDelete = confirm(
        "Are you sure you want to delete this transaction?");
    if (!confirmDelete) return;
    transactions.splice(index, 1);
    saveData();
    displayTransactions();
}

// Search
search.addEventListener("input", displayTransactions);

// Filter Category
filterCategory.addEventListener("change", displayTransactions);

// Filter Type
filterType.addEventListener("change", displayTransactions);

//Sort Type
sortDate.addEventListener("change", displayTransactions);

// Clear All Data
clearAll.addEventListener("click", () => {
    if (confirm("Delete all transactions?")) {
        transactions = [];
        saveData();
        displayTransactions();
    }
});

// Dark Mode
if (localStorage.getItem("theme") === "dark") {
    document.body.classList.add("dark");
    themeBtn.textContent = "☀️";

}

themeBtn.addEventListener("click", () => {
    document.body.classList.toggle("dark");
    if (document.body.classList.contains("dark")) {
        localStorage.setItem("theme", "dark");
        themeBtn.textContent = "☀️";
    } else {
        localStorage.setItem("theme", "light");
        themeBtn.textContent = "🌙";
    }
});

// Initial Load
displayTransactions();
exportCSV.addEventListener("click", () => {
    if (transactions.length === 0) {
        alert("No transactions available!");
        return;
    }
    let csv = "Description,Amount,Category,Type,Date\n";

    transactions.forEach(t => {
        csv += `${t.description},${t.amount},${t.category},${t.type},${t.date}\n`;
    });

    const blob = new Blob([csv], {
        type: "text/csv"
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Expense_Report.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
});
