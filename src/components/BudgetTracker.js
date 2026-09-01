import React, { useMemo, useState } from "react";
import "./BudgetTracker.css";

const CATEGORIES = ["Housing", "Food", "Transport", "Utilities", "Lifestyle", "Other"];
const CATEGORY_COLORS = ["#f04d2f", "#d59b2d", "#788c5d", "#557b8d", "#936c83", "#77746d"];
const money = value => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);

function BudgetTracker({ user, onLogout }) {
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Other");
  const [history, setHistory] = useState([]);
  const [message, setMessage] = useState("");
  const [accounts, setAccounts] = useState(["Checking", "Savings", "Cash"]);
  const [activeAccount, setActiveAccount] = useState("Checking");
  const [goalName, setGoalName] = useState("Emergency fund");
  const [goalTarget, setGoalTarget] = useState(5000);

  const accountHistory = useMemo(() => history.filter(item => item.account === activeAccount), [history, activeAccount]);
  const totals = useMemo(() => history.reduce((result, item) => {
    result[item.type] += item.amount;
    result.balance += item.type === "income" ? item.amount : -item.amount;
    return result;
  }, { income: 0, expense: 0, balance: 0 }), [history]);
  const accountBalance = useMemo(() => accountHistory.reduce((sum, item) => sum + (item.type === "income" ? item.amount : -item.amount), 0), [accountHistory]);
  const categoryData = useMemo(() => CATEGORIES.map((name, index) => ({ name, color: CATEGORY_COLORS[index], value: history.filter(item => item.type === "expense" && item.category === name).reduce((sum, item) => sum + item.amount, 0) })).filter(item => item.value > 0), [history]);
  const maxFlow = Math.max(totals.income, totals.expense, 1);
  const goalProgress = Math.min(100, Math.max(0, (Math.max(0, totals.balance) / goalTarget) * 100));

  const insight = useMemo(() => {
    if (!history.length) return "Add a few transactions and your first financial insight will appear here.";
    if (!totals.expense) return `You have recorded ${money(totals.income)} in income and no expenses yet.`;
    const top = [...categoryData].sort((a, b) => b.value - a.value)[0];
    if (totals.expense > totals.income) return `Spending is ${money(totals.expense - totals.income)} above income. Review ${top?.name || "recent"} expenses first.`;
    const rate = totals.income ? ((totals.income - totals.expense) / totals.income) * 100 : 0;
    return `${top?.name || "Other"} is your largest spending category. Your current savings rate is ${rate.toFixed(0)}%.`;
  }, [history, totals, categoryData]);

  const addTransaction = type => {
    const parsed = parseFloat(amount);
    if (Number.isNaN(parsed) || parsed <= 0) { setMessage("Enter a positive amount to continue."); return; }
    if (!description.trim()) { setMessage("Add a short description for this transaction."); return; }
    setHistory(current => [{ id: Date.now(), type, amount: parsed, description: description.trim(), category: type === "income" ? "Income" : category, account: activeAccount, timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) }, ...current]);
    setAmount(""); setDescription(""); setMessage(`${type === "income" ? "Income" : "Expense"} added to ${activeAccount}.`);
  };

  const addAccount = () => {
    const name = window.prompt("Name the new account:");
    if (name?.trim() && !accounts.includes(name.trim())) { setAccounts(current => [...current, name.trim()]); setActiveAccount(name.trim()); }
  };
  const reset = () => { setHistory([]); setAmount(""); setDescription(""); setMessage("All transactions reset."); };

  return <main className="dashboard dark">
    <header className="dash-nav"><div className="wordmark">AREIID<span>■</span></div><p>BUDGET CONTROL / 001</p><div className="nav-actions"><button onClick={onLogout}>LOG OUT ↗</button></div></header>

    <section className="dash-head"><div><p className="eyebrow">■ WELCOME BACK, {user}</p><h1>MONEY<br/>IN <em>MOTION.</em></h1></div><div className="balance-block"><span>ALL-ACCOUNT BALANCE</span><strong className={totals.balance < 0 ? "negative" : ""}>{money(totals.balance)}</strong><small>{totals.balance >= 0 ? "■ ON TRACK" : "■ REVIEW SPENDING"}</small></div></section>

    <section className="account-strip" aria-label="Accounts"><div><span>ACCOUNTS</span><button onClick={addAccount}>+ ADD ACCOUNT</button></div>{accounts.map(name => { const balance = history.filter(x => x.account === name).reduce((sum, x) => sum + (x.type === "income" ? x.amount : -x.amount), 0); return <button key={name} className={name === activeAccount ? "active" : ""} onClick={() => setActiveAccount(name)} aria-pressed={name === activeAccount}><span>{name}</span><strong>{money(balance)}</strong></button>; })}</section>

    <section className="ledger"><aside className="controls"><div className="section-label"><span>01</span><span>NEW ENTRY / {activeAccount}</span></div><label htmlFor="description">DESCRIPTION</label><input className="description-input" id="description" value={description} onChange={e => { setDescription(e.target.value); setMessage(""); }} placeholder="e.g. Weekly groceries"/><label htmlFor="amount">AMOUNT / USD</label><input id="amount" type="number" min="0" step="0.01" value={amount} onChange={e => { setAmount(e.target.value); setMessage(""); }} placeholder="0.00"/><label htmlFor="category">EXPENSE CATEGORY</label><select id="category" value={category} onChange={e => setCategory(e.target.value)}>{CATEGORIES.map(item => <option key={item}>{item}</option>)}</select><div className="action-grid"><button onClick={() => addTransaction("income")}>+ INCOME</button><button onClick={() => addTransaction("expense")}>− EXPENSE</button></div><button className="reset" onClick={reset}>RESET ALL ↺</button>{message && <p className="status" role="status">■ {message}</p>}</aside>

      <div className="activity"><div className="section-label"><span>02</span><span>RECENT ACTIVITY</span><span>{String(accountHistory.length).padStart(2, "0")} ENTRIES</span></div><div className="summary-row"><div><span>{activeAccount.toUpperCase()} BALANCE</span><strong>{money(accountBalance)}</strong></div><div><span>ALL SPENDING</span><strong>{money(totals.expense)}</strong></div></div>{accountHistory.length === 0 ? <div className="empty"><span>■</span><h2>NO MOVEMENT<br/>YET.</h2><p>Add your first income or expense to start building this account ledger.</p></div> : <ol className="history-list">{accountHistory.slice(0, 6).map((entry, index) => <li key={entry.id}><span>{String(accountHistory.length - index).padStart(2, "0")}</span><div><strong>{entry.description}</strong><small>{entry.category} / {entry.timestamp}</small></div><b className={entry.type}>{entry.type === "income" ? "+" : "−"}{money(entry.amount)}</b></li>)}</ol>}</div>
    </section>

    <section className="intelligence"><article className="chart-panel"><div className="section-label"><span>03</span><span>SPENDING BY CATEGORY</span></div>{categoryData.length ? <div className="category-chart" role="img" aria-label="Spending totals by category">{categoryData.map(item => <div key={item.name}><div><span>{item.name}</span><strong>{money(item.value)}</strong></div><i style={{ width: `${(item.value / Math.max(...categoryData.map(x => x.value))) * 100}%`, background: item.color }}/></div>)}</div> : <p className="chart-empty">Expense categories will appear here.</p>}</article>
      <article className="chart-panel"><div className="section-label"><span>04</span><span>INCOME VS. EXPENSE</span></div><div className="flow-chart" role="img" aria-label={`Income ${money(totals.income)}, expenses ${money(totals.expense)}`}><div><span>INCOME</span><i style={{ height: `${Math.max(4, totals.income / maxFlow * 100)}%` }}/><strong>{money(totals.income)}</strong></div><div><span>EXPENSE</span><i style={{ height: `${Math.max(4, totals.expense / maxFlow * 100)}%` }}/><strong>{money(totals.expense)}</strong></div></div></article>
      <article className="insight-panel"><div className="section-label"><span>05</span><span>INSIGHT</span></div><p className="insight-mark">↳</p><h2>{insight}</h2></article>
    </section>

    <section className="goal-panel"><div><div className="section-label"><span>06</span><span>SAVINGS GOAL</span></div><input value={goalName} onChange={e => setGoalName(e.target.value)} aria-label="Savings goal name"/><p>Positive balance automatically counts toward this goal.</p></div><div className="goal-progress"><strong>{goalProgress.toFixed(0)}%</strong><div><i style={{ width: `${goalProgress}%` }}/></div><label>TARGET $<input type="number" min="1" value={goalTarget} onChange={e => setGoalTarget(Math.max(1, Number(e.target.value)))} aria-label="Savings goal target"/></label></div></section>
    <footer className="dash-footer"><span>AREIID BUDGET SYSTEMS</span><span>PRIVATE FINANCIAL WORKSPACE</span><span>EST. 2026</span></footer>
  </main>;
}
export default BudgetTracker;
