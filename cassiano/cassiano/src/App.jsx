import { useState } from "react";
import AuthScreen from "./components/auth/AuthScreen";
import Header from "./components/layout/header";
import BlackjackGame from "./components/game/BlackjackGame";

const DEFAULT_BALANCE = 100000000;

export default function App() {
  const savedUser = JSON.parse(localStorage.getItem("blackjack_user"));
  const [user, setUser] = useState(savedUser || null);
  const [balance, setBalance] = useState(DEFAULT_BALANCE);

  function handleLoginSuccess(loggedUser) {
    setUser(loggedUser);
  }

  function handleLogout() {
    setUser(null);
  }

  if (!user) {
    return <AuthScreen onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <>
      <Header user={user} balance={balance} onLogout={handleLogout} />
      <BlackjackGame balance={balance} setBalance={setBalance} />
    </>
  );
}