function GameActions({
  onDeal,
  onHit,
  onStand,
  onDouble,
  onSplit,
  onSurrender,
  canDouble,
  canSplit,
  canSurrender,
  phase,
}) {
  return (
    <div>
      <button onClick={onDeal}>Distribuir</button>

      {phase === "playerTurn" && (
        <>
          <button onClick={onHit}>Pedir</button>
          <button onClick={onStand}>Parar</button>
          <button onClick={onDouble} disabled={!canDouble}>
            Dobrar
          </button>
          <button onClick={onSplit} disabled={!canSplit}>
            Dividir
          </button>
          <button onClick={onSurrender} disabled={!canSurrender}>
            Render
          </button>
        </>
      )}
    </div>
  );
}

export default GameActions;