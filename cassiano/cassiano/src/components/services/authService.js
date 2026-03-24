import { USERS_KEY, SESSION_KEY, DEFAULT_BALANCE } from "../data/constants";

export function getUsers() {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
  } catch {
    return [];
  }
}

export function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function getSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
  } catch {
    return null;
  }
}

export function saveSession(user) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

export function registerUser({ name, email, password }) {
  const users = getUsers();

  const exists = users.some((u) => u.email.toLowerCase() === email.toLowerCase());
  if (exists) {
    throw new Error("Já existe uma conta com esse e-mail.");
  }

  const newUser = {
    name,
    email,
    password,
    balance: DEFAULT_BALANCE,
    createdAt: new Date().toISOString(),
  };

  const updatedUsers = [...users, newUser];
  saveUsers(updatedUsers);
  saveSession(newUser);

  return newUser;
}

export function loginUser({ email, password }) {
  const users = getUsers();

  const user = users.find((u) => u.email === email && u.password === password);

  if (!user) {
    throw new Error("E-mail ou senha inválidos.");
  }

  saveSession(user);
  return user;
}

export function updateUserBalance(email, newBalance) {
  const users = getUsers();

  const updatedUsers = users.map((u) =>
    u.email === email ? { ...u, balance: newBalance } : u
  );

  saveUsers(updatedUsers);

  const updatedUser = updatedUsers.find((u) => u.email === email);
  saveSession(updatedUser);

  return updatedUser;
}