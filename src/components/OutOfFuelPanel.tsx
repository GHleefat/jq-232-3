import { Fuel, RefreshCw, AlertTriangle } from "lucide-react";

interface OutOfFuelPanelProps {
  onRestart: () => void;
}

export function OutOfFuelPanel({ onRestart }: OutOfFuelPanelProps) {
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 animate-fadeIn">
      <div className="bg-white rounded-3xl p-8 max-w-md w-full mx-4 shadow-2xl transform animate-scaleIn">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-red-400 to-orange-500 rounded-full mb-4 shadow-lg">
            <Fuel className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-3xl font-bold text-gray-800 mb-1">燃油耗尽！</h2>
          <p className="text-gray-500">割草机没油了，无法继续工作 😢</p>
        </div>

        <div className="bg-orange-50 rounded-2xl p-4 mb-6 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-orange-800 mb-1">温馨提示</p>
            <p className="text-sm text-orange-700">
              记得规划好路线，及时拾取地图上的油桶 ⛽ 进行补给！每桶油可以恢复
              80% 油量。
            </p>
          </div>
        </div>

        <button
          onClick={onRestart}
          className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-bold py-4 rounded-2xl shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2"
        >
          <RefreshCw className="w-5 h-5" />
          重新开始
        </button>
      </div>
    </div>
  );
}
