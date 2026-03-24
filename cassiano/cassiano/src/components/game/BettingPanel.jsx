import { formatMoney } from "../../utils/format";

function BettingPanel({ bet, setBet, minBet }) {
  return (
    <div>
      <h2>Aposta</h2>
      <p>Mínimo: {formatMoney(minBet)}</p>

      <button onClick={() => setBet((prev) => Math.max(minBet, prev - 10))}>-</button>
      <input
        type="number"
        value={bet}
        onChange={(e) => setBet(Math.max(minBet, Number(e.target.value) || minBet))}
      />
      <button onClick={() => setBet((prev) => prev + 10)}>+</button>
    </div>
  );
}

export default BettingPanel;