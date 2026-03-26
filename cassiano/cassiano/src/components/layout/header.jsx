function formatMoney(value) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

export default function Header({ user, balance, onLogout }) {
  return (
    <header className="header">
      <div>
        <h1 className="logo"><center>Royal Cassino</center></h1>
        <p className="subtitle">Mesa de Blackjack</p>
      </div>

      <div className="header-info">
        <span>Jogador: {user.name}</span>
        <span>Saldo: {formatMoney(balance)}</span>
        <button onClick={onLogout} className="logout-btn">
          Sair
        </button>
      </div>
    </header>
  );
}