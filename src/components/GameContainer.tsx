import { useGameLogic } from '../hooks/useGameLogic';
import { GameCanvas } from './GameCanvas';
import { ControlTips } from './ControlTips';
import { StatusBar } from './StatusBar';
import { CompletionPanel } from './CompletionPanel';
import { OutOfFuelPanel } from './OutOfFuelPanel';
import { Leaf } from 'lucide-react';

export function GameContainer() {
  const { gameState, score, moveMower, resetGame, formattedTime, completionPercent, fuelPercent } = useGameLogic();

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-100 via-emerald-50 to-teal-100 py-6 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 bg-white/80 backdrop-blur-sm px-6 py-3 rounded-full shadow-lg border border-green-200 mb-4">
            <Leaf className="w-6 h-6 text-green-600" />
            <h1 className="text-3xl font-black bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
              快乐割草机
            </h1>
            <Leaf className="w-6 h-6 text-green-600" />
          </div>
          <p className="text-green-700/80 font-medium">
            推着割草机走出整齐纹路，注意燃油补给，避开障碍物 🌿
          </p>
        </div>

        <div className="mb-5">
          <StatusBar time={formattedTime} completion={completionPercent} fuel={fuelPercent} />
        </div>

        <div className="flex flex-col lg:flex-row gap-6 items-start justify-center">
          <div className="flex-shrink-0">
            <GameCanvas gameState={gameState} />
          </div>

          <div className="w-full lg:w-64">
            <ControlTips onMove={moveMower} />
          </div>
        </div>

        <div className="mt-6 text-center text-sm text-green-700/60">
          💡 小提示：尽量保持直线行驶，及时拾取油桶 ⛽ 补给，避开斜坡和障碍物哦！
        </div>
      </div>

      {gameState.completed && score && (
        <CompletionPanel score={score} onRestart={resetGame} />
      )}

      {gameState.outOfFuel && !gameState.completed && (
        <OutOfFuelPanel onRestart={resetGame} />
      )}
    </div>
  );
}
