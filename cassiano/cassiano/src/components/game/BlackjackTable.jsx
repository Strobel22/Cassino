import DealerHand from "./DealerHand";
import PlayerHand from "./PlayerHand";
import BettingPanel from "./BettingPanel";
import GameActions from "./GameActions";
import RulesPanel from "./RulesPanel";
import HistoryPanel from "./HistoryPanel";

function BlackjackTable({
  game,
  setBet,
  minBet,
  onDeal,
  onHit,
  onStand,
  onDouble,
  onSplit,
  onSurrender,
  canDouble,
  canSplit,
  canSurrender,
}) {
  return (
    <main>
      <h2>{game.message}</h2>

      <DealerHand
        dealerCards={game.dealer}
        dealerRevealed={game.dealerRevealed}
        phase={game.phase}
      />

      <BettingPanel bet={game.bet} setBet={setBet} minBet={minBet} />

      {game.playerHands.map((hand, index) => (
        <PlayerHand
          key={index}
          hand={hand}
          index={index}
          isActive={
            game.phase === "playerTurn" &&
            game.activeHandIndex === index &&
            !hand.finished
          }
        />
      ))}

      <GameActions
        onDeal={onDeal}
        onHit={onHit}
        onStand={onStand}
        onDouble={onDouble}
        onSplit={onSplit}
        onSurrender={onSurrender}
        canDouble={canDouble}
        canSplit={canSplit}
        canSurrender={canSurrender}
        phase={game.phase}
      />

      <RulesPanel />
      <HistoryPanel history={game.history} />
    </main>
  );
}

export default BlackjackTable;