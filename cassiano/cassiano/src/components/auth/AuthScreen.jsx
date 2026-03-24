import { useState } from "react";

export default function AuthScreen({ onLoginSuccess }) {
  const [tab, setTab] = useState("login");
  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [registerForm, setRegisterForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  function handleRegister(e) {
    e.preventDefault();

    if (!registerForm.name || !registerForm.email || !registerForm.password) {
      alert("Preencha todos os campos.");
      return;
    }

    localStorage.setItem("blackjack_user", JSON.stringify(registerForm));
    onLoginSuccess(registerForm);
  }

  function handleLogin(e) {
    e.preventDefault();

    const savedUser = JSON.parse(localStorage.getItem("blackjack_user"));

    if (
      savedUser &&
      savedUser.email === loginForm.email &&
      savedUser.password === loginForm.password
    ) {
      onLoginSuccess(savedUser);
    } else {
      alert("E-mail ou senha inválidos.");
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-box">
        <h1>Royal React Casino</h1>

        <div className="tabs">
          <button
            type="button"
            className={tab === "login" ? "active" : ""}
            onClick={() => setTab("login")}
          >
            Login
          </button>
          <button
            type="button"
            className={tab === "register" ? "active" : ""}
            onClick={() => setTab("register")}
          >
            Cadastro
          </button>
        </div>

        {tab === "login" ? (
          <form onSubmit={handleLogin}>
            <input
              type="email"
              placeholder="E-mail"
              value={loginForm.email}
              onChange={(e) =>
                setLoginForm({ ...loginForm, email: e.target.value })
              }
            />
            <input
              type="password"
              placeholder="Senha"
              value={loginForm.password}
              onChange={(e) =>
                setLoginForm({ ...loginForm, password: e.target.value })
              }
            />
            <button type="submit">Entrar</button>
          </form>
        ) : (
          <form onSubmit={handleRegister}>
            <input
              type="text"
              placeholder="Nome"
              value={registerForm.name}
              onChange={(e) =>
                setRegisterForm({ ...registerForm, name: e.target.value })
              }
            />
            <input
              type="email"
              placeholder="E-mail"
              value={registerForm.email}
              onChange={(e) =>
                setRegisterForm({ ...registerForm, email: e.target.value })
              }
            />
            <input
              type="password"
              placeholder="Senha"
              value={registerForm.password}
              onChange={(e) =>
                setRegisterForm({ ...registerForm, password: e.target.value })
              }
            />
            <button type="submit">Criar conta</button>
          </form>
        )}
      </div>
    </div>
  );
}