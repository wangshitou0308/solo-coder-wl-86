import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, AlertTriangle } from 'lucide-react';
import { useIncidentStore } from '@/store/incidentStore';
import { useClothingStore } from '@/store/clothingStore';
import { INCIDENT_TYPE_LABELS } from '@/types';
import type { IncidentType } from '@/types';

const INCIDENT_TYPES: IncidentType[] = ['shrinkage', 'colorBleed', 'pilling', 'deformation', 'fading', 'other'];

export default function AddIncident() {
  const navigate = useNavigate();
  const { addIncident } = useIncidentStore();
  const { clothing } = useClothingStore();

  const [clothingId, setClothingId] = useState('');
  const [incidentType, setIncidentType] = useState<IncidentType>('shrinkage');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [description, setDescription] = useState('');
  const [causeAnalysis, setCauseAnalysis] = useState('');
  const [wrongOperation, setWrongOperation] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clothingId) return;

    addIncident({
      clothingId,
      incidentType,
      date,
      description,
      causeAnalysis,
      wrongOperation,
    });
    navigate('/incidents');
  };

  return (
    <div className="min-h-screen bg-cotton">
      <div className="px-4 pt-6 pb-24">
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={() => navigate(-1)}
            className="p-2 rounded-lg hover:bg-warmgray-50 transition-colors"
          >
            <ArrowLeft size={20} className="text-charcoal" />
          </button>
          <h1 className="text-2xl font-bold text-charcoal font-display">记录护理事故</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="tag-card p-5 space-y-4">
            <div>
              <label className="block text-sm font-medium text-charcoal mb-1.5">
                关联衣物 <span className="text-incident-dark">*</span>
              </label>
              <select
                value={clothingId}
                onChange={(e) => setClothingId(e.target.value)}
                required
                className="w-full px-3 py-2.5 rounded-lg border border-warmgray-200 bg-white text-sm focus:outline-none focus:border-laundry-300"
              >
                <option value="">请选择衣物</option>
                {clothing.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-charcoal mb-1.5">
                事故类型 <span className="text-incident-dark">*</span>
              </label>
              <select
                value={incidentType}
                onChange={(e) => setIncidentType(e.target.value as IncidentType)}
                required
                className="w-full px-3 py-2.5 rounded-lg border border-warmgray-200 bg-white text-sm focus:outline-none focus:border-laundry-300"
              >
                {INCIDENT_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {INCIDENT_TYPE_LABELS[type]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-charcoal mb-1.5">
                发生日期
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-warmgray-200 bg-white text-sm focus:outline-none focus:border-laundry-300"
              />
            </div>
          </div>

          <div className="tag-card p-5 space-y-4">
            <div>
              <label className="block text-sm font-medium text-charcoal mb-1.5">
                事故描述
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                placeholder="描述事故的具体情况..."
                className="w-full px-3 py-2.5 rounded-lg border border-warmgray-200 bg-white text-sm focus:outline-none focus:border-laundry-300 resize-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-charcoal mb-1.5">
                原因分析
              </label>
              <textarea
                value={causeAnalysis}
                onChange={(e) => setCauseAnalysis(e.target.value)}
                rows={3}
                placeholder="分析事故发生的原因..."
                className="w-full px-3 py-2.5 rounded-lg border border-warmgray-200 bg-white text-sm focus:outline-none focus:border-laundry-300 resize-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-charcoal mb-1.5 flex items-center gap-1.5">
                <AlertTriangle size={14} className="text-incident-dark" />
                误操作记录
              </label>
              <textarea
                value={wrongOperation}
                onChange={(e) => setWrongOperation(e.target.value)}
                rows={2}
                placeholder="记录可能导致事故的误操作..."
                className="w-full px-3 py-2.5 rounded-lg border border-incident-dark/30 bg-incident text-sm focus:outline-none focus:border-incident-dark resize-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={!clothingId}
            className="w-full py-3 rounded-xl bg-laundry-300 text-white font-semibold text-sm hover:bg-laundry-400 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            保存事故记录
          </button>
        </form>
      </div>
    </div>
  );
}
