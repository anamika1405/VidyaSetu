"use client";

import { useEffect, useMemo, useRef, useState } from "react";

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE || "http://localhost:4000").replace(/\/+$/, "");

async function safeJson(res) {
  try {
    return await res.json();
  } catch {
    return null;
  }
}

async function apiRequest(path, options = {}) {
  try {
    const res = await fetch(`${API_BASE}${path}`, options);
    const data = await safeJson(res);
    if (!res.ok) {
      return { ok: false, data, error: data?.message || `Request failed (${res.status})` };
    }
    return { ok: true, data };
  } catch {
    return {
      ok: false,
      data: null,
      error: `Network error. Ensure backend is running at ${API_BASE} and CORS allows http://localhost:3000.`,
    };
  }
}

export default function HomePage() {
  const schoolIdRef = useRef(null);
  const emailRef = useRef(null);
  const passwordRef = useRef(null);

  const [form, setForm] = useState({
    school_id: "11111111-1111-1111-1111-111111111111",
    email: "schooladmin@sunrise.edu.in",
    password: "Password@123",
  });
  const [token, setToken] = useState("");
  const [students, setStudents] = useState([]);
  const [dues, setDues] = useState([]);
  const [collections, setCollections] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [status, setStatus] = useState("Ready");

  useEffect(() => {
    const saved = window.localStorage.getItem("erp_token");
    if (saved) {
      setToken(saved);
    }
  }, []);

  const headers = useMemo(() => {
    const h = { "Content-Type": "application/json" };
    if (token) {
      h.Authorization = `Bearer ${token}`;
    }
    return h;
  }, [token]);

  async function login() {
    setStatus("Logging in...");

    const payload = {
      school_id: (schoolIdRef.current?.value ?? form.school_id).trim(),
      email: (emailRef.current?.value ?? form.email).trim(),
      password: passwordRef.current?.value ?? form.password,
    };

    const result = await apiRequest("/api/v1/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!result.ok) {
      setStatus(result.error || "Login failed");
      return;
    }
    setToken(result.data.token);
    window.localStorage.setItem("erp_token", result.data.token);
    setStatus("Login successful");
  }

  async function fetchStudents() {
    setStatus("Loading students...");
    const result = await apiRequest("/api/v1/students?q=", { headers });
    if (!result.ok) {
      setStatus(result.error || "Failed to load students");
      return;
    }
    setStudents(Array.isArray(result.data) ? result.data : []);
    setStatus("Students loaded");
  }

  async function fetchDues() {
    setStatus("Loading dues...");
    const result = await apiRequest("/api/v1/fees/due-report", { headers });
    if (!result.ok) {
      setStatus(result.error || "Failed to load dues");
      return;
    }
    setDues(Array.isArray(result.data) ? result.data : []);
    setStatus("Dues loaded");
  }

  async function fetchCollections() {
    setStatus("Loading fee collection...");
    const result = await apiRequest("/api/v1/payments/collection-report", { headers });
    if (!result.ok) {
      setStatus(result.error || "Failed to load collection");
      return;
    }
    setCollections(Array.isArray(result.data) ? result.data : []);
    setStatus("Collection loaded");
  }

  async function fetchAttendance() {
    setStatus("Loading attendance summary...");
    const result = await apiRequest("/api/v1/attendance/monthly-summary?month=2026-02", { headers });
    if (!result.ok) {
      setStatus(result.error || "Failed to load attendance");
      return;
    }
    setAttendance(Array.isArray(result.data) ? result.data : []);
    setStatus("Attendance loaded");
  }

  function logout() {
    setToken("");
    window.localStorage.removeItem("erp_token");
    setStatus("Token cleared");
  }

  return (
    <main className="page">
      <section className="hero">
        <h1>Mini School ERP Dashboard Scaffold</h1>
        <p>
          Connected to backend modules: auth, students, fees, payments, attendance.
        </p>
        <p className="muted">API base: {API_BASE}</p>
      </section>

      <section className="grid">
        <article className="card">
          <h2>1) Login</h2>
          <label>School ID</label>
          <input
            ref={schoolIdRef}
            value={form.school_id}
            onChange={(e) => setForm({ ...form, school_id: e.target.value })}
            autoComplete="off"
          />
          <label>Email</label>
          <input
            ref={emailRef}
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            autoComplete="username"
          />
          <label>Password</label>
          <input
            ref={passwordRef}
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            autoComplete="current-password"
          />
          <div className="row">
            <button onClick={login}>Login</button>
            <button className="warn" onClick={logout}>
              Clear Token
            </button>
          </div>
          <div className="status">Status: {status}</div>
        </article>

        <article className="card">
          <h2>2) Module Data Fetch</h2>
          <div className="row">
            <button onClick={fetchStudents}>Students</button>
            <button onClick={fetchDues}>Dues</button>
            <button onClick={fetchCollections}>Collection</button>
            <button className="alt" onClick={fetchAttendance}>
              Attendance
            </button>
          </div>
          <p className="muted">Use login first, then fetch each module dataset.</p>
        </article>

        <article className="card">
          <h2>Students</h2>
          <ul className="list">
            {students.map((s) => (
              <li className="item" key={s.id}>
                {s.admission_no} - {s.first_name} {s.last_name || ""}
              </li>
            ))}
          </ul>
        </article>

        <article className="card">
          <h2>Fee Dues</h2>
          <ul className="list">
            {dues.map((d) => (
              <li className="item" key={d.id}>
                {d.admission_no} | Due: {d.amount_due} | Paid: {d.amount_paid} | {d.status}
              </li>
            ))}
          </ul>
        </article>

        <article className="card">
          <h2>Collection</h2>
          <ul className="list">
            {collections.map((c) => (
              <li className="item" key={c.id}>
                <span className="paid">₹{c.amount}</span> on {c.payment_date} ({c.receipt_no})
              </li>
            ))}
          </ul>
        </article>

        <article className="card">
          <h2>Attendance (2026-02)</h2>
          <ul className="list">
            {attendance.map((a) => (
              <li className="item" key={a.student_id}>
                Student {a.student_id.slice(0, 8)}... | P:{a.present_days} A:{a.absent_days} L:{a.late_days}
              </li>
            ))}
          </ul>
        </article>
      </section>
    </main>
  );
}
