import { useMemo } from 'react';
import {
  Shirt,
  Droplets,
  AlertTriangle,
  TrendingUp,
  Download,
  Bell,
  Trash2,
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  LineChart,
  Line,
  ResponsiveContainer,
} from 'recharts';
import { useClothingStore } from '@/store/clothingStore';
import { useIncidentStore } from '@/store/incidentStore';
import { exportCareManual } from '@/utils/pdfExport';
import {
  STATUS_LABELS,
  STORAGE_STATUS_LABELS,
  TAG_LABELS,
} from '@/types';
import type { ClothingStatus, StorageStatus, CustomTag } from '@/types';

const FABRIC_KEYWORDS = [
  { key: '棉', label: '棉' },
  { key: '聚酯纤维', label: '聚酯纤维' },
  { key: '羊毛', label: '羊毛' },
  { key: '真丝', label: '真丝' },
  { key: '亚麻', label: '亚麻' },
  { key: '锦纶', label: '锦纶' },
  { key: '腈纶', label: '腈纶' },
  { key: '氨纶', label: '氨纶' },
];

const PIE_COLORS = [
  '#7EC8E3',
  '#4BB5D6',
  '#2A9CC2',
  '#1D7DA0',
  '#B0E0F4',
  '#D6EFF9',
  '#F0F9FD',
  '#5BA3C4',
];

const STATUS_COLORS: Record<string, string> = {
  normal: '#22C55E',
  needRepair: '#F59E0B',
  needLint: '#A855F7',
  pendingDryClean: '#3B82F6',
  eliminated: '#9CA3AF',
};

const STORAGE_COLORS: Record<string, string> = {
  inUse: '#22C55E',
  stored: '#6B7280',
  pendingStore: '#F59E0B',
};

const LAUNDRY_BLUE = '#7EC8E3';

