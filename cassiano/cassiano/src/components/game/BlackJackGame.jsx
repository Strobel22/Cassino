import { useState } from "react";
import PlayingCard from "./PlayingCard";

const MIN_BET = 10;
const suits = ["♠", "♥", "♦", "♣"];
const ranks = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];

function shuffle(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function createDeck() {
  const deck = [];
  for (const suit of suits) {
    for (const rank of ranks) {
      deck.push({
        id: `${suit}-${rank}-${Math.random().toString(36).slice(2)}`,
        suit,
        rank,
      });
    }
  }
  return shuffle(deck);
}

function drawCard(deck) {
  const newDeck = [...deck];
  const card = newDeck.shift();
  return { card, newDeck };
}

function cardValue(rank) {
  if (["J", "Q", "K"].includes(rank)) return 10;
  if (rank === "A") return 11;
  return Number(rank);
}

function evaluateHand(cards) {
  let total = cards.reduce((sum, card) => sum + cardValue(card.rank), 0);
  let aces = cards.filter((card) => card.rank === "A").length;

  while (total > 21 && aces > 0) {
    total -= 10;
    aces -= 1;
  }

  return total;
}

function isBlackjack(cards) {
  return cards.length === 2 && evaluateHand(cards) === 21;
}

function formatMoney(value) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

export default function BlackJackGame({ balance, setBalance }) {
  const [deck, setDeck] = useState(createDeck());
  const [playerCards, setPlayerCards] = useState([]);
  const [dealerCards, setDealerCards] = useState([]);
  const [bet, setBet] = useState(50);
  const [message, setMessage] = useState("Defina sua aposta e clique em Distribuir.");
  const [gameOver, setGameOver] = useState(false);
  const [dealerRevealed, setDealerRevealed] = useState(false);

  function resetTable() {
    setDeck(createDeck());
    setPlayerCards([]);
    setDealerCards([]);
    setMessage("Defina sua aposta e clique em Distribuir.");
    setGameOver(false);
    setDealerRevealed(false);
  }

  function deal() {
    if (bet < MIN_BET) {
      setMessage(`A aposta mínima é ${formatMoney(MIN_BET)}.`);
      return;
    }

    if (balance < bet) {
      setMessage("Saldo insuficiente para essa aposta.");
      return;
    }

    let currentDeck = createDeck();

    const p1 = drawCard(currentDeck);
    currentDeck = p1.newDeck;

    const d1 = drawCard(currentDeck);
    currentDeck = d1.newDeck;

    const p2 = drawCard(currentDeck);
    currentDeck = p2.newDeck;

    const d2 = drawCard(currentDeck);
    currentDeck = d2.newDeck;

    const player = [p1.card, p2.card];
    const dealer = [d1.card, d2.card];

    setDeck(currentDeck);
    setPlayerCards(player);
    setDealerCards(dealer);
    setDealerRevealed(false);
    setGameOver(false);
    setBalance((prev) => prev - bet);

    const playerBJ = isBlackjack(player);
    const dealerBJ = isBlackjack(dealer);

    if (playerBJ && dealerBJ) {
      setDealerRevealed(true);
      setBalance((prev) => prev + bet);
      setMessage("Empate. Ambos têm Blackjack.");
      setGameOver(true);
      return;
    }

    if (playerBJ) {
      setDealerRevealed(true);
      setBalance((prev) => prev + bet + bet * 2.5);
      setMessage("Blackjack! Você venceu com pagamento 3:2.");
      setGameOver(true);
      return;
    }

    if (dealerBJ) {
      setDealerRevealed(true);
      setMessage("Dealer tem Blackjack. Você perdeu.");
      setGameOver(true);
      return;
    }

    setMessage("Sua vez. Você pode pedir ou parar.");
  }

  function hit() {
    if (gameOver || playerCards.length === 0) return;

    const drawn = drawCard(deck);
    const newPlayerCards = [...playerCards, drawn.card];
    const total = evaluateHand(newPlayerCards);

    setDeck(drawn.newDeck);
    setPlayerCards(newPlayerCards);

    if (total > 21) {
      setDealerRevealed(true);
      setMessage("Você estourou. Dealer venceu.");
      setGameOver(true);
      return;
    }

    if (total === 21) {
      standWithCards(newPlayerCards, dealerCards, drawn.newDeck);
      return;
    }

    setMessage("Carta recebida. Sua vez continua.");
  }

  function stand() {
    if (gameOver || playerCards.length === 0) return;
    standWithCards(playerCards, dealerCards, deck);
  }

  function standWithCards(currentPlayerCards, currentDealerCards, currentDeck) {
    let dealer = [...currentDealerCards];
    let deckTemp = [...currentDeck];

    while (evaluateHand(dealer) < 17) {
      const drawn = drawCard(deckTemp);
      dealer.push(drawn.card);
      deckTemp = drawn.newDeck;
    }

    const playerTotal = evaluateHand(currentPlayerCards);
    const dealerTotal = evaluateHand(dealer);

    setDealerCards(dealer);
    setDeck(deckTemp);
    setDealerRevealed(true);
    setGameOver(true);

    if (dealerTotal > 21) {
      setBalance((prev) => prev + bet * 2);
      setMessage("Dealer estourou. Você venceu.");
      return;
    }

    if (playerTotal > dealerTotal) {
      setBalance((prev) => prev + bet * 2);
      setMessage("Você venceu.");
      return;
    }

    if (playerTotal < dealerTotal) {
      setMessage("Dealer venceu.");
      return;
    }

    setBalance((prev) => prev + bet);
    setMessage("Empate.");
  }

  return (
    <main className="container">
      <div className="table">
        <div className="section">
          <h2>Status</h2>
          <p>{message}</p>
        </div>

        <div className="section">
          <h2>Dealer</h2>
          <p>
            Total:{" "}
            {dealerRevealed
              ? evaluateHand(dealerCards)
              : dealerCards[0]
              ? cardValue(dealerCards[0].rank)
              : 0}
          </p>

          <div className="cards">
            {dealerCards.map((card, index) => (
              <PlayingCard
                key={card.id}
                card={card}
                hidden={!dealerRevealed && index === 1}
              />
            ))}
          </div>
        </div>

        <div className="section">
          <h2>Jogador</h2>
          <p>Total: {evaluateHand(playerCards)}</p>

          <div className="cards">
            {playerCards.map((card) => (
              <PlayingCard key={card.id} card={card} />
            ))}
          </div>
        </div>

        <div className="section">
          <h2>Aposta</h2>

          <div className="bet-controls">
            <button onClick={() => setBet((prev) => Math.max(MIN_BET, prev - 10))}>
              -
            </button>

            <input
              type="number"
              min={MIN_BET}
              value={bet}
              onChange={(e) =>
                setBet(Math.max(MIN_BET, Number(e.target.value) || MIN_BET))
              }
            />

            <button onClick={() => setBet((prev) => prev + 10)}>+</button>
          </div>
        </div>

        <div className="section actions">
          <button onClick={deal}>Distribuir</button>
          <button onClick={hit} disabled={gameOver || playerCards.length === 0}>
            Pedir
          </button>
          <button onClick={stand} disabled={gameOver || playerCards.length === 0}>
            Parar
          </button>
          <button onClick={resetTable}>Nova rodada</button>
        </div>

        <div className="section">
          <h2>Regras implementadas</h2>
          <ul className="rules-list">
            <li>Blackjack com pagamento 3:2</li>
            <li>Dealer compra carta até 17</li>
            <li>Ás vale 11 ou 1 automaticamente</li>
            <li>Empate devolve a aposta</li>
          </ul>
        </div>
      </div>
    </main>
  );
}