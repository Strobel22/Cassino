import React, { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { motion } from "framer-motion";
import { Dice5, LogOut, Settings, User, Wallet, Trophy, RotateCcw, PlayCircle, Minus, Plus } from "lucide-react";

const USERS_KEY = "blackjack_users_v1";
const SESSION_KEY = "blackjack_session_v1";
const SETTINGS_KEY = "blackjack_settings_v1";
const DEFAULT_BALANCE = 1000;
const MIN_BET = 10;

const SUITS = ["♠", "♥", "♦", "♣"];
const RANKS = [
  "A",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "10",
  "J",
  "Q",
  "K",
];

function createDeck(numberOfDecks = 6) {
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

function shuffle(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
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

  const isSoft = cards.some((card) => card.rank === "A") && total <= 21 && cards.reduce((sum, card) => sum + cardValue(card.rank), 0) !== total;
  return { total, isSoft };
}

function isBlackjack(cards) {
  return cards.length === 2 && evaluateHand(cards).total === 21;
}

function canSplit(cards) {
  return cards.length === 2 && cardValue(cards[0].rank) === cardValue(cards[1].rank);
}

function getUsers() {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
  } catch {
    return [];
  }
}

function setUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function getSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
  } catch {
    return null;
  }
}

function setSession(user) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
}

function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

function getSettings() {
  try {
    return JSON.parse(
      localStorage.getItem(SETTINGS_KEY) ||
        JSON.stringify({
          sound: false,
          darkTable: true,
          showHints: true,
          decks: 6,
          dealerHitsSoft17: true,
        })
    );
  } catch {
    return {
      sound: false,
      darkTable: true,
      showHints: true,
      decks: 6,
      dealerHitsSoft17: true,
    };
  }
}