export default function Dashboard() {
  const { clothing, getClothingNeedingCare, getActiveClothing, getEliminatedClothing } = useClothingStore();
  const { incidents } = useIncidentStore();

  const activeClothing = useMemo(() => getActiveClothing(), [getActiveClothing]);
  const eliminatedClothing = useMemo(() => getEliminatedClothing(), [getEliminatedClothing]);
  const careReminders = useMemo(() => getClothingNeedingCare(), [getClothingNeedingCare]);

  const totalClothing = activeClothing.length;
  const totalIncidents = incidents.length;

  const newThisMonth = useMemo(() => {
    const now = new Date();
    const month = now.getMonth();
    const year = now.getFullYear();
    return clothing.filter((c) => {
      const d = new Date(c.createdAt);
      return d.getMonth() === month && d.getFullYear() === year;
    }).length;
  }, [clothing]);

  const totalWashes = useMemo(() => {
    return activeClothing.reduce((sum, c) => sum + c.washCount, 0);
  }, [activeClothing]);

  const fabricData = useMemo(() => {
    const counts: Record<string, number> = {};
    FABRIC_KEYWORDS.forEach((f) => {
      counts[f.label] = 0;
    });
    activeClothing.forEach((c) => {
      const comp = c.fabricComposition;
      FABRIC_KEYWORDS.forEach((f) => {
        if (comp.includes(f.key)) {
          counts[f.label]++;
        }
      });
    });
    return FABRIC_KEYWORDS.map((f) => ({
      name: f.label,
      value: counts[f.label],
    })).filter((d) => d.value > 0);
  }, [activeClothing]);

  const washData = useMemo(() => {
    let machine = 0;
    let hand = 0;
    let dryClean = 0;
    activeClothing.forEach((c) => {
      if (c.washCare.machineWashable) {
        machine++;
      } else if (c.washCare.dryCleanSolvent !== 'notAllowed') {
        dryClean++;
      } else {
        hand++;
      }
    });
    return [
      { name: '机洗', count: machine },
      { name: '手洗', count: hand },
      { name: '干洗', count: dryClean },
    ];
  }, [activeClothing]);

  const statusData = useMemo(() => {
    const statuses: ClothingStatus[] = ['normal', 'needRepair', 'needLint', 'pendingDryClean'];
    return statuses
      .map((s) => ({
        name: STATUS_LABELS[s],
        value: activeClothing.filter((c) => c.status === s).length,
      }))
      .filter((d) => d.value > 0);
  }, [activeClothing]);

  const storageData = useMemo(() => {
    const statuses: StorageStatus[] = ['inUse', 'stored', 'pendingStore'];
    return statuses
      .map((s) => ({
        name: STORAGE_STATUS_LABELS[s],
        value: activeClothing.filter((c) => c.storageStatus === s).length,
      }))
      .filter((d) => d.value > 0);
  }, [activeClothing]);

  const tagData = useMemo(() => {
    const tagCounts: Record<string, number> = {};
    activeClothing.forEach((c) => {
      c.tags.forEach((tag) => {
        tagCounts[tag] = (tagCounts[tag] || 0) + 1;
      });
    });
    return Object.entries(tagCounts)
      .map(([tag, count]) => ({
        name: TAG_LABELS[tag as CustomTag] || tag,
        value: count,
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);
  }, [activeClothing]);

  const trendData = useMemo(() => {
    const months: { label: string; year: number; month: number }[] = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({
        label: `${d.getMonth() + 1}月`,
        year: d.getFullYear(),
        month: d.getMonth(),
      });
    }
    return months.map((m) => {
      const clothingCount = clothing.filter((c) => {
        const d = new Date(c.createdAt);
        return d.getMonth() === m.month && d.getFullYear() === m.year;
      }).length;
      const incidentCount = incidents.filter((inc) => {
        const d = new Date(inc.date);
        return d.getMonth() === m.month && d.getFullYear() === m.year;
      }).length;
      const washCount = clothing.reduce((sum, c) => {
        return sum + c.washRecords.filter((r) => {
          const d = new Date(r.date);
          return d.getMonth() === m.month && d.getFullYear() === m.year;
        }).length;
      }, 0);
      return {
        name: m.label,
        新增衣物: clothingCount,
        事故数: incidentCount,
        洗涤次数: washCount,
      };
    });
  }, [clothing, incidents]);

  const stats = [
    { icon: Shirt, label: '衣物总数', value: totalClothing, color: 'text-laundry-400', bg: 'bg-laundry-50' },
    { icon: Droplets, label: '累计洗涤', value: totalWashes, color: 'text-blue-500', bg: 'bg-blue-50' },
    { icon: AlertTriangle, label: '护理事故总数', value: totalIncidents, color: 'text-incident-dark', bg: 'bg-incident' },
    { icon: TrendingUp, label: '本月新增', value: newThisMonth, color: 'text-laundry-400', bg: 'bg-laundry-50' },
    { icon: Bell, label: '护理提醒', value: careReminders.length, color: 'text-amber-500', bg: 'bg-amber-50' },
    { icon: Trash2, label: '已淘汰', value: eliminatedClothing.length, color: 'text-gray-500', bg: 'bg-gray-100' },
  ];

  return (
    <div className="min-h-screen bg-cotton pb-24">
      <div className="px-4 pt-6 pb-4">
        <h1 className="text-2xl font-bold text-charcoal font-display mb-6">数据看板</h1>

        <button
          onClick={() => exportCareManual(clothing, incidents)}
          className="pill-btn pill-btn-primary mb-4"
        >
          <Download size={16} />
          导出护理手册PDF
        </button>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
          {stats.map((s) => (
            <div key={s.label} className="tag-card p-4">
              <div className={`inline-flex p-2 rounded-lg ${s.bg} mb-2`}>
                <s.icon size={18} className={s.color} />
              </div>
              <p className="text-xs text-warmgray-300 mb-0.5">{s.label}</p>
              <p className="text-xl font-bold text-charcoal">{s.value}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {fabricData.length > 0 && (
            <div className="tag-card p-5">
              <h2 className="text-base font-semibold text-charcoal mb-4">面料成分分布</h2>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={fabricData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={85}
                    paddingAngle={2}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    labelLine={false}
                  >
                    {fabricData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}

          {tagData.length > 0 && (
            <div className="tag-card p-5">
              <h2 className="text-base font-semibold text-charcoal mb-4">标签分布</h2>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={tagData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={85}
                    paddingAngle={2}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    labelLine={false}
                  >
                    {tagData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[(index + 2) % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {clothing.length > 0 && (
          <div className="tag-card p-5 mb-6">
            <h2 className="text-base font-semibold text-charcoal mb-4">洗涤方式分布</h2>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={washData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8E4DF" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} stroke="#B8B0A6" />
                <YAxis tick={{ fontSize: 12 }} stroke="#B8B0A6" allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" name="数量" fill={LAUNDRY_BLUE} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {statusData.length > 0 && (
            <div className="tag-card p-5">
              <h2 className="text-base font-semibold text-charcoal mb-4">衣物状态分布</h2>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={2}
                    dataKey="value"
                    label={({ name, value }) => `${name} ${value}`}
                    labelLine={false}
                  >
                    {statusData.map((entry, index) => {
                      const statusKey = Object.keys(STATUS_LABELS).find(
                        (k) => STATUS_LABELS[k as ClothingStatus] === entry.name
                      );
                      return (
                        <Cell
                          key={`cell-${index}`}
                          fill={STATUS_COLORS[statusKey || 'normal']}
                        />
                      );
                    })}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}

          {storageData.length > 0 && (
            <div className="tag-card p-5">
              <h2 className="text-base font-semibold text-charcoal mb-4">收纳状态分布</h2>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={storageData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={2}
                    dataKey="value"
                    label={({ name, value }) => `${name} ${value}`}
                    labelLine={false}
                  >
                    {storageData.map((entry, index) => {
                      const statusKey = Object.keys(STORAGE_STATUS_LABELS).find(
                        (k) => STORAGE_STATUS_LABELS[k as StorageStatus] === entry.name
                      );
                      return (
                        <Cell
                          key={`cell-${index}`}
                          fill={STORAGE_COLORS[statusKey || 'inUse']}
                        />
                      );
                    })}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="tag-card p-5 mb-6">
          <h2 className="text-base font-semibold text-charcoal mb-4">近6月趋势</h2>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E8E4DF" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} stroke="#B8B0A6" />
              <YAxis tick={{ fontSize: 12 }} stroke="#B8B0A6" allowDecimals={false} />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="新增衣物"
                stroke={LAUNDRY_BLUE}
                strokeWidth={2}
                dot={{ r: 4, fill: LAUNDRY_BLUE }}
              />
              <Line
                type="monotone"
                dataKey="事故数"
                stroke="#DC2626"
                strokeWidth={2}
                dot={{ r: 4, fill: '#DC2626' }}
              />
              <Line
                type="monotone"
                dataKey="洗涤次数"
                stroke="#22C55E"
                strokeWidth={2}
                dot={{ r: 4, fill: '#22C55E' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {careReminders.length > 0 && (
          <div className="tag-card p-5">
            <h2 className="text-base font-semibold text-charcoal mb-4 flex items-center gap-2">
              <Bell className="w-5 h-5 text-amber-500" />
              护理提醒
            </h2>
            <div className="space-y-2">
              {careReminders.slice(0, 5).map((item) => (
                <div key={item.id} className="flex items-center gap-3 p-3 bg-amber-50 rounded-xl">
                  <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Shirt className="w-5 h-5 text-amber-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-charcoal truncate">{item.name}</p>
                    <p className="text-xs text-amber-600">需要护理提醒</p>
                  </div>
                </div>
              ))}
              {careReminders.length > 5 && (
                <p className="text-center text-xs text-warmgray-300 mt-2">
                  还有 {careReminders.length - 5} 件衣物需要护理
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
