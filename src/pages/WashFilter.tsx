import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { WashingMachine, Hand, Shirt, AlertTriangle, Search } from 'lucide-react';
import { useClothingStore } from '@/store/clothingStore';
import { CATEGORY_LABELS, COLOR_DEPTH_LABELS } from '@/types';
import type { Clothing, ColorDepth } from '@/types';

type WashMethod = 'all' | 'machine' | 'hand' | 'dryclean';

const WASH_METHOD_LABELS: Record<WashMethod, string> = {
  all: '全部',
  machine: '机洗',
  hand: '手洗',
  dryclean: '干洗',
};

const COLOR_DEPTH_ORDER: ColorDepth[] = ['light', 'medium', 'dark'];
const COLOR_DEPTH_HEADER: Record<ColorDepth, string> = {
  light: 'bg-laundry-50 border-laundry-100',
  medium: 'bg-amber-50 border-amber-100',
  dark: 'bg-warmgray-50 border-warmgray-100',
};
const COLOR_DEPTH_HEADER_TEXT: Record<ColorDepth, string> = {
  light: 'text-laundry-600',
  medium: 'text-amber-700',
  dark: 'text-warmgray-300',
};

function getWashMethod(item: Clothing): 'machine' | 'hand' | 'dryclean' {
  if (item.washCare.dryCleanSolvent !== 'notAllowed') return 'dryclean';
  if (item.washCare.machineWashable) return 'machine';
  return 'hand';
}

const WASH_METHOD_ICONS: Record<string, React.ReactNode> = {
  machine: <WashingMachine size={14} />,
  hand: <Hand size={14} />,
  dryclean: <Shirt size={14} />,
};

const WASH_METHOD_GROUP_LABELS: Record<string, string> = {
  machine: '机洗',
  hand: '手洗',
  dryclean: '干洗',
};

function hasWarning(items: Clothing[]): boolean {
  const methods = new Set(items.map(getWashMethod));
  if (methods.has('dryclean') && (methods.has('machine') || methods.has('hand'))) return true;
  return false;
}