function saveSettings(settings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

function formatMoney(value) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

function drawOne(deck) {
  const [card, ...rest] = deck;
  return { card, deck: rest };
}

function getDealerShouldHit(cards, dealerHitsSoft17) {
  const hand = evaluateHand(cards);
  if (hand.total < 17) return true;
  if (hand.total === 17 && hand.isSoft && dealerHitsSoft17) return true;
  return false;
}

function getInitialGameState(settings) {
  return {
    deck: createDeck(settings.decks),
    phase: "idle",
    message: "Defina sua aposta e clique em Distribuir.",
    bet: 50,
    insuranceOffered: false,
    insuranceBet: 0,
    activeHandIndex: 0,
    dealerRevealed: false,
    dealer: [],
    playerHands: [
      {
        cards: [],
        bet: 50,
        finished: false,
        doubled: false,
        surrendered: false,
        result: null,
      },
    ],
    history: [],
  };
}

function App() {
  const [users, setUsersState] = useState(getUsers());
  const [sessionUser, setSessionUser] = useState(getSession());
  const [settings, setSettings] = useState(getSettings());
  const [authError, setAuthError] = useState("");
  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [registerForm, setRegisterForm] = useState({ name: "", email: "", password: "" });
  const [game, setGame] = useState(() => getInitialGameState(getSettings()));

  useEffect(() => {
    if (game.deck.length < settings.decks * 52 * 0.25) {
      setGame((prev) => ({ ...prev, deck: createDeck(settings.decks) }));
    }
  }, [game.deck.length, settings.decks]);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  const currentUser = useMemo(() => {
    if (!sessionUser) return null;
    return users.find((u) => u.email === sessionUser.email) || null;
  }, [users, sessionUser]);

  useEffect(() => {
    if (currentUser) setSession(currentUser);
  }, [currentUser]);

  function updateUserBalance(newBalance) {
    if (!currentUser) return;
    const updatedUsers = users.map((u) =>
      u.email === currentUser.email ? { ...u, balance: newBalance } : u
    );
    setUsers(updatedUsers);
    setUsersState(updatedUsers);
    const updatedSession = { ...currentUser, balance: newBalance };
    setSessionUser(updatedSession);
    setSession(updatedSession);
  }

  function handleRegister(e) {
    e.preventDefault();
    setAuthError("");

    if (!registerForm.name || !registerForm.email || !registerForm.password) {
      setAuthError("Preencha todos os campos do cadastro.");
      return;
    }

    if (users.some((u) => u.email.toLowerCase() === registerForm.email.toLowerCase())) {
      setAuthError("Já existe uma conta com esse e-mail.");
      return;
    }

    const newUser = {
      name: registerForm.name,
      email: registerForm.email,
      password: registerForm.password,
      balance: DEFAULT_BALANCE,
      createdAt: new Date().toISOString(),
    };

    const updatedUsers = [...users, newUser];
    setUsers(updatedUsers);
    setUsersState(updatedUsers);
    setSessionUser(newUser);
    setSession(newUser);
    setRegisterForm({ name: "", email: "", password: "" });
    setGame(getInitialGameState(settings));
  }

  function handleLogin(e) {
    e.preventDefault();
    setAuthError("");
    const user = users.find(
      (u) => u.email === loginForm.email && u.password === loginForm.password
    );

    if (!user) {
      setAuthError("E-mail ou senha inválidos.");
      return;
    }

    setSessionUser(user);
    setSession(user);
    setLoginForm({ email: "", password: "" });
    setGame(getInitialGameState(settings));
  }

  function logout() {
    setSessionUser(null);
    clearSession();
    setGame(getInitialGameState(settings));
  }

  function changeBet(delta) {
    setGame((prev) => {
      const nextBet = Math.max(MIN_BET, prev.bet + delta);
      return {
        ...prev,
        bet: nextBet,
        playerHands: [{ ...prev.playerHands[0], bet: nextBet }],
      };
    });
  }

  function deal() {
    if (!currentUser) return;
    const baseBet = game.bet;

    if (baseBet < MIN_BET) {
      setGame((prev) => ({ ...prev, message: `A aposta mínima é ${formatMoney(MIN_BET)}.` }));
      return;
    }

    if (currentUser.balance < baseBet) {
      setGame((prev) => ({ ...prev, message: "Saldo insuficiente para essa aposta." }));
      return;
    }

    let deck = game.deck.length >= 15 ? [...game.deck] : createDeck(settings.decks);

    const p1 = drawOne(deck);
    deck = p1.deck;
    const d1 = drawOne(deck);
    deck = d1.deck;
    const p2 = drawOne(deck);
    deck = p2.deck;
    const d2 = drawOne(deck);
    deck = d2.deck;

    updateUserBalance(currentUser.balance - baseBet);

    const playerCards = [p1.card, p2.card];
    const dealerCards = [d1.card, d2.card];
    const playerBJ = isBlackjack(playerCards);
    const dealerBJ = isBlackjack(dealerCards);
    const insuranceOffered = dealerCards[0].rank === "A";

    let phase = "playerTurn";
    let message = "Sua vez. Você pode pedir, parar, dobrar, dividir ou render.";
    let dealerRevealed = false;
    let insuranceBet = 0;

    if (dealerBJ || playerBJ) {
      dealerRevealed = true;
      phase = "roundOver";
      let newBalance = currentUser.balance - baseBet;
      let result = "push";
      let roundMessage = "Empate.";

      if (playerBJ && dealerBJ) {
        newBalance += baseBet;
        result = "push";
        roundMessage = "Blackjack para ambos. Empate.";
      } else if (playerBJ) {
        newBalance += baseBet + baseBet * 2.5;
        result = "blackjack";
        roundMessage = "Blackjack! Pagamento 3:2.";
      } else if (dealerBJ) {
        result = "lose";
        roundMessage = "Dealer tem blackjack. Você perdeu.";
      }

      updateUserBalance(newBalance);
      message = roundMessage;
    }

    setGame((prev) => ({
      ...prev,
      deck,
      phase,
      message,
      dealerRevealed,
      insuranceOffered: insuranceOffered && !dealerRevealed,
      insuranceBet,
      activeHandIndex: 0,
      dealer: dealerCards,
      playerHands: [
        {
          cards: playerCards,
          bet: baseBet,
          finished: phase === "roundOver",
          doubled: false,
          surrendered: false,
          result: null,
        },
      ],
      history: prev.history,
    }));
  }

  function takeInsurance() {
    if (!currentUser || !game.insuranceOffered) return;
    const insuranceCost = Math.floor(game.playerHands[0].bet / 2);
    if (currentUser.balance < insuranceCost) {
      setGame((prev) => ({ ...prev, message: "Saldo insuficiente para seguro." }));
      return;
    }
    updateUserBalance(currentUser.balance - insuranceCost);
    setGame((prev) => ({
      ...prev,
      insuranceBet: insuranceCost,
      insuranceOffered: false,
      message: "Seguro contratado. O jogo continua.",
    }));
  }

  function declineInsurance() {
    setGame((prev) => ({
      ...prev,
      insuranceOffered: false,
      message: "Seguro recusado. Sua vez.",
    }));
  }

  function updateActiveHand(updater) {
    setGame((prev) => {
      const hands = [...prev.playerHands];
      hands[prev.activeHandIndex] = updater(hands[prev.activeHandIndex]);
      return { ...prev, playerHands: hands };
    });
  }

  function nextHandOrDealer(updatedHands, deck) {
    const nextIndex = updatedHands.findIndex((hand, idx) => idx > game.activeHandIndex && !hand.finished);
    if (nextIndex !== -1) {
      setGame((prev) => ({
        ...prev,
        playerHands: updatedHands,
        activeHandIndex: nextIndex,
        deck,
        message: `Mão ${nextIndex + 1}: sua vez.`,
      }));
      return;
    }
    runDealerTurn(updatedHands, deck);
  }

  function hit() {
    if (game.phase !== "playerTurn") return;
    const currentHand = game.playerHands[game.activeHandIndex];
    if (currentHand.finished) return;

    let deck = [...game.deck];
    const drawn = drawOne(deck);
    deck = drawn.deck;

    const updatedHands = [...game.playerHands];
    const hand = updatedHands[game.activeHandIndex];
    const newCards = [...hand.cards, drawn.card];
    const total = evaluateHand(newCards).total;

    updatedHands[game.activeHandIndex] = {
      ...hand,
      cards: newCards,
      finished: total >= 21,
      result: total > 21 ? "bust" : hand.result,
    };

    if (total > 21) {
      nextHandOrDealer(updatedHands, deck);
    } else {
      setGame((prev) => ({
        ...prev,
        deck,
        playerHands: updatedHands,
        message: total === 21 ? "21! Mão encerrada." : "Carta recebida. Continue ou pare.",
      }));
      if (total === 21) nextHandOrDealer(updatedHands, deck);
    }
  }

  function stand() {
    if (game.phase !== "playerTurn") return;
    const updatedHands = [...game.playerHands];
    updatedHands[game.activeHandIndex] = {
      ...updatedHands[game.activeHandIndex],
      finished: true,
    };
    nextHandOrDealer(updatedHands, game.deck);
  }

  function doubleDown() {
    if (!currentUser || game.phase !== "playerTurn") return;
    const hand = game.playerHands[game.activeHandIndex];
    if (hand.cards.length !== 2) return;
    if (currentUser.balance < hand.bet) {
      setGame((prev) => ({ ...prev, message: "Saldo insuficiente para dobrar." }));
      return;
    }

    updateUserBalance(currentUser.balance - hand.bet);
    let deck = [...game.deck];
    const drawn = drawOne(deck);
    deck = drawn.deck;

    const updatedHands = [...game.playerHands];
    const newCards = [...hand.cards, drawn.card];
    const total = evaluateHand(newCards).total;

    updatedHands[game.activeHandIndex] = {
      ...hand,
      cards: newCards,
      bet: hand.bet * 2,
      doubled: true,
      finished: true,
      result: total > 21 ? "bust" : null,
    };

    nextHandOrDealer(updatedHands, deck);
  }

  function splitHand() {
    if (!currentUser || game.phase !== "playerTurn") return;
    const hand = game.playerHands[game.activeHandIndex];
    if (!canSplit(hand.cards) || currentUser.balance < hand.bet) {
      setGame((prev) => ({ ...prev, message: "Não é possível dividir esta mão agora." }));
      return;
    }

    updateUserBalance(currentUser.balance - hand.bet);
    let deck = [...game.deck];

    const firstDraw = drawOne(deck);
    deck = firstDraw.deck;
    const secondDraw = drawOne(deck);
    deck = secondDraw.deck;

    const newHands = [...game.playerHands];
    newHands.splice(game.activeHandIndex, 1,
      {
        cards: [hand.cards[0], firstDraw.card],
        bet: hand.bet,
        finished: false,
        doubled: false,
        surrendered: false,
        result: null,
      },
      {
        cards: [hand.cards[1], secondDraw.card],
        bet: hand.bet,
        finished: false,
        doubled: false,
        surrendered: false,
        result: null,
      }
    );

    setGame((prev) => ({
      ...prev,
      deck,
      playerHands: newHands,
      message: "Mão dividida. Jogue a primeira mão.",
    }));
  }

  function surrender() {
    if (!currentUser || game.phase !== "playerTurn") return;
    const hand = game.playerHands[game.activeHandIndex];
    if (hand.cards.length !== 2) return;

    const refund = hand.bet / 2;
    updateUserBalance(currentUser.balance + refund);

    const updatedHands = [...game.playerHands];
    updatedHands[game.activeHandIndex] = {
      ...hand,
      surrendered: true,
      finished: true,
      result: "surrender",
    };

    nextHandOrDealer(updatedHands, game.deck);
  }

  function runDealerTurn(playerHands, deckFromState) {
    let deck = [...deckFromState];
    let dealerCards = [...game.dealer];

    while (getDealerShouldHit(dealerCards, settings.dealerHitsSoft17)) {
      const drawn = drawOne(deck);
      dealerCards = [...dealerCards, drawn.card];
      deck = drawn.deck;
    }

    const dealerTotal = evaluateHand(dealerCards).total;
    const results = [];
    let balanceDelta = 0;

    for (const hand of playerHands) {
      const total = evaluateHand(hand.cards).total;
      let result = hand.result;

      if (hand.surrendered) {
        result = "surrender";
      } else if (total > 21) {
        result = "bust";
      } else if (dealerTotal > 21) {
        result = "win";
        balanceDelta += hand.bet * 2;
      } else if (total > dealerTotal) {
        result = "win";
        balanceDelta += hand.bet * 2;
      } else if (total < dealerTotal) {
        result = "lose";
      } else {
        result = "push";
        balanceDelta += hand.bet;
      }

      results.push({ ...hand, result, finished: true });
    }

    if (game.insuranceBet > 0 && isBlackjack(dealerCards)) {
      balanceDelta += game.insuranceBet * 3;
    }

    if (currentUser) updateUserBalance(currentUser.balance + balanceDelta);

    const summary = results
      .map((hand, index) => `Mão ${index + 1}: ${translateResult(hand.result)}`)
      .join(" | ");

    setGame((prev) => ({
      ...prev,
      deck,
      dealer: dealerCards,
      dealerRevealed: true,
      phase: "roundOver",
      playerHands: results,
      message: summary || "Rodada encerrada.",
      history: [
        {
          id: Date.now(),
          dealerTotal,
          playerTotals: results.map((h) => evaluateHand(h.cards).total),
          summary: summary || "Rodada encerrada",
        },
        ...prev.history,
      ].slice(0, 8),
    }));
  }

  function newRound() {
    setGame((prev) => ({
      ...getInitialGameState(settings),
      deck: prev.deck.length ? prev.deck : createDeck(settings.decks),
      bet: prev.bet,
      playerHands: [{
        cards: [],
        bet: prev.bet,
        finished: false,
        doubled: false,
        surrendered: false,
        result: null,
      }],
      history: prev.history,
    }));
  }

  function resetBankroll() {
    if (!currentUser) return;
    updateUserBalance(DEFAULT_BALANCE);
  }

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-emerald-950 to-slate-900 text-white p-6 md:p-10">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-8 items-center min-h-[90vh]">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}>
            <Badge className="mb-4 bg-emerald-600 hover:bg-emerald-600">Cassino React</Badge>
            <h1 className="text-4xl md:text-6xl font-bold leading-tight mb-4">
              Projeto completo de <span className="text-emerald-400">Blackjack</span>
            </h1>
            <p className="text-slate-300 text-lg leading-relaxed mb-6">
              Tela de login com cadastro, header com nome do cassino, saldo e configurações da conta,
              além de um jogo de Blackjack com regras modernas: blackjack 3:2, split, double down,
              surrender, insurance e dealer batendo em soft 17 configurável.
            </p>
            <div className="grid sm:grid-cols-2 gap-4">
              {[
                "Cadastro e login com localStorage",
                "Saldo persistente por usuário",
                "Mesa responsiva com visual de cassino",
                "Histórico de rodadas",
              ].map((item) => (
                <div key={item} className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-200">
                  {item}
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }}>
            <Card className="bg-black/30 border-white/10 backdrop-blur-xl text-white rounded-3xl shadow-2xl">
              <CardHeader>
                <CardTitle className="text-2xl">Entrar no Cassino</CardTitle>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="login" className="w-full">
                  <TabsList className="grid grid-cols-2 w-full bg-white/10">
                    <TabsTrigger value="login">Login</TabsTrigger>
                    <TabsTrigger value="register">Cadastro</TabsTrigger>
                  </TabsList>

                  <TabsContent value="login" className="pt-6">
                    <form onSubmit={handleLogin} className="space-y-4">
                      <div>
                        <Label>E-mail</Label>
                        <Input
                          className="bg-white/10 border-white/10 mt-2"
                          value={loginForm.email}
                          onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                          placeholder="seuemail@email.com"
                        />
                      </div>
                      <div>
                        <Label>Senha</Label>
                        <Input
                          type="password"
                          className="bg-white/10 border-white/10 mt-2"
                          value={loginForm.password}
                          onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                          placeholder="********"
                        />
                      </div>
                      {authError && <p className="text-sm text-red-400">{authError}</p>}
                      <Button type="submit" className="w-full rounded-2xl bg-emerald-600 hover:bg-emerald-500">
                        Entrar
                      </Button>
                    </form>
                  </TabsContent>

                  <TabsContent value="register" className="pt-6">
                    <form onSubmit={handleRegister} className="space-y-4">
                      <div>
                        <Label>Nome</Label>
                        <Input
                          className="bg-white/10 border-white/10 mt-2"
                          value={registerForm.name}
                          onChange={(e) => setRegisterForm({ ...registerForm, name: e.target.value })}
                          placeholder="Seu nome"
                        />
                      </div>
                      <div>
                        <Label>E-mail</Label>
                        <Input
                          className="bg-white/10 border-white/10 mt-2"
                          value={registerForm.email}
                          onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
                          placeholder="seuemail@email.com"
                        />
                      </div>
                      <div>
                        <Label>Senha</Label>
                        <Input
                          type="password"
                          className="bg-white/10 border-white/10 mt-2"
                          value={registerForm.password}
                          onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
                          placeholder="Crie uma senha"
                        />
                      </div>
                      {authError && <p className="text-sm text-red-400">{authError}</p>}
                      <Button type="submit" className="w-full rounded-2xl bg-emerald-600 hover:bg-emerald-500">
                        Criar conta
                      </Button>
                    </form>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    );
  }

  const activeHand = game.playerHands[game.activeHandIndex];
  const canCurrentSplit = activeHand?.cards?.length === 2 && canSplit(activeHand.cards) && currentUser.balance >= activeHand.bet;
  const canCurrentDouble = activeHand?.cards?.length === 2 && currentUser.balance >= activeHand.bet;
  const canCurrentSurrender = activeHand?.cards?.length === 2;

  return (
    <div className={`min-h-screen ${settings.darkTable ? "bg-slate-950" : "bg-emerald-900"} text-white`}>
      <header className="sticky top-0 z-20 border-b border-white/10 bg-black/40 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-2xl bg-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-900/40">
              <Dice5 className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Royal React Casino</h1>
              <p className="text-sm text-slate-300">Mesa de Blackjack</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-2xl border border-white/10 px-4 py-2 bg-white/5 flex items-center gap-2">
              <User className="h-4 w-4 text-emerald-400" />
              <span className="text-sm">{currentUser.name}</span>
            </div>
            <div className="rounded-2xl border border-white/10 px-4 py-2 bg-white/5 flex items-center gap-2">
              <Wallet className="h-4 w-4 text-yellow-400" />
              <span className="text-sm font-semibold">{formatMoney(currentUser.balance)}</span>
            </div>

            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline" className="rounded-2xl border-white/10 bg-white/5 text-white hover:bg-white/10">
                  <Settings className="h-4 w-4 mr-2" /> Configurações
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-slate-950 text-white border-white/10 rounded-3xl">
                <DialogHeader>
                  <DialogTitle>Configurações da conta</DialogTitle>
                </DialogHeader>
                <div className="space-y-5 pt-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Mesa escura</p>
                      <p className="text-sm text-slate-400">Alterna o visual da mesa.</p>
                    </div>
                    <Switch checked={settings.darkTable} onCheckedChange={(value) => setSettings({ ...settings, darkTable: value })} />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Mostrar dicas</p>
                      <p className="text-sm text-slate-400">Exibe regras rápidas do jogo.</p>
                    </div>
                    <Switch checked={settings.showHints} onCheckedChange={(value) => setSettings({ ...settings, showHints: value })} />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Dealer bate em soft 17</p>
                      <p className="text-sm text-slate-400">Regra moderna comum em cassinos.</p>
                    </div>
                    <Switch checked={settings.dealerHitsSoft17} onCheckedChange={(value) => setSettings({ ...settings, dealerHitsSoft17: value })} />
                  </div>
                  <div>
                    <Label>Número de baralhos</Label>
                    <Input
                      type="number"
                      min={1}
                      max={8}
                      className="mt-2 bg-white/10 border-white/10"
                      value={settings.decks}
                      onChange={(e) => setSettings({ ...settings, decks: Math.max(1, Math.min(8, Number(e.target.value) || 6)) })}
                    />
                  </div>
                  <Button onClick={resetBankroll} className="w-full rounded-2xl bg-yellow-600 hover:bg-yellow-500 text-black">
                    Resetar saldo para {formatMoney(DEFAULT_BALANCE)}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>

            <Button onClick={logout} variant="destructive" className="rounded-2xl">
              <LogOut className="h-4 w-4 mr-2" /> Sair
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-4 md:p-6 grid xl:grid-cols-[1.2fr_380px] gap-6">
        <section className="space-y-6">
          <Card className="rounded-3xl border-white/10 bg-gradient-to-br from-emerald-900 to-emerald-950 text-white overflow-hidden">
            <CardContent className="p-6 md:p-8 space-y-8">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <p className="text-sm text-emerald-200">Status da rodada</p>
                  <h2 className="text-2xl md:text-3xl font-bold">{game.message}</h2>
                </div>
                <div className="flex items-center gap-3">
                  <Button onClick={newRound} variant="outline" className="rounded-2xl border-white/20 bg-white/10 text-white hover:bg-white/15">
                    <RotateCcw className="h-4 w-4 mr-2" /> Nova rodada
                  </Button>
                  <Button onClick={deal} className="rounded-2xl bg-yellow-500 hover:bg-yellow-400 text-black font-bold">
                    <PlayCircle className="h-4 w-4 mr-2" /> Distribuir
                  </Button>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6 items-start">
                <div className="rounded-3xl border border-white/10 bg-black/15 p-5">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <p className="text-sm text-emerald-200">Dealer</p>
                      <p className="text-lg font-semibold">
                        Total: {game.dealerRevealed ? evaluateHand(game.dealer).total : cardValue(game.dealer[0]?.rank || "0")}
                      </p>
                    </div>
                    <Badge className="bg-red-500/90">Mesa</Badge>
                  </div>
                  <div className="flex flex-wrap gap-3 min-h-[120px]">
                    {game.dealer.map((card, index) => (
                      <PlayingCard
                        key={card.id}
                        card={card}
                        hidden={!game.dealerRevealed && index === 1 && game.phase !== "roundOver"}
                      />
                    ))}
                  </div>
                </div>

                <div className="rounded-3xl border border-white/10 bg-black/15 p-5">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <p className="text-sm text-emerald-200">Aposta</p>
                      <p className="text-lg font-semibold">{formatMoney(game.bet)}</p>
                    </div>
                    <Badge className="bg-yellow-500 text-black">Mínimo {formatMoney(MIN_BET)}</Badge>
                  </div>
                  <div className="flex items-center gap-3">
                    <Button onClick={() => changeBet(-10)} variant="outline" className="rounded-2xl border-white/20 bg-white/10 text-white hover:bg-white/15">
                      <Minus className="h-4 w-4" />
                    </Button>
                    <Input
                      type="number"
                      min={MIN_BET}
                      value={game.bet}
                      onChange={(e) => {
                        const value = Math.max(MIN_BET, Number(e.target.value) || MIN_BET);
                        setGame((prev) => ({
                          ...prev,
                          bet: value,
                          playerHands: [{ ...prev.playerHands[0], bet: value }],
                        }));
                      }}
                      className="bg-white/10 border-white/10 text-white rounded-2xl"
                    />
                    <Button onClick={() => changeBet(10)} variant="outline" className="rounded-2xl border-white/20 bg-white/10 text-white hover:bg-white/15">
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>

              {game.insuranceOffered && (
                <div className="rounded-3xl border border-yellow-400/30 bg-yellow-500/10 p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div>
                    <p className="font-semibold text-yellow-300">Seguro disponível</p>
                    <p className="text-sm text-yellow-100">O dealer mostrou um Ás. Deseja contratar seguro por metade da aposta?</p>
                  </div>
                  <div className="flex gap-3">
                    <Button onClick={takeInsurance} className="rounded-2xl bg-yellow-500 hover:bg-yellow-400 text-black">
                      Fazer seguro
                    </Button>
                    <Button onClick={declineInsurance} variant="outline" className="rounded-2xl border-white/20 bg-white/10 text-white hover:bg-white/15">
                      Recusar
                    </Button>
                  </div>
                </div>
              )}

              <div className="space-y-4">
                {game.playerHands.map((hand, index) => {
                  const handEval = evaluateHand(hand.cards);
                  const isActive = game.activeHandIndex === index && game.phase === "playerTurn" && !hand.finished;
                  return (
                    <div key={index} className={`rounded-3xl border p-5 ${isActive ? "border-yellow-400 bg-yellow-500/10" : "border-white/10 bg-black/15"}`}>
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-4">
                        <div>
                          <p className="text-sm text-emerald-200">Sua mão {index + 1}</p>
                          <h3 className="text-xl font-bold">Total: {handEval.total}</h3>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <Badge className="bg-emerald-600">Aposta: {formatMoney(hand.bet)}</Badge>
                          {hand.doubled && <Badge className="bg-blue-600">Dobrada</Badge>}
                          {hand.surrendered && <Badge className="bg-zinc-600">Rendida</Badge>}
                          {hand.result && <Badge className="bg-purple-600">{translateResult(hand.result)}</Badge>}
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-3 min-h-[120px] mb-5">
                        {hand.cards.map((card) => (
                          <PlayingCard key={card.id} card={card} />
                        ))}
                      </div>
                      {isActive && (
                        <div className="flex flex-wrap gap-3">
                          <Button onClick={hit} className="rounded-2xl bg-emerald-600 hover:bg-emerald-500">Pedir</Button>
                          <Button onClick={stand} variant="outline" className="rounded-2xl border-white/20 bg-white/10 text-white hover:bg-white/15">Parar</Button>
                          <Button onClick={doubleDown} disabled={!canCurrentDouble} variant="outline" className="rounded-2xl border-white/20 bg-white/10 text-white hover:bg-white/15 disabled:opacity-50">Dobrar</Button>
                          <Button onClick={splitHand} disabled={!canCurrentSplit} variant="outline" className="rounded-2xl border-white/20 bg-white/10 text-white hover:bg-white/15 disabled:opacity-50">Dividir</Button>
                          <Button onClick={surrender} disabled={!canCurrentSurrender} variant="outline" className="rounded-2xl border-white/20 bg-white/10 text-white hover:bg-white/15 disabled:opacity-50">Render</Button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </section>

        <aside className="space-y-6">
          <Card className="rounded-3xl border-white/10 bg-white/5 text-white">
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Trophy className="h-5 w-5 text-yellow-400" /> Regras implementadas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-slate-200">
              <p>• Blackjack paga 3:2.</p>
              <p>• Dealer compra até 17 e pode bater em soft 17.</p>
              <p>• Double down após as 2 cartas iniciais.</p>
              <p>• Split quando as cartas têm o mesmo valor.</p>
              <p>• Surrender disponível nas 2 primeiras cartas.</p>
              <p>• Insurance quando o dealer mostra Ás.</p>
              {settings.showHints && (
                <>
                  <Separator className="bg-white/10" />
                  <p className="text-emerald-300">Dica: 21 com 2 cartas é blackjack. 21 com 3+ cartas é só 21.</p>
                </>
              )}
            </CardContent>
          </Card>

          <Card className="rounded-3xl border-white/10 bg-white/5 text-white">
            <CardHeader>
              <CardTitle>Histórico</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {game.history.length === 0 ? (
                <p className="text-sm text-slate-400">Nenhuma rodada finalizada ainda.</p>
              ) : (
                game.history.map((item) => (
                  <div key={item.id} className="rounded-2xl border border-white/10 bg-black/20 p-3">
                    <p className="text-sm font-medium">{item.summary}</p>
                    <p className="text-xs text-slate-400 mt-1">
                      Dealer: {item.dealerTotal} | Jogador: {item.playerTotals.join(", ")}
                    </p>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </aside>
      </main>
    </div>
  );
}

function translateResult(result) {
  switch (result) {
    case "blackjack":
      return "Blackjack";
    case "win":
      return "Vitória";
    case "lose":
      return "Derrota";
    case "push":
      return "Empate";
    case "bust":
      return "Estourou";
    case "surrender":
      return "Rendeu";
    default:
      return "Em jogo";
  }
}

function PlayingCard({ card, hidden = false }) {
  if (hidden) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="h-28 w-20 rounded-2xl bg-gradient-to-br from-slate-700 to-slate-900 border border-white/20 shadow-xl flex items-center justify-center text-white font-bold"
      >
        ?
      </motion.div>
    );
  }

  const isRed = card.suit === "♥" || card.suit === "♦";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="h-28 w-20 rounded-2xl bg-white border border-slate-300 shadow-xl p-2 flex flex-col justify-between"
    >
      <div className={`text-sm font-bold ${isRed ? "text-red-600" : "text-slate-900"}`}>
        {card.rank}
      </div>
      <div className={`text-3xl text-center ${isRed ? "text-red-600" : "text-slate-900"}`}>
        {card.suit}
      </div>
      <div className={`text-sm font-bold self-end rotate-180 ${isRed ? "text-red-600" : "text-slate-900"}`}>
        {card.rank}
      </div>
    </motion.div>
  );
}

export default App;
