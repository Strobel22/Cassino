export function cardValue(rank) {
  if (["J", "Q", "K"].includes(rank)) return 10;
  if (rank === "A") return 11;
  return Number(rank);
}

export function evaluateHand(cards) {
  let total = cards.reduce((sum, card) => sum + cardValue(card.rank), 0);
  let aces = cards.filter((card) => card.rank === "A").length;

  while (total > 21 && aces > 0) {
    total -= 10;
    aces -= 1;
  }

  const rawTotal = cards.reduce((sum, card) => sum + cardValue(card.rank), 0);
  const isSoft =
    cards.some((card) => card.rank === "A") &&
    total <= 21 &&
    rawTotal !== total;

  return { total, isSoft };
}

export function isBlackjack(cards) {
  return cards.length === 2 && evaluateHand(cards).total === 21;
}

export function canSplit(cards) {
  return cards.length === 2 && cardValue(cards[0].rank) === cardValue(cards[1].rank);
}

export function dealerShouldHit(cards, dealerHitsSoft17) {
  const hand = evaluateHand(cards);

  if (hand.total < 17) return true;
  if (hand.total === 17 && hand.isSoft && dealerHitsSoft17) return true;

  return false;
}