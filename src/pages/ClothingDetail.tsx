import { useState, useMemo } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Edit,
  Trash2,
  Thermometer,
  Droplets,
  Wind,
  Shirt,
  AlertTriangle,
  Clock,
  Calendar,
  ShoppingBasket,
  Check,
  Wrench,
  Sparkles,
  Archive,
  RotateCcw,
  Trash as TrashIcon,
  Bell,
  Heart,
} from 'lucide-react';
import { useClothingStore } from '@/store/clothingStore';
import { useIncidentStore } from '@/store/incidentStore';
import {
  CATEGORY_LABELS,
  COLOR_DEPTH_LABELS,
  BLEACH_TYPE_LABELS,
  DRYING_METHOD_LABELS,
  DRY_CLEAN_SOLVENT_LABELS,
  INCIDENT_TYPE_LABELS,
  TAG_LABELS,
  TAG_COLORS,
  STATUS_LABELS,
  STORAGE_STATUS_LABELS,
  FABRIC_LABELS,
} from '@/types';
import type { ClothingStatus, StorageStatus, FabricType } from '@/types';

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

function formatDate(dateStr: string): string {
  if (!dateStr) return '暂无记录';
  const d = new Date(dateStr);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export default function ClothingDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const getClothingById = useClothingStore((s) => s.getClothingById);
  const updateStatus = useClothingStore((s) => s.updateStatus);
  const updateStorageStatus = useClothingStore((s) => s.updateStorageStatus);
  const eliminateClothing = useClothingStore((s) => s.eliminateClothing);
  const recordWear = useClothingStore((s) => s.recordWear);
  const recordWash = useClothingStore((s) => s.recordWash);
  const addToBasket = useClothingStore((s) => s.addToBasket);
  const basketItemIds = useClothingStore((s) => s.basketItemIds);
  const setCareReminder = useClothingStore((s) => s.setCareReminder);
  const getIncidentsByClothingId = useIncidentStore((s) => s.getIncidentsByClothingId);

  const [showStatusMenu, setShowStatusMenu] = useState(false);
  const [showStorageMenu, setShowStorageMenu] = useState(false);
  const [showEliminateDialog, setShowEliminateDialog] = useState(false);
  const [eliminateReason, setEliminateReason] = useState('');
  const [showWashDialog, setShowWashDialog] = useState(false);
  const [washMethod, setWashMethod] = useState<'machine' | 'hand' | 'dryClean'>('machine');
  const [washNote, setWashNote] = useState('');
  const [showReminderDialog, setShowReminderDialog] = useState(false);
  const [reminderDays, setReminderDays] = useState(30);
  const [activeTab, setActiveTab] = useState<'info' | 'history'>('info');

  const clothing = id ? getClothingById(id) : undefined;
  const incidents = id ? getIncidentsByClothingId(id) : [];
  const inBasket = clothing ? basketItemIds.includes(clothing.id) : false;

  const statusOptions: { value: ClothingStatus; label: string; icon: React.ReactNode }[] = [
    { value: 'normal', label: '正常', icon: <Check className="w-4 h-4" /> },
    { value: 'needRepair', label: '需修补', icon: <Wrench className="w-4 h-4" /> },
    { value: 'needLint', label: '需除毛', icon: <Sparkles className="w-4 h-4" /> },
    { value: 'pendingDryClean', label: '待干洗', icon: <Droplets className="w-4 h-4" /> },
  ];

  const storageOptions: { value: StorageStatus; label: string; icon: React.ReactNode }[] = [
    { value: 'inUse', label: '当季使用', icon: <Shirt className="w-4 h-4" /> },
    { value: 'stored', label: '已收纳', icon: <Archive className="w-4 h-4" /> },
    { value: 'pendingStore', label: '待清洗后收纳', icon: <RotateCcw className="w-4 h-4" /> },
  ];

  const statusColors: Record<string, string> = {
    normal: 'bg-green-100 text-green-700',
    needRepair: 'bg-amber-100 text-amber-700',
    needLint: 'bg-purple-100 text-purple-700',
    pendingDryClean: 'bg-blue-100 text-blue-700',
    eliminated: 'bg-gray-100 text-gray-500',
  };

  const storageColors: Record<string, string> = {
    inUse: 'bg-green-100 text-green-700',
    stored: 'bg-slate-100 text-slate-600',
    pendingStore: 'bg-amber-100 text-amber-700',
  };

  const handleEliminate = () => {
    if (clothing && eliminateReason.trim()) {
      eliminateClothing(clothing.id, eliminateReason.trim());
      setShowEliminateDialog(false);
      setEliminateReason('');
    }
  };

  const handleRecordWash = () => {
    if (clothing) {
      recordWash(clothing.id, washMethod, washNote || undefined);
      setShowWashDialog(false);
      setWashNote('');
    }
  };

  const handleSetReminder = () => {
    if (clothing && reminderDays > 0) {
      setCareReminder(clothing.id, reminderDays);
      setShowReminderDialog(false);
    }
  };

  const needsCareSoon = useMemo(() => {
    if (!clothing?.nextCareReminderDate) return false;
    const now = new Date();
    const reminder = new Date(clothing.nextCareReminderDate);
    const diffDays = Math.ceil((reminder.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return diffDays <= 7;
  }, [clothing]);

  if (!clothing) {
    return (
      <div className="min-h-screen bg-cotton flex items-center justify-center">
        <div className="text-center">
          <Shirt className="w-16 h-16 text-warmgray-100 mx-auto mb-4" />
          <p className="text-warmgray-300 text-lg">未找到该衣物</p>
          <Link to="/" className="text-laundry-400 text-sm mt-2 inline-block hover:underline">
            返回衣橱
          </Link>
        </div>
      </div>
    );
  }

  const wc = clothing.washCare;
  const isEliminated = clothing.status === 'eliminated';

  return (
    <div className="min-h-screen bg-cotton fabric-texture pb-24">
      <div className="max-w-4xl mx-auto px-4 py-6">
        <header className="flex items-center gap-3 mb-6">
          <button
            onClick={() => navigate(-1)}
            className="w-9 h-9 flex items-center justify-center rounded-full bg-white border border-warmgray-100 hover:bg-warmgray-50 transition"
          >
            <ArrowLeft className="w-4 h-4 text-charcoal" />
          </button>
          <h1 className="font-display text-2xl font-bold text-charcoal flex-1 truncate">
            {clothing.name}
          </h1>
          {!isEliminated && (
            <>
              <Link
                to={`/clothing/${clothing.id}/edit`}
                className="w-9 h-9 flex items-center justify-center rounded-full bg-laundry-50 hover:bg-laundry-100 transition"
              >
                <Edit className="w-4 h-4 text-laundry-500" />
              </Link>
              <button
                onClick={() => setShowEliminateDialog(true)}
                className="w-9 h-9 flex items-center justify-center rounded-full bg-incident hover:bg-red-200 transition"
              >
                <TrashIcon className="w-4 h-4 text-incident-dark" />
              </button>
            </>
          )}
        </header>

        <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
          <button
            onClick={() => setActiveTab('info')}
            className={`pill-btn ${activeTab === 'info' ? 'pill-btn-active' : 'pill-btn-outline'}`}
          >
            详情信息
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`pill-btn ${activeTab === 'history' ? 'pill-btn-active' : 'pill-btn-outline'}`}
          >
            使用历史
          </button>
        </div>

        {activeTab === 'info' && (
          <div className="flex flex-col lg:flex-row gap-6">
            <div className="flex-1">
              <div className="tag-card overflow-hidden pt-3 mb-6">
                <div className="h-56 bg-warmgray-50 flex items-center justify-center relative">
                  {clothing.clothingPhoto ? (
                    <img src={clothing.clothingPhoto} alt={clothing.name} className="w-full h-full object-cover" />
                  ) : (
                    <Shirt className="w-16 h-16 text-warmgray-200" />
                  )}
                  {isEliminated && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                      <span className="bg-white/90 text-gray-600 px-4 py-2 rounded-full font-medium">
                        已淘汰
                      </span>
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <span className="pill-btn pill-btn-primary text-xs !py-0.5 !px-2.5">
                      {CATEGORY_LABELS[clothing.category]}
                    </span>
                    <span className="pill-btn pill-btn-outline text-xs !py-0.5 !px-2.5">
                      {COLOR_DEPTH_LABELS[clothing.colorDepth]}
                    </span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[clothing.status]}`}>
                      {STATUS_LABELS[clothing.status]}
                    </span>
                  </div>

                  {clothing.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {clothing.tags.map((tag) => (
                        <span key={tag} className={`text-xs px-2 py-0.5 rounded-full ${TAG_COLORS[tag]}`}>
                          {TAG_LABELS[tag]}
                        </span>
                      ))}
                    </div>
                  )}

                  {clothing.fabrics.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-2">
                      {clothing.fabrics.map((fabric) => (
                        <span key={fabric} className="text-xs px-2 py-0.5 rounded-full bg-warmgray-100 text-warmgray-400">
                          {FABRIC_LABELS[fabric as FabricType]}
                        </span>
                      ))}
                    </div>
                  )}

                  <p className="text-sm text-warmgray-300 mb-1">面料：{clothing.fabricComposition}</p>
                  <p className="text-sm text-warmgray-300 mb-1">存放位置：{clothing.storageLocation}</p>
                  <p className="text-sm text-warmgray-300">购买日期：{clothing.purchaseDate || '未记录'}</p>
                </div>
              </div>

              {!isEliminated && (
                <div className="tag-card p-4 pt-6 mb-6">
                  <h2 className="font-display text-lg font-semibold text-charcoal mb-4">
                    快捷操作
                  </h2>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <button
                      onClick={() => recordWear(clothing.id)}
                      className="flex flex-col items-center gap-2 p-3 rounded-xl bg-laundry-50 hover:bg-laundry-100 transition"
                    >
                      <Shirt className="w-5 h-5 text-laundry-500" />
                      <span className="text-xs text-laundry-600 font-medium">记录穿着</span>
                    </button>
                    <button
                      onClick={() => setShowWashDialog(true)}
                      className="flex flex-col items-center gap-2 p-3 rounded-xl bg-blue-50 hover:bg-blue-100 transition"
                    >
                      <Droplets className="w-5 h-5 text-blue-500" />
                      <span className="text-xs text-blue-600 font-medium">记录洗涤</span>
                    </button>
                    <button
                      onClick={() => !inBasket && addToBasket(clothing.id)}
                      disabled={inBasket}
                      className={`flex flex-col items-center gap-2 p-3 rounded-xl transition ${
                        inBasket ? 'bg-green-50' : 'bg-amber-50 hover:bg-amber-100'
                      }`}
                    >
                      {inBasket ? (
                        <Check className="w-5 h-5 text-green-500" />
                      ) : (
                        <ShoppingBasket className="w-5 h-5 text-amber-500" />
                      )}
                      <span className={`text-xs font-medium ${inBasket ? 'text-green-600' : 'text-amber-600'}`}>
                        {inBasket ? '已在洗衣篮' : '加入洗衣篮'}
                      </span>
                    </button>
                    <button
                      onClick={() => setShowReminderDialog(true)}
                      className={`flex flex-col items-center gap-2 p-3 rounded-xl transition ${
                        needsCareSoon ? 'bg-red-50 hover:bg-red-100' : 'bg-purple-50 hover:bg-purple-100'
                      }`}
                    >
                      <Bell className={`w-5 h-5 ${needsCareSoon ? 'text-red-500' : 'text-purple-500'}`} />
                      <span className={`text-xs font-medium ${needsCareSoon ? 'text-red-600' : 'text-purple-600'}`}>
                        护理提醒
                      </span>
                    </button>
                  </div>
                </div>
              )}

              <div className="tag-card p-4 pt-6 mb-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-display text-lg font-semibold text-charcoal">
                    状态管理
                  </h2>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="p-3 rounded-xl bg-warmgray-50">
                    <p className="text-xs text-warmgray-300 mb-1">衣物状态</p>
                    <div className="flex items-center justify-between">
                      <span className={`text-sm font-medium px-2 py-0.5 rounded-full ${statusColors[clothing.status]}`}>
                        {STATUS_LABELS[clothing.status]}
                      </span>
                      {!isEliminated && (
                        <button
                          onClick={() => setShowStatusMenu(!showStatusMenu)}
                          className="text-xs text-laundry-500 hover:underline"
                        >
                          更改
                        </button>
                      )}
                    </div>
                    {showStatusMenu && !isEliminated && (
                      <div className="mt-2 space-y-1">
                        {statusOptions.map((opt) => (
                          <button
                            key={opt.value}
                            onClick={() => {
                              updateStatus(clothing.id, opt.value);
                              setShowStatusMenu(false);
                            }}
                            className={`w-full text-left px-2 py-1.5 rounded-lg text-sm flex items-center gap-2 transition ${
                              clothing.status === opt.value
                                ? 'bg-laundry-100 text-laundry-600'
                                : 'hover:bg-warmgray-100 text-charcoal'
                            }`}
                          >
                            {opt.icon}
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="p-3 rounded-xl bg-warmgray-50">
                    <p className="text-xs text-warmgray-300 mb-1">收纳状态</p>
                    <div className="flex items-center justify-between">
                      <span className={`text-sm font-medium px-2 py-0.5 rounded-full ${storageColors[clothing.storageStatus]}`}>
                        {STORAGE_STATUS_LABELS[clothing.storageStatus]}
                      </span>
                      {!isEliminated && (
                        <button
                          onClick={() => setShowStorageMenu(!showStorageMenu)}
                          className="text-xs text-laundry-500 hover:underline"
                        >
                          更改
                        </button>
                      )}
                    </div>
                    {showStorageMenu && !isEliminated && (
                      <div className="mt-2 space-y-1">
                        {storageOptions.map((opt) => (
                          <button
                            key={opt.value}
                            onClick={() => {
                              updateStorageStatus(clothing.id, opt.value);
                              setShowStorageMenu(false);
                            }}
                            className={`w-full text-left px-2 py-1.5 rounded-lg text-sm flex items-center gap-2 transition ${
                              clothing.storageStatus === opt.value
                                ? 'bg-laundry-100 text-laundry-600'
                                : 'hover:bg-warmgray-100 text-charcoal'
                            }`}
                          >
                            {opt.icon}
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {isEliminated && clothing.eliminationRecord && (
                  <div className="p-3 rounded-xl bg-gray-50 border border-gray-200">
                    <p className="text-xs text-gray-400 mb-1">淘汰信息</p>
                    <p className="text-sm text-gray-500">
                      淘汰日期：{formatDate(clothing.eliminationRecord.date)}
                    </p>
                    <p className="text-sm text-gray-500">
                      淘汰原因：{clothing.eliminationRecord.reason}
                    </p>
                  </div>
                )}

                {clothing.nextCareReminderDate && (
                  <div className={`p-3 rounded-xl ${needsCareSoon ? 'bg-red-50 border border-red-200' : 'bg-purple-50'}`}>
                    <p className={`text-xs mb-1 ${needsCareSoon ? 'text-red-500' : 'text-purple-400'}`}>
                      下次护理提醒
                    </p>
                    <p className={`text-sm font-medium ${needsCareSoon ? 'text-red-600' : 'text-purple-600'}`}>
                      {formatDate(clothing.nextCareReminderDate)}
                    </p>
                    <p className={`text-xs mt-0.5 ${needsCareSoon ? 'text-red-400' : 'text-purple-400'}`}>
                      每 {clothing.careReminderIntervalDays} 天提醒一次
                    </p>
                  </div>
                )}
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
              <div className="tag-card p-4 pt-6 mb-4">
                <h2 className="font-display text-lg font-semibold text-charcoal mb-4">
                  使用数据
                </h2>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-warmgray-300 flex items-center gap-2">
                      <Shirt className="w-4 h-4" />
                      穿着次数
                    </span>
                    <span className="text-lg font-semibold text-charcoal">
                      {clothing.wearCount}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-warmgray-300 flex items-center gap-2">
                      <Droplets className="w-4 h-4" />
                      洗涤次数
                    </span>
                    <span className="text-lg font-semibold text-charcoal">
                      {clothing.washCount}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-warmgray-300 flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      最近穿着
                    </span>
                    <span className="text-sm text-charcoal">
                      {formatDate(clothing.lastWearDate)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-warmgray-300 flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      最近洗涤
                    </span>
                    <span className="text-sm text-charcoal">
                      {formatDate(clothing.lastWashDate)}
                    </span>
                  </div>
                </div>
              </div>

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
                        .slice(0, 5)
                        .map((incident) => (
                          <Link
                            key={incident.id}
                            to={`/incidents/${incident.id}`}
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
                {incidents.length > 5 && (
                  <p className="text-center text-xs text-warmgray-300 mt-3">
                    共 {incidents.length} 条记录
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'history' && (
          <div className="space-y-6">
            <div className="tag-card p-4 pt-6">
              <h2 className="font-display text-lg font-semibold text-charcoal mb-4">
                穿着记录
              </h2>
              {clothing.wearRecords.length === 0 ? (
                <p className="text-sm text-warmgray-200 py-8 text-center">暂无穿着记录</p>
              ) : (
                <div className="relative">
                  <div className="absolute left-3 top-2 bottom-2 w-px bg-laundry-200" />
                  <div className="space-y-4">
                    {[...clothing.wearRecords]
                      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                      .slice(0, 20)
                      .map((record, i) => (
                        <div key={record.id} className="relative pl-8">
                          <div className="absolute left-0.5 top-1 w-6 h-6 rounded-full bg-laundry-50 border-2 border-laundry-200 flex items-center justify-center">
                            <Shirt className="w-3 h-3 text-laundry-400" />
                          </div>
                          <p className="text-sm font-medium text-charcoal">
                            第 {clothing.wearRecords.length - i} 次穿着
                          </p>
                          <p className="text-xs text-warmgray-300">{formatDate(record.date)}</p>
                          {record.note && (
                            <p className="text-xs text-warmgray-200 mt-1">{record.note}</p>
                          )}
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </div>

            <div className="tag-card p-4 pt-6">
              <h2 className="font-display text-lg font-semibold text-charcoal mb-4">
                洗涤记录
              </h2>
              {clothing.washRecords.length === 0 ? (
                <p className="text-sm text-warmgray-200 py-8 text-center">暂无洗涤记录</p>
              ) : (
                <div className="relative">
                  <div className="absolute left-3 top-2 bottom-2 w-px bg-blue-200" />
                  <div className="space-y-4">
                    {[...clothing.washRecords]
                      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                      .slice(0, 20)
                      .map((record, i) => {
                        const methodLabels: Record<string, string> = {
                          machine: '机洗',
                          hand: '手洗',
                          dryClean: '干洗',
                        };
                        return (
                          <div key={record.id} className="relative pl-8">
                            <div className="absolute left-0.5 top-1 w-6 h-6 rounded-full bg-blue-50 border-2 border-blue-200 flex items-center justify-center">
                              <Droplets className="w-3 h-3 text-blue-400" />
                            </div>
                            <p className="text-sm font-medium text-charcoal">
                              第 {clothing.washRecords.length - i} 次洗涤 · {methodLabels[record.method]}
                            </p>
                            <p className="text-xs text-warmgray-300">{formatDate(record.date)}</p>
                            {record.note && (
                              <p className="text-xs text-warmgray-200 mt-1">{record.note}</p>
                            )}
                          </div>
                        );
                      })}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {showEliminateDialog && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 p-4">
          <div className="tag-card p-6 w-full max-w-sm">
            <h3 className="font-display text-lg font-semibold text-charcoal mb-2">
              淘汰衣物
            </h3>
            <p className="text-sm text-warmgray-300 mb-4">
              淘汰后衣物将保留历史数据但不再显示在衣橱主列表中
            </p>
            <textarea
              value={eliminateReason}
              onChange={(e) => setEliminateReason(e.target.value)}
              placeholder="请输入淘汰原因..."
              className="w-full px-3 py-2 rounded-lg border border-warmgray-200 bg-white focus:border-laundry-300 focus:outline-none mb-4 text-sm resize-none h-24"
            />
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowEliminateDialog(false);
                  setEliminateReason('');
                }}
                className="flex-1 pill-btn pill-btn-outline justify-center"
              >
                取消
              </button>
              <button
                onClick={handleEliminate}
                disabled={!eliminateReason.trim()}
                className={`flex-1 pill-btn justify-center ${
                  eliminateReason.trim() ? 'bg-incident hover:bg-red-200 text-incident-dark' : 'pill-btn-outline opacity-50 cursor-not-allowed'
                }`}
              >
                确认淘汰
              </button>
            </div>
          </div>
        </div>
      )}

      {showWashDialog && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 p-4">
          <div className="tag-card p-6 w-full max-w-sm">
            <h3 className="font-display text-lg font-semibold text-charcoal mb-4">
              记录洗涤
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-charcoal mb-2">洗涤方式</label>
                <div className="flex gap-2">
                  {(['machine', 'hand', 'dryClean'] as const).map((method) => (
                    <button
                      key={method}
                      onClick={() => setWashMethod(method)}
                      className={`flex-1 pill-btn justify-center ${
                        washMethod === method ? 'pill-btn-active' : 'pill-btn-outline'
                      }`}
                    >
                      {method === 'machine' ? '机洗' : method === 'hand' ? '手洗' : '干洗'}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-charcoal mb-2">备注（可选）</label>
                <input
                  type="text"
                  value={washNote}
                  onChange={(e) => setWashNote(e.target.value)}
                  placeholder="如：使用了洗衣液..."
                  className="w-full px-3 py-2 rounded-lg border border-warmgray-200 bg-white focus:border-laundry-300 focus:outline-none text-sm"
                />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => {
                  setShowWashDialog(false);
                  setWashNote('');
                }}
                className="flex-1 pill-btn pill-btn-outline justify-center"
              >
                取消
              </button>
              <button
                onClick={handleRecordWash}
                className="flex-1 pill-btn pill-btn-primary justify-center"
              >
                确认记录
              </button>
            </div>
          </div>
        </div>
      )}

      {showReminderDialog && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 p-4">
          <div className="tag-card p-6 w-full max-w-sm">
            <h3 className="font-display text-lg font-semibold text-charcoal mb-2">
              设置护理提醒
            </h3>
            <p className="text-sm text-warmgray-300 mb-4">
              针对娇贵面料定期提醒进行专业护理
            </p>
            <div className="mb-4">
              <label className="block text-sm font-medium text-charcoal mb-2">
                提醒间隔：<span className="text-laundry-500">{reminderDays} 天</span>
              </label>
              <input
                type="range"
                min={7}
                max={180}
                step={7}
                value={reminderDays}
                onChange={(e) => setReminderDays(Number(e.target.value))}
                className="w-full accent-laundry-300"
              />
              <div className="flex justify-between text-xs text-warmgray-300 mt-1">
                <span>7天</span>
                <span>30天</span>
                <span>90天</span>
                <span>180天</span>
              </div>
            </div>
            <p className="text-xs text-warmgray-300 mb-4">
              下次提醒时间：
              {new Date(Date.now() + reminderDays * 24 * 60 * 60 * 1000).toLocaleDateString('zh-CN')}
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowReminderDialog(false)}
                className="flex-1 pill-btn pill-btn-outline justify-center"
              >
                取消
              </button>
              <button
                onClick={handleSetReminder}
                className="flex-1 pill-btn pill-btn-primary justify-center"
              >
                设置提醒
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
