import { useState } from "react";

function RegisterForm({ onRegister }) {
  const [form, setForm] = useState({ name: "", email: "", password: "" });

  function handleSubmit(e) {
    e.preventDefault();
    onRegister(form);
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>Cadastro</h2>

      <input
        type="text"
        placeholder="Nome"
        value={form.name}
        onChange={(e) => setForm({ ...form, name: e.target.value })}
      />

      <input
        type="email"
        placeholder="E-mail"
        value={form.email}
        onChange={(e) => setForm({ ...form, email: e.target.value })}
      />

      <input
        type="password"
        placeholder="Senha"
        value={form.password}
        onChange={(e) => setForm({ ...form, password: e.target.value })}
      />

      <button type="submit">Criar conta</button>
    </form>
  );
}

export default RegisterForm;