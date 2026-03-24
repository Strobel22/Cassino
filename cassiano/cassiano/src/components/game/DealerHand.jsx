import PlayingCard from "./PlayingCard";
import { cardValue, evaluateHand } from "../../utils/hand";

function DealerHand({ dealerCards, dealerRevealed, phase }) {
  const visibleTotal = dealerRevealed
    ? evaluateHand(dealerCards).total
    : cardValue(dealerCards[0]?.rank || "0");

  return (
    <div>
      <h2>Dealer</h2>
      <p>Total: {visibleTotal}</p>

      <div>
        {dealerCards.map((card, index) => (
          <PlayingCard
            key={card.id}
            card={card}
            hidden={!dealerRevealed && index === 1 && phase !== "roundOver"}
          />
        ))}
      </div>
    </div>
  );
}

export default DealerHand;