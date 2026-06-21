import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft, AlertTriangle, Trash2, Shirt } from 'lucide-react';
import { useIncidentStore } from '@/store/incidentStore';
import { useClothingStore } from '@/store/clothingStore';
import { INCIDENT_TYPE_LABELS } from '@/types';

const TYPE_ICONS: Record<string, string> = {
  shrinkage: '📉',
  colorBleed: '🎨',
  pilling: '⚪',
  deformation: '🔄',
  fading: '🔅',
  other: '⚠️',
};

export default function IncidentDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const incidents = useIncidentStore((s) => s.incidents);
  const deleteIncident = useIncidentStore((s) => s.deleteIncident);
  const getClothingById = useClothingStore((s) => s.getClothingById);

  const incident = incidents.find((i) => i.id === id);
  const clothing = incident ? getClothingById(incident.clothingId) : undefined;

  if (!incident) {
    return (
      <div className="min-h-screen bg-cotton flex items-center justify-center">
        <div className="text-center">
          <AlertTriangle className="w-16 h-16 text-warmgray-100 mx-auto mb-4" />
          <p className="text-warmgray-300 text-lg">未找到该事故记录</p>
          <Link to="/incidents" className="text-laundry-400 text-sm mt-2 inline-block hover:underline">
            返回事故列表
          </Link>
        </div>
      </div>
    );
  }

  const handleDelete = () => {
    deleteIncident(incident.id);
    navigate('/incidents');
  };

  return (
    <div className="min-h-screen bg-cotton fabric-texture">
      <div className="max-w-2xl mx-auto px-4 py-6">
        <header className="flex items-center gap-3 mb-6">
          <button
            onClick={() => navigate(-1)}
            className="w-9 h-9 flex items-center justify-center rounded-full bg-white border border-warmgray-100 hover:bg-warmgray-50 transition"
          >
            <ArrowLeft className="w-4 h-4 text-charcoal" />
          </button>
          <h1 className="font-display text-2xl font-bold text-charcoal flex-1 truncate">事故详情</h1>
          <button
            onClick={handleDelete}
            className="w-9 h-9 flex items-center justify-center rounded-full bg-incident hover:bg-red-200 transition"
          >
            <Trash2 className="w-4 h-4 text-incident-dark" />
          </button>
        </header>

        <div className="tag-card p-5 pt-7 mb-4">
          <div className="flex items-center gap-3 mb-4">
            <span className="text-3xl">{TYPE_ICONS[incident.incidentType]}</span>
            <div>
              <h2 className="text-lg font-semibold text-charcoal">
                {INCIDENT_TYPE_LABELS[incident.incidentType]}
              </h2>
              <p className="text-sm text-warmgray-300">{incident.date}</p>
            </div>
          </div>

          {clothing && (
            <Link
              to={`/clothing/${clothing.id}`}
              className="flex items-center gap-3 p-3 rounded-lg bg-laundry-50 hover:bg-laundry-100 transition-colors"
            >
              {clothing.clothingPhoto ? (
                <img
                  src={clothing.clothingPhoto}
                  alt={clothing.name}
                  className="w-10 h-10 rounded-lg object-cover"
                />
              ) : (
                <div className="w-10 h-10 rounded-lg bg-warmgray-100 flex items-center justify-center">
                  <Shirt className="w-5 h-5 text-warmgray-200" />
                </div>
              )}
              <div>
                <p className="text-sm font-medium text-charcoal">{clothing.name}</p>
                <p className="text-xs text-warmgray-300">{clothing.fabricComposition}</p>
              </div>
            </Link>
          )}
        </div>

        {incident.description && (
          <div className="tag-card p-5 pt-7 mb-4">
            <h3 className="text-sm font-semibold text-charcoal mb-2">事故描述</h3>
            <p className="text-sm text-warmgray-300 whitespace-pre-wrap leading-relaxed">
              {incident.description}
            </p>
          </div>
        )}

        {incident.causeAnalysis && (
          <div className="tag-card p-5 pt-7 mb-4">
            <h3 className="text-sm font-semibold text-charcoal mb-2">原因分析</h3>
            <p className="text-sm text-warmgray-300 whitespace-pre-wrap leading-relaxed">
              {incident.causeAnalysis}
            </p>
          </div>
        )}

        {incident.wrongOperation && (
          <div className="tag-card p-5 pt-7 mb-4 border-l-4 border-incident-dark">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle size={16} className="text-incident-dark" />
              <h3 className="text-sm font-semibold text-incident-dark">误操作记录</h3>
            </div>
            <p className="text-sm text-charcoal/80 whitespace-pre-wrap leading-relaxed">
              {incident.wrongOperation}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
