export default function GameMenu({ onSelectGame }) {
  return (
    <div style={{ padding: "20px" }}>
      <h2>Escolha um jogo</h2>

      <button onClick={() => onSelectGame("blackjack")}>
        Blackjack
      </button>

      <button onClick={() => onSelectGame("mines")}>
        Mines
      </button>
    </div>
  );
}