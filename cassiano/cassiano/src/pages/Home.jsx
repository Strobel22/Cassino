import { Link } from "react-router-dom";

export default function Home() {
  return (
    <div className="container">
      <h1>Royal Casino</h1>
      <h2>Escolha um jogo</h2>

      <div className="menu">
        <Link to="/blackjack">
          <button>Blackjack</button>
        </Link>

        <Link to="/mines">
          <button>Mines</button>
        </Link>
      </div>
    </div>
  );
}