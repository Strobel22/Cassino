import { useState } from "react";
import AuthScreen from "./components/auth/AuthScreen";
import Header from "./components/layout/header";
import BlackjackGame from "./components/game/BlackjackGame";
import MinesGame from "./components/game/MinesGame";
import GameMenu from "./components/menu/GameMenu";

const DEFAULT_BALANCE = 10000;

export default function App() {
  const savedUser = JSON.parse(localStorage.getItem("blackjack_user"));
  const [user, setUser] = useState(savedUser || null);
  const [balance, setBalance] = useState(DEFAULT_BALANCE);
  const [currentGame, setCurrentGame] = useState(null);

  function handleLoginSuccess(loggedUser) {
    setUser(loggedUser);
  }

  function handleLogout() {
    setUser(null);
    setCurrentGame(null);
  }

  if (!user) {
    return <AuthScreen onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <>
      <Header user={user} balance={balance} onLogout={handleLogout} />

      {!currentGame && (
        <GameMenu onSelectGame={setCurrentGame} />
      )}

      {currentGame === "blackjack" && (
        <BlackjackGame balance={balance} setBalance={setBalance} />
      )}

      {currentGame === "mines" && (
        <MinesGame balance={balance} setBalance={setBalance} />
      )}
    </>
  );
}