export default function WashFilter() {
  const { clothing } = useClothingStore();
  const [washFilter, setWashFilter] = useState<WashMethod>('all');
  const [colorFilter, setColorFilter] = useState<ColorDepth | 'all'>('all');
  const [fabricSearch, setFabricSearch] = useState('');

  const filteredClothing = useMemo(() => {
    return clothing.filter((item) => {
      if (washFilter !== 'all' && getWashMethod(item) !== washFilter) return false;
      if (colorFilter !== 'all' && item.colorDepth !== colorFilter) return false;
      if (fabricSearch && !item.fabricComposition.toLowerCase().includes(fabricSearch.toLowerCase())) return false;
      return true;
    });
  }, [clothing, washFilter, colorFilter, fabricSearch]);

  const groups = useMemo(() => {
    const result: { colorDepth: ColorDepth; washMethod: string; items: Clothing[] }[] = [];
    for (const cd of COLOR_DEPTH_ORDER) {
      const cdItems = filteredClothing.filter((i) => i.colorDepth === cd);
      if (cdItems.length === 0) continue;
      const byMethod = new Map<string, Clothing[]>();
      for (const item of cdItems) {
        const method = getWashMethod(item);
        if (!byMethod.has(method)) byMethod.set(method, []);
        byMethod.get(method)!.push(item);
      }
      for (const [method, items] of byMethod) {
        result.push({ colorDepth: cd, washMethod: method, items });
      }
    }
    return result;
  }, [filteredClothing]);

  return (
    <div className="min-h-screen bg-cotton p-4 md:p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-charcoal font-display">洗衣分拣</h1>
          <p className="text-warmgray-300 text-sm mt-1">根据颜色深度和洗涤方式智能分组，防止串色</p>
        </div>

        <div className="tag-card p-4 space-y-4">
          <div>
            <p className="text-sm font-medium text-charcoal mb-2">洗涤方式</p>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(WASH_METHOD_LABELS) as WashMethod[]).map((key) => (
                <button
                  key={key}
                  className={`pill-btn ${washFilter === key ? 'pill-btn-active' : 'pill-btn-outline'}`}
                  onClick={() => setWashFilter(key)}
                >
                  {WASH_METHOD_LABELS[key]}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-sm font-medium text-charcoal mb-2">颜色深度</p>
            <div className="flex flex-wrap gap-2">
              <button
                className={`pill-btn ${colorFilter === 'all' ? 'pill-btn-active' : 'pill-btn-outline'}`}
                onClick={() => setColorFilter('all')}
              >
                全部
              </button>
              {COLOR_DEPTH_ORDER.map((cd) => (
                <button
                  key={cd}
                  className={`pill-btn ${colorFilter === cd ? 'pill-btn-active' : 'pill-btn-outline'}`}
                  onClick={() => setColorFilter(cd)}
                >
                  {COLOR_DEPTH_LABELS[cd]}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-sm font-medium text-charcoal mb-2">面料搜索</p>
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-warmgray-300" />
              <input
                type="text"
                value={fabricSearch}
                onChange={(e) => setFabricSearch(e.target.value)}
                placeholder="搜索面料成分..."
                className="w-full pl-9 pr-4 py-2 rounded-full border border-laundry-100 bg-white text-sm text-charcoal focus:outline-none focus:border-laundry-300"
              />
            </div>
          </div>
        </div>

        {clothing.length === 0 && (
          <div className="text-center py-16">
            <Shirt size={48} className="mx-auto text-warmgray-200 mb-4" />
            <p className="text-warmgray-300">暂无衣物数据，请先添加衣物</p>
          </div>
        )}

        {clothing.length > 0 && filteredClothing.length === 0 && (
          <div className="text-center py-16">
            <p className="text-warmgray-300">没有符合筛选条件的衣物</p>
          </div>
        )}

        <div className="space-y-4">
          {groups.map((group) => (
            <div key={`${group.colorDepth}-${group.washMethod}`} className="tag-card overflow-hidden">
              <div className={`px-4 py-3 border-b ${COLOR_DEPTH_HEADER[group.colorDepth]}`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className={`text-sm font-semibold ${COLOR_DEPTH_HEADER_TEXT[group.colorDepth]}`}>
                      {COLOR_DEPTH_LABELS[group.colorDepth]}
                    </span>
                    <span className="text-warmgray-300">·</span>
                    <span className={`text-sm font-medium ${COLOR_DEPTH_HEADER_TEXT[group.colorDepth]} flex items-center gap-1`}>
                      {WASH_METHOD_ICONS[group.washMethod]}
                      {WASH_METHOD_GROUP_LABELS[group.washMethod]}
                    </span>
                    <span className="text-xs text-warmgray-300 ml-1">({group.items.length}件)</span>
                  </div>
                  {hasWarning(group.items) && (
                    <span className="flex items-center gap-1 text-xs bg-incident text-incident-dark px-2 py-1 rounded-full font-medium">
                      <AlertTriangle size={12} />
                      含不可混洗衣物
                    </span>
                  )}
                </div>
              </div>
              <div className="p-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {group.items.map((item) => (
                  <Link
                    key={item.id}
                    to={`/clothing/${item.id}`}
                    className="block bg-white border border-laundry-100 rounded-lg p-3 hover:border-laundry-300 hover:shadow-sm transition-all"
                  >
                    <div className="flex items-start justify-between mb-1">
                      <p className="text-sm font-medium text-charcoal truncate">{item.name}</p>
                      <span className="text-laundry-400 ml-1 flex-shrink-0">
                        {WASH_METHOD_ICONS[getWashMethod(item)]}
                      </span>
                    </div>
                    <p className="text-xs text-warmgray-300 truncate">{item.fabricComposition}</p>
                    <p className="text-xs text-warmgray-300 mt-1">{CATEGORY_LABELS[item.category]}</p>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
