import React, { useState } from "react";
import { auth } from "../firebase";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from "firebase/auth";

export default function AuthPanel({ user }) {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [err, setErr] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setErr("");
    try {
      if (mode === "login") await signInWithEmailAndPassword(auth, email, pass);
      else await createUserWithEmailAndPassword(auth, email, pass);
    } catch (e2) {
      setErr(e2.message);
    }
  }

  if (user) {
    return (
      <div className="authBox">
        <div className="authRow">
          <div className="smallText">Signed in as</div>
          <div className="mono">{user.email}</div>
        </div>
        <button className="btn" onClick={() => signOut(auth)}>Logout</button>
      </div>
    );
  }

  return (
    <div className="authBox">
      <div className="authTabs">
        <button className={mode === "login" ? "tab active" : "tab"} onClick={() => setMode("login")}>Login</button>
        <button className={mode === "signup" ? "tab active" : "tab"} onClick={() => setMode("signup")}>Sign Up</button>
      </div>

      <form onSubmit={handleSubmit} className="authForm">
        <input className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" />
        <input className="input" value={pass} onChange={(e) => setPass(e.target.value)} placeholder="Password" type="password" />
        {err ? <div className="error">{err}</div> : null}
        <button className="btn" type="submit">{mode === "login" ? "Login" : "Create Account"}</button>
      </form>
      <div className="smallText">Note: enable Email/Password in Firebase Authentication.</div>
    </div>
  );
}
