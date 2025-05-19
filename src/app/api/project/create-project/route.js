import { connectDB } from "@/config/dbConfig";
import projectModel from "@/models/projectModel";
import userModel from "@/models/userModel";
import { NextResponse } from "next/server";

export async function POST(req) {
  const { fileData, messages, title, userId } = await req.json();

  try {
    await connectDB(); // (optional, if not already connected)

    // const newData = JSON.stringify(fileData);

    const temp = {
      "/App.js": {
        code: `import React, { useState, useEffect } from 'react';
import TransactionForm from './components/TransactionForm';
import TransactionList from './components/TransactionList';
import Summary from './components/Summary';
import { ArrowRight } from 'lucide-react';

function App() {
  const [transactions, setTransactions] = useState(() => {
    const storedTransactions = localStorage.getItem('transactions');
    return storedTransactions ? JSON.parse(storedTransactions) : [];
  });

  useEffect(() => {
    localStorage.setItem('transactions', JSON.stringify(transactions));
  }, [transactions]);

  const addTransaction = (transaction) => {
    setTransactions([...transactions, { ...transaction, id: Date.now() }]);
  };

  const deleteTransaction = (id) => {
    setTransactions(transactions.filter((transaction) => transaction.id !== id));
  };

  return (
    <div className="bg-gradient-to-br from-purple-100 to-purple-300 min-h-screen py-10 px-4 flex items-center justify-center">
      <div className="bg-white shadow-2xl rounded-2xl p-8 w-full max-w-3xl">
        <h1 className="text-3xl font-extrabold text-center text-purple-700 mb-6">Expense Tracker 💸</h1>
        <TransactionForm addTransaction={addTransaction} />
        <Summary transactions={transactions} />
        <TransactionList transactions={transactions} deleteTransaction={deleteTransaction} />
      </div>
    </div>
  );
}

export default App;`,
      },
      "/components/Summary.js": {
        code: `import React from 'react';

function Summary({ transactions }) {
  const income = transactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
  const expenses = transactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
  const balance = income - expenses;

  return (
    <div className="mb-4">
      <h2 className="text-xl font-semibold mb-2 text-purple-600">Summary</h2>
      <p className="text-green-700">Income: \${income.toFixed(2)}</p>
      <p className="text-red-700">Expenses: \${expenses.toFixed(2)}</p>
      <p className={\`font-bold text-\${balance >= 0 ? 'green' : 'red'}-700\`}>Balance: \${balance.toFixed(2)}</p>
    </div>
  );
}

export default Summary;`,
      },
      "/components/TransactionForm.js": {
        code: `import React, { useState } from 'react';
import { Plus } from 'lucide-react';

function TransactionForm({ addTransaction }) {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState('expense');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (description.trim() !== '' && amount) {
      addTransaction({ description, amount: parseFloat(amount), type });
      setDescription('');
      setAmount('');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mb-4 flex flex-col gap-2">
      <input
        type="text"
        className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
        placeholder="Description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />
      <input
        type="number"
        className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
        placeholder="Amount"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        step="0.01"
      />
      <select
        className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
        value={type}
        onChange={(e) => setType(e.target.value)}
      >
        <option value="expense">Expense</option>
        <option value="income">Income</option>
      </select>
      <button
        type="submit"
        className="bg-purple-500 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
      >
        Add Transaction <Plus className="h-5 w-5 inline-block" />
      </button>
    </form>
  );
}

export default TransactionForm;`,
      },
      "/components/TransactionList.js": {
        code: `import React from 'react';
import { Trash } from 'lucide-react';

function TransactionList({ transactions, deleteTransaction }) {
  return (
    <div>
      <h2 className="text-xl font-semibold mb-2 text-purple-600">Transactions</h2>
      {transactions.length === 0 ? (
        <p className="text-gray-500">No transactions added yet. 🙁</p>
      ) : (
        <ul className="divide-y divide-gray-200">
          {transactions.map((transaction) => (
            <li key={transaction.id} className="py-2 flex items-center justify-between">
              <div>
                <span className="font-medium">{transaction.description}</span>
                <span className={\`text-\${transaction.type === 'income' ? 'green' : 'red'}-500 ml-2\`}> ({transaction.type})</span>
              </div>
              <div>
                <span className="text-gray-700 mr-2">\${transaction.amount.toFixed(2)}</span>
                <button onClick={() => deleteTransaction(transaction.id)} className="text-red-500 hover:text-red-700">
                  <Trash className="h-5 w-5" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default TransactionList;`,
      },
    }

    let newProject = new projectModel({
      messages,
      title,
      userId,
      fileData: temp,
    });

    newProject = await newProject.save();

    return NextResponse.json({ success: true, message: "New Project Created", newProject });
  } catch (error) {
    return NextResponse.json({ success: false, message: error.message });
  }
}
