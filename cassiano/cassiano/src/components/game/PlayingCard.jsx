export default function PlayingCard({ card, hidden = false }) {
  if (hidden) {
    return <div className="card back">?</div>;
  }

  const isRed = card.suit === "♥" || card.suit === "♦";

  return (
    <div className={`card ${isRed ? "red" : "black"}`}>
      <div>{card.rank}</div>
      <div className="card-center">{card.suit}</div>
      <div className="card-bottom">{card.rank}</div>
    </div>
  );
}