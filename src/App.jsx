import { useEffect, useState } from "react";
import {
  login,
  signup,
  createShortUrl,
  getCodes,
  deleteCode,
} from "./api";
import "./App.css";

export default function App() {
  const token = localStorage.getItem("token");

  const [mode, setMode] = useState("login"); // login | signup
  const [form, setForm] = useState({
    firstname: "",
    lastname: "",
    email: "",
    password: "",
  });

  const [url, setUrl] = useState("");
  const [codes, setCodes] = useState([]);
  const [loading, setLoading] = useState(false);

  const update = (k, v) => setForm({ ...form, [k]: v });

  // ---------- LOAD ----------
  const loadCodes = async () => {
    if (!token) return;
    const res = await getCodes();
    setCodes(res.codes || []);
  };

  useEffect(() => {
    loadCodes();
  }, [token]);

  // ---------- LOGIN ----------
  const handleLogin = async () => {
    const res = await login(form.email, form.password);
    localStorage.setItem("token", res.token);
    window.location.reload();
  };

  // ---------- SIGNUP ----------
  const handleSignup = async () => {
    await signup(form);
    alert("Signup success — now login");
    setMode("login");
  };

  // ---------- SHORTEN ----------
  const handleShorten = async () => {
    if (!url) return;
    setLoading(true);
    await createShortUrl(url);
    setUrl("");
    await loadCodes();
    setLoading(false);
  };

  // ---------- DELETE ----------
  const handleDelete = async (id) => {
    await deleteCode(id);
    loadCodes();
  };

  const logout = () => {
    localStorage.removeItem("token");
    window.location.reload();
  };

  const copy = (code) => {
    navigator.clipboard.writeText(`http://localhost:9999/${code}`);
    alert("Copied");
  };

  return (
    <div className="container">
      <h1>URL Shortener</h1>

      {/* ---------------- AUTH ---------------- */}

      {!token && (
        <div className="card">
          <div className="row space">
            <h2>{mode === "login" ? "Login" : "Signup"}</h2>
            <button
              className="ghost"
              onClick={() =>
                setMode(mode === "login" ? "signup" : "login")
              }
            >
              Switch
            </button>
          </div>

          {mode === "signup" && (
            <div className="row">
              <input
                placeholder="First name"
                onChange={(e) => update("firstname", e.target.value)}
              />
              <input
                placeholder="Last name"
                onChange={(e) => update("lastname", e.target.value)}
              />
            </div>
          )}

          <div className="row">
            <input
              placeholder="Email"
              onChange={(e) => update("email", e.target.value)}
            />
            <input
              type="password"
              placeholder="Password"
              onChange={(e) => update("password", e.target.value)}
            />
          </div>

          <button onClick={mode === "login" ? handleLogin : handleSignup}>
            {mode === "login" ? "Login" : "Create Account"}
          </button>
        </div>
      )}

      {/* ---------------- DASHBOARD ---------------- */}

      {token && (
        <>
          <div className="card">
            <div className="row space">
              <h2>Create Short URL</h2>
              <button className="danger" onClick={logout}>
                Logout
              </button>
            </div>

            <div className="row">
              <input
                placeholder="Paste long URL"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
              />
              <button onClick={handleShorten}>
                {loading ? "..." : "Shorten"}
              </button>
            </div>
          </div>

          <div className="card">
            <h2>Your Links</h2>

            {codes.map((c) => (
              <div key={c.id} className="codeRow">
                <div>
                  <a
                    href={`http://localhost:9999/${c.shortCode}`}
                    target="_blank"
                  >
                    {c.shortCode}
                  </a>
                  <span className="arrow">→</span>
                  <span className="target">{c.targetUrl}</span>
                </div>

                <div className="row">
                  <button onClick={() => copy(c.shortCode)}>
                    Copy
                  </button>
                  <button
                    className="danger"
                    onClick={() => handleDelete(c.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
