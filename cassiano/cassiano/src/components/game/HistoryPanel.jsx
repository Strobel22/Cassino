function HistoryPanel({ history }) {
  return (
    <div>
      <h2>Histórico</h2>

      {history.length === 0 ? (
        <p>Nenhuma rodada finalizada ainda.</p>
      ) : (
        history.map((item) => (
          <div key={item.id}>
            <p>{item.summary}</p>
            <small>
              Dealer: {item.dealerTotal} | Jogador: {item.playerTotals.join(", ")}
            </small>
          </div>
        ))
      )}
    </div>
  );
}

export default HistoryPanel;