import { useState } from "react";

const GRID_SIZE = 4;

function createGrid(mines) {
  const cells = Array(GRID_SIZE * GRID_SIZE).fill("safe");
  let placed = 0;

  while (placed < mines) {
    const index = Math.floor(Math.random() * cells.length);
    if (cells[index] !== "mine") {
      cells[index] = "mine";
      placed++;
    }
  }

  return cells.map(cell => ({
    type: cell,
    revealed: false
  }));
}

export default function MinesGame({ balance, setBalance }) {
  const [mines, setMines] = useState(3);
  const [bet, setBet] = useState(10);
  const [grid, setGrid] = useState(createGrid(mines));
  const [gameOver, setGameOver] = useState(false);

  const multiplier = (1.15 + mines * 0.30).toFixed(2);

  function startNewGame() {
    if (bet > balance) {
      alert("Saldo insuficiente!");
      return;
    }

    setBalance(balance - bet);
    setGrid(createGrid(mines));
    setGameOver(false);
  }

  function handleCellClick(index) {
    if (gameOver || grid[index].revealed) return;

    const newGrid = [...grid];
    newGrid[index].revealed = true;
    setGrid(newGrid);

    if (newGrid[index].type === "mine") {
      setGameOver(true);
      alert("💣 Você perdeu!");
      return;
    }
  }

  function cashOut() {
    const winnings = bet * multiplier;
    setBalance(balance + winnings);
    setGameOver(true);
  }

  return (
    <div>
      <h2>Mines</h2>

      <p>Saldo: R$ {balance}</p>

      <div>
        <label>Bombas: </label>
        <input
          type="number"
          min="1"
          max="10"
          value={mines}
          onChange={e => setMines(Number(e.target.value))}
        />
      </div>

      <div>
        <label>Aposta: </label>
        <input
          type="number"
          min="1"
          value={bet}
          onChange={e => setBet(Number(e.target.value))}
        />
      </div>

      <p>Multiplicador atual: {multiplier}x</p>

      <button onClick={startNewGame}>Iniciar rodada</button>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, 80px)",
          gap: "10px",
          marginTop: "20px"
        }}
      >
        {grid.map((cell, i) => (
          <button
            key={i}
            onClick={() => handleCellClick(i)}
            style={{ height: "80px" }}
          >
            {cell.revealed ? (cell.type === "mine" ? "💣" : "💎") : "?"}
          </button>
        ))}
      </div>

      <button onClick={cashOut} disabled={gameOver}>
        Sacar
      </button>
    </div>
  );
}