import Transaction from '../models/Transaction.js';

const dateMatch = (ownerId, startDate, endDate) => {
  const query = { ownerId };
  if (startDate || endDate) query.date = {};
  if (startDate) query.date.$gte = new Date(`${startDate}T00:00:00.000Z`);
  if (endDate) query.date.$lte = new Date(`${endDate}T23:59:59.999Z`);
  return query;
};

export async function summaryFor(ownerId, startDate, endDate) {
  const rows = await Transaction.aggregate([
    { $match: dateMatch(ownerId, startDate, endDate) },
    { $group: { _id: '$type', total: { $sum: '$amount' }, count: { $sum: 1 } } }
  ]);
  const income = rows.find((r) => r._id === 'income')?.total || 0;
  const expenses = rows.find((r) => r._id === 'expense')?.total || 0;
  return { income, expenses, balance: income - expenses, netSavings: income - expenses, count: rows.reduce((n, r) => n + r.count, 0) };
}

export async function analyticsFor(ownerId, startDate, endDate) {
  const match = dateMatch(ownerId, startDate, endDate);
  const [transactions, daily, categoryRows, incomeExpenseOverTime] = await Promise.all([
    Transaction.find(match).lean(),
    Transaction.aggregate([
      { $match: { ...match, type: 'expense' } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$date', timezone: 'UTC' } }, expenses: { $sum: '$amount' } } },
      { $sort: { _id: 1 } }
    ]),
    Transaction.aggregate([
      { $match: { ...match, type: 'expense' } },
      { $group: { _id: '$categoryId', value: { $sum: '$amount' } } },
      { $sort: { value: -1 } }
    ]),
    Transaction.aggregate([
      { $match: match },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$date', timezone: 'UTC' } }, income: { $sum: { $cond: [{ $eq: ['$type', 'income'] }, '$amount', 0] } }, expenses: { $sum: { $cond: [{ $eq: ['$type', 'expense'] }, '$amount', 0] } } } },
      { $sort: { _id: 1 } }
    ])
  ]);
  const income = transactions.filter((t) => t.type === 'income').reduce((a, t) => a + t.amount, 0);
  const expenses = transactions.filter((t) => t.type === 'expense').reduce((a, t) => a + t.amount, 0);
  const firstTransactionDate = transactions.reduce((first, transaction) => Math.min(first, new Date(transaction.date).getTime()), Infinity);
  const from = startDate ? Date.parse(`${startDate}T00:00:00Z`) : firstTransactionDate;
  const through = endDate ? Date.parse(`${endDate}T00:00:00Z`) : Date.now();
  const days = Number.isFinite(from) ? Math.max(1, Math.floor((through - from) / 86400000) + 1) : 1;
  return {
    income, expenses, difference: income - expenses,
    averageDailyExpenses: Math.round(expenses / days),
    highestSpendingCategoryId: categoryRows[0]?._id || null,
    categoryBreakdown: categoryRows.map((row) => ({ categoryId: row._id, value: row.value })),
    spendingOverTime: daily,
    incomeExpenseOverTime
  };
}
