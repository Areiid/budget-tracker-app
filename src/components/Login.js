import React, { useState } from "react";
import "./Login.css";

function Login({ onLogin }) {
  const [username,setUsername]=useState(""); const [password,setPassword]=useState(""); const [error,setError]=useState("");
  const handleSubmit=(event)=>{ event.preventDefault(); if(!username.trim()||!password.trim()){setError("Both fields are required.");return;} onLogin(username.trim()); };
  return <main className="login-page dark">
    <nav className="site-nav" aria-label="Primary navigation"><a className="wordmark" href="#top">AREIID<span>■</span></a><p>Personal finance, simplified</p><a href="#signin">Member access ↘</a></nav>
    <section className="login-hero" id="top"><div className="hero-copy"><p className="eyebrow">■ CONTROL YOUR MONEY</p><h1>MAKE EVERY<br/>DOLLAR <em>COUNT.</em></h1><p className="hero-intro">A focused budget workspace for tracking what comes in, what goes out, and what comes next.</p><div className="hero-index"><span>01</span><span>TRACK</span><span>02</span><span>PLAN</span><span>03</span><span>GROW</span></div></div>
      <div className="login-panel" id="signin"><div className="panel-heading"><span>MEMBER LOGIN</span><span>↗</span></div><form onSubmit={handleSubmit} noValidate><label htmlFor="username">USERNAME</label><input id="username" type="text" value={username} onChange={e=>{setUsername(e.target.value);setError("");}} placeholder="Your name" autoComplete="username"/><label htmlFor="password">PASSWORD</label><input id="password" type="password" value={password} onChange={e=>{setPassword(e.target.value);setError("");}} placeholder="••••••••" autoComplete="current-password"/>{error&&<p className="form-error" role="alert">■ {error}</p>}<button type="submit">ENTER DASHBOARD <span>↗</span></button></form><p className="login-note">DEMO ACCESS / ANY USERNAME + PASSWORD</p></div>
    </section><footer className="login-footer"><span>AREIID BUDGET SYSTEMS</span><span>EST. 2026</span><span>YOUR MONEY. YOUR DIRECTION.</span></footer>
  </main>;
}
export default Login;
