/* ============ Services — Expense Splitter (F17) ============
   Equal or custom splits, live balances, and minimal
   "who owes whom" settlement (greedy algorithm).          */

App.expenses = {
  CATEGORIES: ['tickets', 'food', 'transport', 'shopping', 'stay', 'other'],

  add({ paidBy, amount, category, note, splitType, among, shares }) {
    const trip = App.trip();
    amount = Number(amount);
    if (!amount || amount <= 0) {
      App.toast('Expense amount must be a positive number', 'red');
      return null;
    }
    if (!among || !among.length) {
      App.toast('Split needs at least one member', 'red');
      return null;
    }
    const exp = {
      id: App.uid('exp_'), paidBy, amount, category: category || 'other',
      note: note || '', splitType: splitType || 'equal',
      among: among || trip.memberIds, shares: shares || {}, at: Date.now(),
    };
    if (exp.splitType === 'equal') {
      // paise-accurate split: the remainder is spread one paisa at a time,
      // so the shares always sum to the exact amount (₹100.50 / 2 → 50.25 + 50.25)
      const paise = Math.round(amount * 100);
      const count = exp.among.length;
      const each = Math.floor(paise / count);
      const rem = paise - each * count;
      exp.among.forEach((m, i) => {
        exp.shares[m] = (each + (i < rem ? 1 : 0)) / 100;
      });
    }
    trip.expenses.push(exp);
    App.bus.post('💸', App.memberById(paidBy).name + ' logged ' + App.fmtRs(amount) +
      ' for ' + exp.category + (note ? ' — ' + note : '') + ' (split ' + exp.splitType + ')');
    return exp;
  },

  remove(id) {
    const trip = App.trip();
    trip.expenses = trip.expenses.filter(e => e.id !== id);
  },

  // net position per member: paid − owed
  balances(trip) {
    const b = {};
    trip.memberIds.forEach(m => { b[m] = { paid: 0, owes: 0 }; });
    for (const e of trip.expenses) {
      if (b[e.paidBy]) b[e.paidBy].paid += e.amount;
      for (const m of Object.keys(e.shares)) if (b[m]) b[m].owes += e.shares[m];
    }
    trip.memberIds.forEach(m => { b[m].net = b[m].paid - b[m].owes; });
    return b;
  },

  // minimum transfers to settle everything (greedy: biggest debtor ↔ biggest creditor)
  settlements(trip) {
    const b = this.balances(trip);
    const debtors = [], creditors = [];
    trip.memberIds.forEach(m => {
      const net = Math.round(b[m].net);
      if (net < -1) debtors.push({ m, amt: -net });
      if (net > 1) creditors.push({ m, amt: net });
    });
    debtors.sort((x, y) => y.amt - x.amt);
    creditors.sort((x, y) => y.amt - x.amt);
    const out = [];
    let i = 0, j = 0;
    while (i < debtors.length && j < creditors.length) {
      const pay = Math.min(debtors[i].amt, creditors[j].amt);
      out.push({ from: debtors[i].m, to: creditors[j].m, amount: pay });
      debtors[i].amt -= pay; creditors[j].amt -= pay;
      if (debtors[i].amt <= 1) i++;
      if (creditors[j].amt <= 1) j++;
    }
    return out;
  },

  total(trip) { return trip.expenses.reduce((s, e) => s + e.amount, 0); },
};
