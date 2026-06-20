import { useState, useMemo } from 'react';
import { Search, Droplets, Flame, Wind, Shirt, Thermometer } from 'lucide-react';

type SymbolCategory = 'washing' | 'bleaching' | 'drying' | 'ironing' | 'drycleaning';

interface CareSymbol {
  id: string;
  category: SymbolCategory;
  name: string;
  description: string;
  svg: React.ReactNode;
}

const CATEGORY_TABS: { key: SymbolCategory; label: string; icon: React.ReactNode }[] = [
  { key: 'washing', label: '水洗', icon: <Droplets size={16} /> },
  { key: 'bleaching', label: '漂白', icon: <Flame size={16} /> },
  { key: 'drying', label: '干燥', icon: <Wind size={16} /> },
  { key: 'ironing', label: '熨烫', icon: <Thermometer size={16} /> },
  { key: 'drycleaning', label: '干洗', icon: <Shirt size={16} /> },
];

function WashingSymbol({ temp, crossed }: { temp?: number; crossed?: boolean }) {
  return (
    <svg viewBox="0 0 60 60" className="w-14 h-14 mx-auto">
      <rect x="8" y="8" width="44" height="44" rx="2" fill="none" stroke="#2A9CC2" strokeWidth="2.5" />
      {temp !== undefined && (
        <text x="30" y="36" textAnchor="middle" fontSize="16" fontWeight="600" fill="#2A9CC2">{temp}°</text>
      )}
      {crossed && (
        <>
          <line x1="8" y1="8" x2="52" y2="52" stroke="#DC2626" strokeWidth="3" />
          <line x1="52" y1="8" x2="8" y2="52" stroke="#DC2626" strokeWidth="3" />
        </>
      )}
    </svg>
  );
}

function HandWashSymbol() {
  return (
    <svg viewBox="0 0 60 60" className="w-14 h-14 mx-auto">
      <rect x="8" y="8" width="44" height="44" rx="2" fill="none" stroke="#2A9CC2" strokeWidth="2.5" />
      <path d="M24 42 L24 28 Q24 22 30 22 Q36 22 36 28 L36 30" fill="none" stroke="#2A9CC2" strokeWidth="2" strokeLinecap="round" />
      <path d="M36 30 L36 24 Q36 20 30 20 Q24 20 24 24" fill="none" stroke="#2A9CC2" strokeWidth="2" strokeLinecap="round" />
      <text x="30" y="48" textAnchor="middle" fontSize="8" fill="#2A9CC2" fontWeight="500">手洗</text>
    </svg>
  );
}

function BleachSymbol({ type }: { type: 'allowed' | 'nonChlorine' | 'notAllowed' }) {
  return (
    <svg viewBox="0 0 60 60" className="w-14 h-14 mx-auto">
      <polygon points="30,8 52,52 8,52" fill="none" stroke="#2A9CC2" strokeWidth="2.5" />
      {type === 'nonChlorine' && (
        <line x1="8" y1="52" x2="52" y2="8" stroke="#2A9CC2" strokeWidth="2" />
      )}
      {type === 'notAllowed' && (
        <>
          <line x1="8" y1="8" x2="52" y2="52" stroke="#DC2626" strokeWidth="3" />
          <line x1="52" y1="8" x2="8" y2="52" stroke="#DC2626" strokeWidth="3" />
        </>
      )}
    </svg>
  );
}

