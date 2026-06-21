import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  AlertTriangle,
  Check,
  X,
  Shirt,
  Droplets,
  Wind,
  Thermometer,
  Sun,
  RefreshCw,
  Trash2,
  Undo2,
  CheckCircle2,
} from 'lucide-react';
import { useClothingStore } from '@/store/clothingStore';
import {
  COLOR_DEPTH_LABELS,
  CATEGORY_LABELS,
  TAG_LABELS,
  TAG_COLORS,
  BLEACH_TYPE_LABELS,
  DRYING_METHOD_LABELS,
  STATUS_LABELS,
} from '@/types';
import type { WashBatch, WashConflict, Clothing } from '@/types';

function ConflictAlert({ conflict }: { conflict: WashConflict }) {
  const bgColor = conflict.severity === 'danger' ? 'bg-red-50 border-red-200' : 'bg-amber-50 border-amber-200';
  const textColor = conflict.severity === 'danger' ? 'text-red-700' : 'text-amber-700';
  const iconColor = conflict.severity === 'danger' ? 'text-red-500' : 'text-amber-500';

  return (
    <div className={`p-3 rounded-xl border ${bgColor} flex items-start gap-2`}>
      <AlertTriangle className={`w-5 h-5 ${iconColor} flex-shrink-0 mt-0.5`} />
      <div>
        <p className={`text-sm font-medium ${textColor}`}>
          {conflict.severity === 'danger' ? '风险警告' : '注意事项'}
        </p>
        <p className={`text-sm ${textColor} opacity-90`}>{conflict.message}</p>
        <p className={`text-xs ${textColor} opacity-70 mt-1`}>
          涉及 {conflict.items.length} 件衣物
        </p>
      </div>
    </div>
  );
}

interface BatchCardProps {
  batch: WashBatch;
  onTempRemove: (id: string) => void;
}

