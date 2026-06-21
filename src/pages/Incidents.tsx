import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Search, Plus, ChevronRight } from 'lucide-react';
import { useIncidentStore } from '@/store/incidentStore';
import { useClothingStore } from '@/store/clothingStore';
import { INCIDENT_TYPE_LABELS } from '@/types';
import type { IncidentType } from '@/types';

const ALL_TYPES: ('all' | IncidentType)[] = ['all', 'shrinkage', 'colorBleed', 'pilling', 'deformation', 'fading', 'other'];

const TYPE_ICONS: Record<IncidentType, string> = {
  shrinkage: '📉',
  colorBleed: '🎨',
  pilling: '⚪',
  deformation: '🔄',
  fading: '🔅',
  other: '⚠️',
};

export default function Incidents() {
  const { incidents } = useIncidentStore();
  const { getClothingById } = useClothingStore();

  const [searchName, setSearchName] = useState('');
  const [selectedType, setSelectedType] = useState<'all' | IncidentType>('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const filtered = useMemo(() => {
    return incidents.filter((inc) => {
      if (selectedType !== 'all' && inc.incidentType !== selectedType) return false;

      const item = getClothingById(inc.clothingId);
      if (searchName && item && !item.name.toLowerCase().includes(searchName.toLowerCase())) return false;
      if (searchName && !item) return false;

      if (dateFrom && inc.date < dateFrom) return false;
      if (dateTo && inc.date > dateTo) return false;

      return true;
    });
  }, [incidents, selectedType, searchName, dateFrom, dateTo, getClothingById]);

  return (
    <div className="min-h-screen bg-cotton pb-24">
      <div className="px-4 pt-6 pb-4">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-charcoal font-display">护理事故</h1>
          <Link
            to="/incidents/add"
            className="pill-btn pill-btn-primary"
          >
            <Plus size={16} />
            记录事故
          </Link>
        </div>

        <div className="tag-card p-4 mb-4 space-y-3">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-warmgray-300" />
            <input
              type="text"
              placeholder="搜索衣物名称..."
              value={searchName}
              onChange={(e) => setSearchName(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-warmgray-200 bg-white text-sm focus:outline-none focus:border-laundry-300"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {ALL_TYPES.map((type) => (
              <button
                key={type}
                onClick={() => setSelectedType(type)}
                className={`pill-btn text-xs ${
                  selectedType === type ? 'pill-btn-active' : 'pill-btn-outline'
                }`}
              >
                {type === 'all' ? '全部' : INCIDENT_TYPE_LABELS[type]}
              </button>
            ))}
          </div>

          <div className="flex gap-2">
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="flex-1 px-3 py-2 rounded-lg border border-warmgray-200 bg-white text-sm focus:outline-none focus:border-laundry-300"
            />
            <span className="text-warmgray-300 self-center">—</span>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="flex-1 px-3 py-2 rounded-lg border border-warmgray-200 bg-white text-sm focus:outline-none focus:border-laundry-300"
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-4xl mb-3">📋</div>
            <p className="text-warmgray-300 text-sm">暂无护理事故记录</p>
            <Link
              to="/incidents/add"
              className="inline-block mt-4 pill-btn pill-btn-primary text-sm"
            >
              <Plus size={14} />
              记录第一条事故
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((inc) => {
              const item = getClothingById(inc.clothingId);
              return (
                <Link
                  key={inc.id}
                  to={`/incidents/${inc.id}`}
                  className="tag-card p-4 border-l-4 border-incident-dark bg-incident block"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-lg">{TYPE_ICONS[inc.incidentType]}</span>
                        <span className="font-semibold text-charcoal text-sm">
                          {INCIDENT_TYPE_LABELS[inc.incidentType]}
                        </span>
                      </div>
                      {item && (
                        <p className="text-xs text-laundry-500 mb-1">
                          衣物：{item.name}
                        </p>
                      )}
                      <p className="text-xs text-warmgray-300 mb-1">
                        {inc.date}
                      </p>
                      {inc.description && (
                        <p className="text-xs text-charcoal/70 line-clamp-2">
                          {inc.description}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      {inc.wrongOperation && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-incident-dark/10 text-incident-dark text-xs font-medium">
                          <AlertTriangle size={12} />
                          误操作
                        </span>
                      )}
                      <ChevronRight size={16} className="text-warmgray-300" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
