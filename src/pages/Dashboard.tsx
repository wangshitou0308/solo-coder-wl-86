import { useMemo } from 'react';
import { Shirt, Droplets, AlertTriangle, TrendingUp, Download } from 'lucide-react';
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

const FABRIC_KEYWORDS: { key: string; label: string }[] = [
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

const LAUNDRY_BLUE = '#7EC8E3';

export default function Dashboard() {
  const { clothing } = useClothingStore();
  const { incidents } = useIncidentStore();

  const totalClothing = clothing.length;

  const machineWashPct = useMemo(() => {
    if (totalClothing === 0) return 0;
    const count = clothing.filter((c) => c.washCare.machineWashable).length;
    return Math.round((count / totalClothing) * 100);
  }, [clothing, totalClothing]);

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

  const fabricData = useMemo(() => {
    const counts: Record<string, number> = {};
    FABRIC_KEYWORDS.forEach((f) => {
      counts[f.label] = 0;
    });
    clothing.forEach((c) => {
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
  }, [clothing]);

  const washData = useMemo(() => {
    let machine = 0;
    let hand = 0;
    let dryClean = 0;
    clothing.forEach((c) => {
      if (c.washCare.dryCleanSolvent === 'notAllowed' && c.washCare.machineWashable) {
        machine++;
      } else if (c.washCare.machineWashable) {
        machine++;
      }
      if (!c.washCare.machineWashable && c.washCare.dryCleanSolvent === 'notAllowed') {
        hand++;
      }
      if (c.washCare.dryCleanSolvent !== 'notAllowed' && !c.washCare.machineWashable) {
        dryClean++;
      }
    });
    return [
      { name: '机洗', count: machine },
      { name: '手洗', count: hand },
      { name: '干洗', count: dryClean },
    ];
  }, [clothing]);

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
      return {
        name: m.label,
        新增衣物: clothingCount,
        事故数: incidentCount,
      };
    });
  }, [clothing, incidents]);

  const stats = [
    {
      icon: Shirt,
      label: '衣物总数',
      value: totalClothing,
      color: 'text-laundry-400',
      bg: 'bg-laundry-50',
    },
    {
      icon: Droplets,
      label: '可机洗占比',
      value: `${machineWashPct}%`,
      color: 'text-laundry-500',
      bg: 'bg-laundry-50',
    },
    {
      icon: AlertTriangle,
      label: '护理事故总数',
      value: totalIncidents,
      color: 'text-incident-dark',
      bg: 'bg-incident',
    },
    {
      icon: TrendingUp,
      label: '本月新增',
      value: newThisMonth,
      color: 'text-laundry-400',
      bg: 'bg-laundry-50',
    },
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

        <div className="grid grid-cols-2 gap-3 mb-6">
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

        {fabricData.length > 0 && (
          <div className="tag-card p-5 mb-6">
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
                  label={({ name, percent }) =>
                    `${name} ${(percent * 100).toFixed(0)}%`
                  }
                  labelLine={false}
                >
                  {fabricData.map((_, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={PIE_COLORS[index % PIE_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}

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

        <div className="tag-card p-5">
          <h2 className="text-base font-semibold text-charcoal mb-4">近6月趋势</h2>
          <ResponsiveContainer width="100%" height={220}>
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
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