function BatchCard({ batch, onTempRemove }: BatchCardProps) {
  const [expanded, setExpanded] = useState(true);

  const batchColors: Record<string, string> = {
    lightMachine: 'bg-laundry-50 border-laundry-200',
    darkMachine: 'bg-warmgray-50 border-warmgray-200',
    handWash: 'bg-purple-50 border-purple-200',
    dryClean: 'bg-amber-50 border-amber-200',
    delicate: 'bg-pink-50 border-pink-200',
  };

  const batchTitleColors: Record<string, string> = {
    lightMachine: 'text-laundry-600',
    darkMachine: 'text-warmgray-600',
    handWash: 'text-purple-600',
    dryClean: 'text-amber-600',
    delicate: 'text-pink-600',
  };

  return (
    <div className={`tag-card overflow-hidden ${batchColors[batch.type] || 'bg-white'}`}>
      <div
        className="p-4 cursor-pointer flex items-center justify-between"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl ${batchColors[batch.type] || 'bg-gray-100'} flex items-center justify-center`}>
            {batch.washMethod === 'machine' && <Droplets className={`w-5 h-5 ${batchTitleColors[batch.type]}`} />}
            {batch.washMethod === 'hand' && <RefreshCw className={`w-5 h-5 ${batchTitleColors[batch.type]}`} />}
            {batch.washMethod === 'dryClean' && <Sun className={`w-5 h-5 ${batchTitleColors[batch.type]}`} />}
          </div>
          <div>
            <h3 className={`font-semibold ${batchTitleColors[batch.type]}`}>{batch.name}</h3>
            <p className="text-xs text-warmgray-300">{batch.items.length} 件衣物</p>
          </div>
        </div>
        <span className="text-warmgray-300">{expanded ? '▾' : '▸'}</span>
      </div>

      {expanded && (
        <div className="px-4 pb-4 space-y-4">
          <div className="bg-white rounded-xl p-3 space-y-3">
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="flex items-center gap-1">
                <Thermometer className="w-3.5 h-3.5 text-laundry-400" />
                <span className="text-warmgray-300">温度：</span>
                <span className="text-charcoal font-medium">{batch.maxTemp}°C</span>
              </div>
              <div className="flex items-center gap-1">
                <Droplets className="w-3.5 h-3.5 text-laundry-400" />
                <span className="text-warmgray-300">漂白：</span>
                <span className="text-charcoal font-medium">{BLEACH_TYPE_LABELS[batch.bleachType]}</span>
              </div>
              <div className="flex items-center gap-1">
                <Wind className="w-3.5 h-3.5 text-laundry-400" />
                <span className="text-warmgray-300">干燥：</span>
                <span className="text-charcoal font-medium">{DRYING_METHOD_LABELS[batch.dryingMethod]}</span>
              </div>
              <div className="flex items-center gap-1">
                <Sun className="w-3.5 h-3.5 text-laundry-400" />
                <span className="text-warmgray-300">熨烫：</span>
                <span className="text-charcoal font-medium">{batch.maxIronTemp}°C</span>
              </div>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-medium text-charcoal mb-2">洗涤步骤</h4>
            <ol className="space-y-1.5">
              {batch.steps.map((step, i) => (
                <li key={i} className="flex items-start gap-2 text-sm">
                  <span className="w-5 h-5 rounded-full bg-laundry-100 text-laundry-500 text-xs flex items-center justify-center flex-shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  <span className="text-charcoal">{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <div>
            <h4 className="text-sm font-medium text-charcoal mb-2">衣物列表</h4>
            <div className="space-y-2">
              {batch.items.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-lg p-2 flex items-center gap-3 group"
                >
                  <div className="w-10 h-10 bg-warmgray-50 rounded-lg flex items-center justify-center flex-shrink-0">
                    {item.clothingPhoto ? (
                      <img src={item.clothingPhoto} alt="" className="w-full h-full object-cover rounded-lg" />
                    ) : (
                      <Shirt className="w-5 h-5 text-warmgray-200" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-charcoal truncate">{item.name}</p>
                    <p className="text-xs text-warmgray-300">
                      {CATEGORY_LABELS[item.category]} · {COLOR_DEPTH_LABELS[item.colorDepth]}
                    </p>
                  </div>
                  <button
                    onClick={() => onTempRemove(item.id)}
                    className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-warmgray-100 rounded-lg transition"
                    title="暂时移除"
                  >
                    <X className="w-4 h-4 text-warmgray-300" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function LaundryBasket() {
  const {
    basketItemIds,
    removedBasketItemIds,
    clothing,
    removeFromBasket,
    tempRemoveFromBasket,
    restoreToBasket,
    clearBasket,
    completeWash,
    getWashBatches,
    getBasketConflicts,
  } = useClothingStore();

  const [showRemoved, setShowRemoved] = useState(false);
  const [showCompleteConfirm, setShowCompleteConfirm] = useState(false);

  const basketItems = useMemo(
    () => clothing.filter((c) => basketItemIds.includes(c.id)),
    [clothing, basketItemIds]
  );

  const removedItems = useMemo(
    () => clothing.filter((c) => removedBasketItemIds.includes(c.id)),
    [clothing, removedBasketItemIds]
  );

  const batches = useMemo(() => getWashBatches(), [getWashBatches]);
  const conflicts = useMemo(() => getBasketConflicts(), [getBasketConflicts]);

  const handleCompleteWash = () => {
    completeWash();
    setShowCompleteConfirm(false);
  };

  if (basketItems.length === 0 && removedItems.length === 0) {
    return (
      <div className="min-h-screen bg-cotton fabric-texture flex items-center justify-center">
        <div className="text-center px-4">
          <div className="w-20 h-20 bg-laundry-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <Shirt className="w-10 h-10 text-laundry-200" />
          </div>
          <h2 className="text-xl font-semibold text-charcoal font-display mb-2">洗衣篮是空的</h2>
          <p className="text-warmgray-300 text-sm mb-6">去衣橱挑选要洗的衣物吧</p>
          <Link to="/" className="pill-btn pill-btn-primary">
            返回衣橱
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cotton fabric-texture pb-24">
      <div className="max-w-3xl mx-auto px-4 py-6">
        <header className="flex items-center gap-3 mb-6">
          <Link to="/" className="w-9 h-9 flex items-center justify-center rounded-full bg-white border border-warmgray-100 hover:bg-warmgray-50 transition">
            <ArrowLeft className="w-4 h-4 text-charcoal" />
          </Link>
          <div className="flex-1">
            <h1 className="font-display text-2xl font-bold text-charcoal">今日洗衣篮</h1>
            <p className="text-warmgray-300 text-sm">
              {basketItems.length} 件待洗
              {removedItems.length > 0 && ` · ${removedItems.length} 件已暂移`}
            </p>
          </div>
          <button
            onClick={clearBasket}
            className="pill-btn pill-btn-outline text-xs"
          >
            <Trash2 className="w-3.5 h-3.5" />
            清空
          </button>
        </header>

        {conflicts.length > 0 && (
          <div className="tag-card p-4 pt-6 mb-4">
            <h2 className="font-display text-lg font-semibold text-charcoal mb-3 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              混洗风险提示
            </h2>
            <div className="space-y-3">
              {conflicts.map((conflict, i) => (
                <ConflictAlert key={i} conflict={conflict} />
              ))}
            </div>
          </div>
        )}

        {removedItems.length > 0 && (
          <div className="mb-4">
            <button
              onClick={() => setShowRemoved(!showRemoved)}
              className="text-sm text-warmgray-300 hover:text-warmgray-400 flex items-center gap-1"
            >
              <Undo2 className="w-4 h-4" />
              已暂时移除 {removedItems.length} 件衣物 {showRemoved ? '▲' : '▼'}
            </button>
            {showRemoved && (
              <div className="mt-3 space-y-2">
                {removedItems.map((item) => (
                  <div
                    key={item.id}
                    className="tag-card p-3 flex items-center gap-3 opacity-60"
                  >
                    <div className="w-10 h-10 bg-warmgray-50 rounded-lg flex items-center justify-center flex-shrink-0">
                      {item.clothingPhoto ? (
                        <img src={item.clothingPhoto} alt="" className="w-full h-full object-cover rounded-lg" />
                      ) : (
                        <Shirt className="w-5 h-5 text-warmgray-200" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-charcoal truncate">{item.name}</p>
                    </div>
                    <button
                      onClick={() => restoreToBasket(item.id)}
                      className="pill-btn pill-btn-outline text-xs !py-1 !px-3"
                    >
                      恢复
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {batches.length > 0 && (
          <div className="space-y-4 mb-6">
            <h2 className="font-display text-lg font-semibold text-charcoal">
              推荐洗涤批次
            </h2>
            {batches.map((batch) => (
              <BatchCard
                key={batch.id}
                batch={batch}
                onTempRemove={tempRemoveFromBasket}
              />
            ))}
          </div>
        )}

        {basketItems.length > 0 && (
          <div className="tag-card p-4 pt-6">
            <h2 className="font-display text-lg font-semibold text-charcoal mb-4">
              全部待洗衣物
            </h2>
            <div className="space-y-2">
              {basketItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 p-2 rounded-xl hover:bg-warmgray-50 transition"
                >
                  <div className="w-12 h-12 bg-warmgray-50 rounded-xl flex items-center justify-center flex-shrink-0">
                    {item.clothingPhoto ? (
                      <img src={item.clothingPhoto} alt="" className="w-full h-full object-cover rounded-xl" />
                    ) : (
                      <Shirt className="w-6 h-6 text-warmgray-200" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-charcoal truncate">{item.name}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs text-warmgray-300">
                        {CATEGORY_LABELS[item.category]}
                      </span>
                      <span className="text-warmgray-200">·</span>
                      <span className="text-xs text-warmgray-300">
                        {COLOR_DEPTH_LABELS[item.colorDepth]}
                      </span>
                    </div>
                    {item.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1">
                        {item.tags.slice(0, 2).map((tag) => (
                          <span key={tag} className={`text-xs px-1.5 py-0.5 rounded ${TAG_COLORS[tag]}`}>
                            {TAG_LABELS[tag]}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => removeFromBasket(item.id)}
                    className="p-2 hover:bg-warmgray-100 rounded-lg transition"
                  >
                    <X className="w-4 h-4 text-warmgray-300" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {basketItems.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-warmgray-100 p-4 z-50">
          <div className="max-w-3xl mx-auto flex items-center justify-between">
            <div>
              <p className="text-sm text-warmgray-300">共 {basketItems.length} 件衣物</p>
              <p className="text-lg font-semibold text-charcoal">
                分 {batches.length} 批次洗涤
              </p>
            </div>
            <button
              onClick={() => setShowCompleteConfirm(true)}
              className="pill-btn pill-btn-primary !py-3 !px-6"
            >
              <CheckCircle2 className="w-5 h-5" />
              完成洗涤
            </button>
          </div>
        </div>
      )}

      {showCompleteConfirm && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 p-4">
          <div className="tag-card p-6 w-full max-w-sm">
            <h3 className="font-display text-lg font-semibold text-charcoal mb-2">
              确认完成洗涤？
            </h3>
            <p className="text-sm text-warmgray-300 mb-4">
              将为 {basketItems.length} 件衣物记录洗涤历史，并清空洗衣篮
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowCompleteConfirm(false)}
                className="flex-1 pill-btn pill-btn-outline justify-center"
              >
                取消
              </button>
              <button
                onClick={handleCompleteWash}
                className="flex-1 pill-btn pill-btn-primary justify-center"
              >
                确认完成
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