function DryingSymbol({ type }: { type: 'tumble' | 'line' | 'flat' | 'drip' | 'noTumble' }) {
  if (type === 'tumble' || type === 'noTumble') {
    return (
      <svg viewBox="0 0 60 60" className="w-14 h-14 mx-auto">
        <rect x="8" y="8" width="44" height="44" rx="22" fill="none" stroke="#2A9CC2" strokeWidth="2.5" />
        <circle cx="30" cy="30" r="14" fill="none" stroke="#2A9CC2" strokeWidth="1.5" strokeDasharray="4 3" />
        {type === 'noTumble' && (
          <>
            <line x1="8" y1="8" x2="52" y2="52" stroke="#DC2626" strokeWidth="3" />
            <line x1="52" y1="8" x2="8" y2="52" stroke="#DC2626" strokeWidth="3" />
          </>
        )}
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 60 60" className="w-14 h-14 mx-auto">
      <rect x="8" y="12" width="44" height="36" fill="none" stroke="#2A9CC2" strokeWidth="2.5" />
      {type === 'line' && (
        <line x1="8" y1="30" x2="52" y2="30" stroke="#2A9CC2" strokeWidth="2" />
      )}
      {type === 'flat' && (
        <>
          <line x1="8" y1="30" x2="52" y2="30" stroke="#2A9CC2" strokeWidth="2" />
          <line x1="20" y1="34" x2="40" y2="34" stroke="#2A9CC2" strokeWidth="1.5" />
          <line x1="22" y1="38" x2="38" y2="38" stroke="#2A9CC2" strokeWidth="1" />
        </>
      )}
      {type === 'drip' && (
        <>
          <line x1="8" y1="24" x2="52" y2="24" stroke="#2A9CC2" strokeWidth="2" />
          <path d="M28 28 Q30 36 28 38 Q26 36 28 28Z" fill="#2A9CC2" />
          <path d="M34 28 Q36 34 34 36 Q32 34 34 28Z" fill="#2A9CC2" />
        </>
      )}
    </svg>
  );
}

function IroningSymbol({ type }: { type: 'low' | 'medium' | 'high' | 'notAllowed' }) {
  return (
    <svg viewBox="0 0 60 60" className="w-14 h-14 mx-auto">
      <path d="M12 40 L48 40 L42 20 L18 20 Z" fill="none" stroke="#2A9CC2" strokeWidth="2.5" />
      <line x1="18" y1="20" x2="42" y2="20" stroke="#2A9CC2" strokeWidth="2" />
      {type === 'low' && <circle cx="30" cy="30" r="3" fill="#2A9CC2" />}
      {type === 'medium' && (
        <>
          <circle cx="24" cy="30" r="2.5" fill="#2A9CC2" />
          <circle cx="36" cy="30" r="2.5" fill="#2A9CC2" />
        </>
      )}
      {type === 'high' && (
        <>
          <circle cx="20" cy="30" r="2.5" fill="#2A9CC2" />
          <circle cx="30" cy="30" r="2.5" fill="#2A9CC2" />
          <circle cx="40" cy="30" r="2.5" fill="#2A9CC2" />
        </>
      )}
      {type === 'notAllowed' && (
        <>
          <line x1="12" y1="12" x2="48" y2="48" stroke="#DC2626" strokeWidth="3" />
          <line x1="48" y1="12" x2="12" y2="48" stroke="#DC2626" strokeWidth="3" />
        </>
      )}
    </svg>
  );
}

function DryCleaningSymbol({ type }: { type: 'any' | 'petroleumOnly' | 'notAllowed' }) {
  return (
    <svg viewBox="0 0 60 60" className="w-14 h-14 mx-auto">
      <circle cx="30" cy="30" r="22" fill="none" stroke="#2A9CC2" strokeWidth="2.5" />
      {type === 'any' && (
        <text x="30" y="34" textAnchor="middle" fontSize="14" fill="#2A9CC2" fontWeight="600">P</text>
      )}
      {type === 'petroleumOnly' && (
        <text x="30" y="34" textAnchor="middle" fontSize="14" fill="#2A9CC2" fontWeight="600">F</text>
      )}
      {type === 'notAllowed' && (
        <>
          <line x1="14" y1="14" x2="46" y2="46" stroke="#DC2626" strokeWidth="3" />
          <line x1="46" y1="14" x2="14" y2="46" stroke="#DC2626" strokeWidth="3" />
        </>
      )}
    </svg>
  );
}

const SYMBOLS: CareSymbol[] = [
  { id: 'w-hand', category: 'washing', name: '手洗', description: '最高水温40°C，轻柔手洗', svg: <HandWashSymbol /> },
  { id: 'w-30', category: 'washing', name: '机洗30°C', description: '最高洗涤温度30°C，常规程序', svg: <WashingSymbol temp={30} /> },
  { id: 'w-40', category: 'washing', name: '机洗40°C', description: '最高洗涤温度40°C，常规程序', svg: <WashingSymbol temp={40} /> },
  { id: 'w-50', category: 'washing', name: '机洗50°C', description: '最高洗涤温度50°C，常规程序', svg: <WashingSymbol temp={50} /> },
  { id: 'w-60', category: 'washing', name: '机洗60°C', description: '最高洗涤温度60°C，常规程序', svg: <WashingSymbol temp={60} /> },
  { id: 'w-70', category: 'washing', name: '机洗70°C', description: '最高洗涤温度70°C，常规程序', svg: <WashingSymbol temp={70} /> },
  { id: 'w-95', category: 'washing', name: '机洗95°C', description: '最高洗涤温度95°C，常规程序', svg: <WashingSymbol temp={95} /> },
  { id: 'w-no', category: 'washing', name: '不可水洗', description: '不可水洗，需使用其他清洁方式', svg: <WashingSymbol crossed /> },

  { id: 'b-yes', category: 'bleaching', name: '可漂白', description: '可使用含氯漂白剂漂白', svg: <BleachSymbol type="allowed" /> },
  { id: 'b-noncl', category: 'bleaching', name: '仅非氯漂白', description: '仅可使用非氯漂白剂漂白', svg: <BleachSymbol type="nonChlorine" /> },
  { id: 'b-no', category: 'bleaching', name: '不可漂白', description: '禁止使用任何漂白剂', svg: <BleachSymbol type="notAllowed" /> },

  { id: 'd-tumble', category: 'drying', name: '滚筒烘干', description: '可使用滚筒烘干机烘干', svg: <DryingSymbol type="tumble" /> },
  { id: 'd-line', category: 'drying', name: '悬挂晾干', description: '悬挂在晾衣绳上晾干', svg: <DryingSymbol type="line" /> },
  { id: 'd-flat', category: 'drying', name: '平铺晾干', description: '平铺在平面上晾干', svg: <DryingSymbol type="flat" /> },
  { id: 'd-drip', category: 'drying', name: '滴水晾干', description: '悬挂滴水平铺晾干', svg: <DryingSymbol type="drip" /> },
  { id: 'd-no', category: 'drying', name: '不可滚筒烘干', description: '禁止使用滚筒烘干机', svg: <DryingSymbol type="noTumble" /> },

  { id: 'i-low', category: 'ironing', name: '低温熨烫(110°C)', description: '最高熨烫温度110°C', svg: <IroningSymbol type="low" /> },
  { id: 'i-med', category: 'ironing', name: '中温熨烫(150°C)', description: '最高熨烫温度150°C', svg: <IroningSymbol type="medium" /> },
  { id: 'i-high', category: 'ironing', name: '高温熨烫(200°C)', description: '最高熨烫温度200°C', svg: <IroningSymbol type="high" /> },
  { id: 'i-no', category: 'ironing', name: '不可熨烫', description: '禁止熨烫', svg: <IroningSymbol type="notAllowed" /> },

  { id: 'dc-yes', category: 'drycleaning', name: '可干洗', description: '可使用常规干洗溶剂干洗', svg: <DryCleaningSymbol type="any" /> },
  { id: 'dc-pet', category: 'drycleaning', name: '仅石油溶剂干洗', description: '仅可使用石油类溶剂干洗', svg: <DryCleaningSymbol type="petroleumOnly" /> },
  { id: 'dc-no', category: 'drycleaning', name: '不可干洗', description: '禁止干洗', svg: <DryCleaningSymbol type="notAllowed" /> },
];

export default function SymbolsGuide() {
  const [activeTab, setActiveTab] = useState<SymbolCategory>('washing');
  const [search, setSearch] = useState('');

  const filteredSymbols = useMemo(() => {
    return SYMBOLS.filter((s) => {
      if (s.category !== activeTab) return false;
      if (search) {
        const q = search.toLowerCase();
        return s.name.toLowerCase().includes(q) || s.description.toLowerCase().includes(q);
      }
      return true;
    });
  }, [activeTab, search]);

  return (
    <div className="min-h-screen bg-cotton p-4 md:p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-charcoal font-display">洗护符号指南</h1>
          <p className="text-warmgray-300 text-sm mt-1">ISO 3758 国际洗护标识参考</p>
        </div>

        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-warmgray-300" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="搜索符号名称或描述..."
            className="w-full pl-9 pr-4 py-2.5 rounded-full border border-laundry-100 bg-white text-sm text-charcoal focus:outline-none focus:border-laundry-300"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {CATEGORY_TABS.map((tab) => (
            <button
              key={tab.key}
              className={`pill-btn ${activeTab === tab.key ? 'pill-btn-active' : 'pill-btn-outline'}`}
              onClick={() => setActiveTab(tab.key)}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {filteredSymbols.map((symbol) => (
            <div key={symbol.id} className="care-grid-item">
              <div className="mb-3">{symbol.svg}</div>
              <p className="text-sm font-semibold text-charcoal">{symbol.name}</p>
              <p className="text-xs text-warmgray-300 mt-1">{symbol.description}</p>
            </div>
          ))}
        </div>

        {filteredSymbols.length === 0 && (
          <div className="text-center py-16">
            <Droplets size={48} className="mx-auto text-warmgray-200 mb-4" />
            <p className="text-warmgray-300">未找到匹配的符号</p>
          </div>
        )}
      </div>
    </div>
  );
}
