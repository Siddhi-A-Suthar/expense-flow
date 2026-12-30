export const sumByType = (list, type) =>
  list.filter((t) => t.type === type).reduce((acc, t) => acc + t.amount, 0);

export const totals = (list) => {
  const income = sumByType(list, 'income');
  const expense = sumByType(list, 'expense');
  return { income, expense, balance: income - expense };
};

export const forDate = (list, iso) => list.filter((t) => t.date === iso);
export const forMonth = (list, key) => list.filter((t) => t.date.startsWith(key));

// { "2026-12-14": { income: 0, expense: 2000 } }
export const dailyMap = (list) =>
  list.reduce((acc, t) => {
    const day = acc[t.date] ?? { income: 0, expense: 0 };
    return { ...acc, [t.date]: { ...day, [t.type]: day[t.type] + t.amount } };
  }, {});

export const expenseByCategory = (list) => {
  const map = list
    .filter((t) => t.type === 'expense')
    .reduce((acc, t) => ({ ...acc, [t.category]: (acc[t.category] ?? 0) + t.amount }), {});
  return Object.entries(map).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
};

export const topSpendingDay = (list) =>
  Object.entries(dailyMap(list)).map(([date, v]) => ({ date, amount: v.expense }))
    .filter((d) => d.amount > 0).sort((a, b) => b.amount - a.amount)[0];
