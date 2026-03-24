import { SUITS, RANKS } from "../data/constants";

export function shuffle(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function createDeck(numberOfDecks = 6) {
  const deck = [];

  for (let d = 0; d < numberOfDecks; d++) {
    for (const suit of SUITS) {
      for (const rank of RANKS) {
        deck.push({
          id: `${d}-${suit}-${rank}-${Math.random().toString(36).slice(2)}`,
          suit,
          rank,
        });
      }
    }
  }

  return shuffle(deck);
}

export function drawOne(deck) {
  const [card, ...rest] = deck;
  return { card, deck: rest };
}