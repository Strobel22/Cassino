import PlayingCard from "./PlayingCard";
import { evaluateHand } from "../../utils/hand";
import { formatMoney } from "../../utils/format";

function PlayerHand({ hand, index, isActive }) {
  const handEval = evaluateHand(hand.cards);

  return (
    <div style={{ border: isActive ? "2px solid gold" : "1px solid gray" }}>
      <h3>Mão {index + 1}</h3>
      <p>Total: {handEval.total}</p>
      <p>Aposta: {formatMoney(hand.bet)}</p>

      <div>
        {hand.cards.map((card) => (
          <PlayingCard key={card.id} card={card} />
        ))}
      </div>

      {hand.result && <p>Resultado: {hand.result}</p>}
    </div>
  );
}

export default PlayerHand;