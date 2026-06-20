import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft, Edit, Trash2, Thermometer, Droplets, Wind, Shirt, AlertTriangle } from 'lucide-react';
import { useClothingStore } from '@/store/clothingStore';
import { useIncidentStore } from '@/store/incidentStore';
import {
  CATEGORY_LABELS,
  COLOR_DEPTH_LABELS,
  BLEACH_TYPE_LABELS,
  DRYING_METHOD_LABELS,
  DRY_CLEAN_SOLVENT_LABELS,
  INCIDENT_TYPE_LABELS,
} from '@/types';

function CareGridItem({ icon, label, lines }: { icon: React.ReactNode; label: string; lines: string[] }) {
  return (
    <div className="care-grid-item">
      <div className="flex justify-center mb-2">{icon}</div>
      <p className="text-sm font-semibold text-charcoal mb-1">{label}</p>
      {lines.map((line, i) => (
        <p key={i} className="text-xs text-warmgray-300">{line}</p>
      ))}
    </div>
  );
}

export default function ClothingDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const getClothingById = useClothingStore((s) => s.getClothingById);
  const deleteClothing = useClothingStore((s) => s.deleteClothing);
  const getIncidentsByClothingId = useIncidentStore((s) => s.getIncidentsByClothingId);

  const clothing = id ? getClothingById(id) : undefined;
  const incidents = id ? getIncidentsByClothingId(id) : [];

  if (!clothing) {
    return (
      <div className="min-h-screen bg-cotton flex items-center justify-center">
        <div className="text-center">
          <Shirt className="w-16 h-16 text-warmgray-100 mx-auto mb-4" />
          <p className="text-warmgray-300 text-lg">未找到该衣物</p>
          <Link to="/wardrobe" className="text-laundry-400 text-sm mt-2 inline-block hover:underline">
            返回衣橱
          </Link>
        </div>
      </div>
    );
  }

  const wc = clothing.washCare;

  const handleDelete = () => {
    deleteClothing(clothing.id);
    navigate('/wardrobe');
  };

  return (
    <div className="min-h-screen bg-cotton fabric-texture">
      <div className="max-w-4xl mx-auto px-4 py-6">
        <header className="flex items-center gap-3 mb-6">
          <button
            onClick={() => navigate(-1)}
            className="w-9 h-9 flex items-center justify-center rounded-full bg-white border border-warmgray-100 hover:bg-warmgray-50 transition"
          >
            <ArrowLeft className="w-4 h-4 text-charcoal" />
          </button>
          <h1 className="font-display text-2xl font-bold text-charcoal flex-1 truncate">{clothing.name}</h1>
          <Link
            to={`/clothing/${clothing.id}/edit`}
            className="w-9 h-9 flex items-center justify-center rounded-full bg-laundry-50 hover:bg-laundry-100 transition"
          >
            <Edit className="w-4 h-4 text-laundry-500" />
          </Link>
          <button
            onClick={handleDelete}
            className="w-9 h-9 flex items-center justify-center rounded-full bg-incident hover:bg-red-200 transition"
          >
            <Trash2 className="w-4 h-4 text-incident-dark" />
          </button>
        </header>

        <div className="flex flex-col lg:flex-row gap-6">
          <div className="flex-1">
            <div className="tag-card overflow-hidden pt-3 mb-6">
              <div className="h-56 bg-warmgray-50 flex items-center justify-center">
                {clothing.clothingPhoto ? (
                  <img src={clothing.clothingPhoto} alt={clothing.name} className="w-full h-full object-cover" />
                ) : (
                  <Shirt className="w-16 h-16 text-warmgray-200" />
                )}
              </div>
              <div className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className="pill-btn pill-btn-primary text-xs !py-0.5 !px-2.5">
                    {CATEGORY_LABELS[clothing.category]}
                  </span>
                  <span className="pill-btn pill-btn-outline text-xs !py-0.5 !px-2.5">
                    {COLOR_DEPTH_LABELS[clothing.colorDepth]}
                  </span>
                </div>
                <p className="text-sm text-warmgray-300">面料：{clothing.fabricComposition}</p>
                <p className="text-sm text-warmgray-300">存放位置：{clothing.storageLocation}</p>
                <p className="text-sm text-warmgray-300">购买日期：{clothing.purchaseDate}</p>
              </div>
            </div>

            <div className="tag-card p-4 pt-6">
              <h2 className="font-display text-lg font-semibold text-charcoal mb-4">洗护指南</h2>
              <div className="grid grid-cols-2 gap-3">
                <CareGridItem
                  icon={<Droplets className="w-6 h-6 text-laundry-300" />}
                  label="水洗"
                  lines={[
                    `最高 ${wc.maxWashTemp}°C`,
                    wc.machineWashable ? '可机洗' : '不可机洗',
                  ]}
                />
                <CareGridItem
                  icon={<AlertTriangle className="w-6 h-6 text-laundry-300" />}
                  label="漂白"
                  lines={[BLEACH_TYPE_LABELS[wc.bleachType]]}
                />
                <CareGridItem
                  icon={<Wind className="w-6 h-6 text-laundry-300" />}
                  label="干燥"
                  lines={[
                    DRYING_METHOD_LABELS[wc.dryingMethod],
                    wc.dryingMethod === 'tumbleDry' ? `${wc.dryingTemp}°C` : '',
                  ]}
                />
                <CareGridItem
                  icon={<Thermometer className="w-6 h-6 text-laundry-300" />}
                  label="熨烫与干洗"
                  lines={[
                    `熨烫最高 ${wc.maxIronTemp}°C`,
                    DRY_CLEAN_SOLVENT_LABELS[wc.dryCleanSolvent],
                  ]}
                />
              </div>
            </div>
          </div>

          <div className="lg:w-72">
            <div className="tag-card p-4 pt-6">
              <h2 className="font-display text-lg font-semibold text-charcoal mb-4">事故记录</h2>
              {incidents.length === 0 ? (
                <p className="text-sm text-warmgray-200 py-4 text-center">暂无事故记录</p>
              ) : (
                <div className="relative">
                  <div className="absolute left-[5px] top-2 bottom-2 w-px bg-incident-dark/20" />
                  <div className="space-y-4">
                    {incidents
                      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                      .map((incident) => (
                        <Link
                          key={incident.id}
                          to={`/incident/${incident.id}`}
                          className="relative pl-6 block group"
                        >
                          <div className="timeline-dot absolute left-0 top-1" />
                          <p className="text-xs text-warmgray-300">{incident.date}</p>
                          <p className="text-sm font-medium text-charcoal group-hover:text-laundry-500 transition">
                            {INCIDENT_TYPE_LABELS[incident.incidentType]}
                          </p>
                          <p className="text-xs text-warmgray-200 line-clamp-2 mt-0.5">{incident.description}</p>
                        </Link>
                      ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
