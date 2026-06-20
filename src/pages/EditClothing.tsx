import { useState, useCallback, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useClothingStore } from '@/store/clothingStore';
import {
  type ClothingCategory,
  type ColorDepth,
  type WashCare,
  CATEGORY_LABELS,
  COLOR_DEPTH_LABELS,
  BLEACH_TYPE_LABELS,
  DRYING_METHOD_LABELS,
  DRY_CLEAN_SOLVENT_LABELS,
  defaultWashCare,
} from '@/types';

const STEPS = ['基础信息', '照片上传', '护理标记'];
const WASH_TEMPS = [30, 40, 50, 60, 70, 95];
const DRYING_TEMPS = [60, 80, 100];
const IRON_TEMPS = [110, 150, 200];

export default function EditClothing() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const getClothingById = useClothingStore((s) => s.getClothingById);
  const updateClothing = useClothingStore((s) => s.updateClothing);

  const clothing = id ? getClothingById(id) : undefined;

  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<ClothingCategory>('top');
  const [colorDepth, setColorDepth] = useState<ColorDepth>('light');
  const [fabricComposition, setFabricComposition] = useState('');
  const [purchaseDate, setPurchaseDate] = useState('');
  const [storageLocation, setStorageLocation] = useState('');
  const [clothingPhoto, setClothingPhoto] = useState('');
  const [labelPhoto, setLabelPhoto] = useState('');
  const [washCare, setWashCare] = useState<WashCare>({ ...defaultWashCare });

  useEffect(() => {
    if (clothing) {
      setName(clothing.name);
      setCategory(clothing.category);
      setColorDepth(clothing.colorDepth);
      setFabricComposition(clothing.fabricComposition);
      setPurchaseDate(clothing.purchaseDate);
      setStorageLocation(clothing.storageLocation);
      setClothingPhoto(clothing.clothingPhoto);
      setLabelPhoto(clothing.labelPhoto);
      setWashCare({ ...clothing.washCare });
    }
  }, [clothing]);

  const handleFileChange = useCallback(
    (setter: (v: string) => void) => (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => setter(reader.result as string);
      reader.readAsDataURL(file);
    },
    []
  );

  const handleSubmit = () => {
    if (!id) return;
    updateClothing(id, {
      name,
      category,
      colorDepth,
      fabricComposition,
      purchaseDate,
      storageLocation,
      clothingPhoto,
      labelPhoto,
      washCare,
    });
    navigate(`/clothing/${id}`);
  };

  const canNext = () => {
    if (step === 0) return name.trim() !== '';
    return true;
  };

  if (!clothing) {
    return (
      <div className="min-h-screen bg-cotton flex items-center justify-center">
        <div className="text-center">
          <p className="text-4xl mb-4">🔍</p>
          <p className="text-lg text-charcoal mb-2">未找到该衣物</p>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="pill-btn pill-btn-primary"
          >
            返回首页
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cotton py-6 px-4">
      <div className="max-w-lg mx-auto">
        <h1 className="text-2xl font-display font-semibold text-charcoal mb-6 text-center">
          编辑衣物
        </h1>

        <div className="flex items-center justify-center gap-2 mb-8">
          {STEPS.map((label, i) => (
            <div key={label} className="flex items-center">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${
                  i <= step
                    ? 'bg-laundry-300 text-white'
                    : 'bg-warmgray-200 text-warmgray-300'
                }`}
              >
                {i + 1}
              </div>
              <span
                className={`ml-1.5 text-xs ${
                  i <= step ? 'text-laundry-500' : 'text-warmgray-300'
                }`}
              >
                {label}
              </span>
              {i < STEPS.length - 1 && (
                <div
                  className={`w-8 h-0.5 mx-1.5 ${
                    i < step ? 'bg-laundry-300' : 'bg-warmgray-200'
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        {step === 0 && (
          <div className="tag-card p-6 pt-8 space-y-4">
            <div>
              <label className="block text-sm font-medium text-charcoal mb-1">衣物名称</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="如：白色棉质T恤"
                className="w-full px-3 py-2 rounded-lg border border-warmgray-200 bg-white focus:border-laundry-300 focus:outline-none transition-colors"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-charcoal mb-1">分类</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ClothingCategory)}
                className="w-full px-3 py-2 rounded-lg border border-warmgray-200 bg-white focus:border-laundry-300 focus:outline-none transition-colors"
              >
                {(Object.entries(CATEGORY_LABELS) as [ClothingCategory, string][]).map(
                  ([val, label]) => (
                    <option key={val} value={val}>
                      {label}
                    </option>
                  )
                )}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-charcoal mb-1">颜色深浅</label>
              <div className="flex gap-2">
                {(Object.entries(COLOR_DEPTH_LABELS) as [ColorDepth, string][]).map(
                  ([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setColorDepth(val)}
                      className={`pill-btn ${
                        colorDepth === val ? 'pill-btn-active' : 'pill-btn-outline'
                      }`}
                    >
                      {label}
                    </button>
                  )
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-charcoal mb-1">面料成分</label>
              <input
                type="text"
                value={fabricComposition}
                onChange={(e) => setFabricComposition(e.target.value)}
                placeholder="如：100%棉"
                className="w-full px-3 py-2 rounded-lg border border-warmgray-200 bg-white focus:border-laundry-300 focus:outline-none transition-colors"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-charcoal mb-1">购买日期</label>
              <input
                type="date"
                value={purchaseDate}
                onChange={(e) => setPurchaseDate(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-warmgray-200 bg-white focus:border-laundry-300 focus:outline-none transition-colors"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-charcoal mb-1">存放位置</label>
              <input
                type="text"
                value={storageLocation}
                onChange={(e) => setStorageLocation(e.target.value)}
                placeholder="如：衣柜第二层"
                className="w-full px-3 py-2 rounded-lg border border-warmgray-200 bg-white focus:border-laundry-300 focus:outline-none transition-colors"
              />
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="tag-card p-6 pt-8 space-y-6">
            <div>
              <label className="block text-sm font-medium text-charcoal mb-2">衣物照片</label>
              {clothingPhoto ? (
                <div className="relative">
                  <img
                    src={clothingPhoto}
                    alt="衣物照片"
                    className="w-full h-48 object-cover rounded-lg border border-warmgray-200"
                  />
                  <button
                    type="button"
                    onClick={() => setClothingPhoto('')}
                    className="absolute top-2 right-2 w-6 h-6 bg-white/80 rounded-full flex items-center justify-center text-charcoal text-xs"
                  >
                    ✕
                  </button>
                </div>
              ) : (
                <label className="block w-full h-48 border-2 border-dashed border-warmgray-200 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-laundry-300 transition-colors">
                  <span className="text-3xl text-warmgray-300 mb-1">📷</span>
                  <span className="text-sm text-warmgray-300">点击上传衣物照片</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange(setClothingPhoto)}
                    className="hidden"
                  />
                </label>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-charcoal mb-2">洗标照片</label>
              {labelPhoto ? (
                <div className="relative">
                  <img
                    src={labelPhoto}
                    alt="洗标照片"
                    className="w-full h-48 object-cover rounded-lg border border-warmgray-200"
                  />
                  <button
                    type="button"
                    onClick={() => setLabelPhoto('')}
                    className="absolute top-2 right-2 w-6 h-6 bg-white/80 rounded-full flex items-center justify-center text-charcoal text-xs"
                  >
                    ✕
                  </button>
                </div>
              ) : (
                <label className="block w-full h-48 border-2 border-dashed border-warmgray-200 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-laundry-300 transition-colors">
                  <span className="text-3xl text-warmgray-300 mb-1">🏷️</span>
                  <span className="text-sm text-warmgray-300">点击上传洗标照片</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange(setLabelPhoto)}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="tag-card p-6 pt-8 space-y-5">
            <div>
              <label className="block text-sm font-medium text-charcoal mb-2">
                最高洗涤温度：<span className="text-laundry-500">{washCare.maxWashTemp}°C</span>
              </label>
              <input
                type="range"
                min={0}
                max={WASH_TEMPS.length - 1}
                value={WASH_TEMPS.indexOf(washCare.maxWashTemp)}
                onChange={(e) =>
                  setWashCare((w) => ({ ...w, maxWashTemp: WASH_TEMPS[+e.target.value] }))
                }
                className="w-full accent-laundry-300"
              />
              <div className="flex justify-between text-xs text-warmgray-300 mt-1">
                {WASH_TEMPS.map((t) => (
                  <span key={t}>{t}°</span>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-charcoal">可机洗</label>
              <button
                type="button"
                onClick={() => setWashCare((w) => ({ ...w, machineWashable: !w.machineWashable }))}
                className={`relative w-12 h-6 rounded-full transition-colors ${
                  washCare.machineWashable ? 'bg-laundry-300' : 'bg-warmgray-200'
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                    washCare.machineWashable ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div>
              <label className="block text-sm font-medium text-charcoal mb-2">漂白类型</label>
              <div className="flex flex-wrap gap-2">
                {(
                  Object.entries(BLEACH_TYPE_LABELS) as [
                    WashCare['bleachType'],
                    string,
                  ][]
                ).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setWashCare((w) => ({ ...w, bleachType: val }))}
                    className={`pill-btn ${
                      washCare.bleachType === val ? 'pill-btn-active' : 'pill-btn-outline'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-charcoal mb-2">干燥方式</label>
              <div className="flex flex-wrap gap-2">
                {(
                  Object.entries(DRYING_METHOD_LABELS) as [
                    WashCare['dryingMethod'],
                    string,
                  ][]
                ).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setWashCare((w) => ({ ...w, dryingMethod: val }))}
                    className={`pill-btn ${
                      washCare.dryingMethod === val ? 'pill-btn-active' : 'pill-btn-outline'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-charcoal mb-2">
                烘干温度：<span className="text-laundry-500">{washCare.dryingTemp}°C</span>
              </label>
              <input
                type="range"
                min={0}
                max={DRYING_TEMPS.length - 1}
                value={DRYING_TEMPS.indexOf(washCare.dryingTemp)}
                onChange={(e) =>
                  setWashCare((w) => ({ ...w, dryingTemp: DRYING_TEMPS[+e.target.value] }))
                }
                className="w-full accent-laundry-300"
              />
              <div className="flex justify-between text-xs text-warmgray-300 mt-1">
                {DRYING_TEMPS.map((t) => (
                  <span key={t}>{t}°</span>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-charcoal mb-2">
                最高熨烫温度：<span className="text-laundry-500">{washCare.maxIronTemp}°C</span>
              </label>
              <input
                type="range"
                min={0}
                max={IRON_TEMPS.length - 1}
                value={IRON_TEMPS.indexOf(washCare.maxIronTemp)}
                onChange={(e) =>
                  setWashCare((w) => ({ ...w, maxIronTemp: IRON_TEMPS[+e.target.value] }))
                }
                className="w-full accent-laundry-300"
              />
              <div className="flex justify-between text-xs text-warmgray-300 mt-1">
                {IRON_TEMPS.map((t) => (
                  <span key={t}>{t}°</span>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-charcoal mb-2">干洗溶剂</label>
              <div className="flex flex-wrap gap-2">
                {(
                  Object.entries(DRY_CLEAN_SOLVENT_LABELS) as [
                    WashCare['dryCleanSolvent'],
                    string,
                  ][]
                ).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setWashCare((w) => ({ ...w, dryCleanSolvent: val }))}
                    className={`pill-btn ${
                      washCare.dryCleanSolvent === val ? 'pill-btn-active' : 'pill-btn-outline'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="flex justify-between mt-6">
          {step > 0 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              className="pill-btn pill-btn-outline"
            >
              上一步
            </button>
          ) : (
            <div />
          )}

          {step < STEPS.length - 1 ? (
            <button
              type="button"
              onClick={() => canNext() && setStep((s) => s + 1)}
              disabled={!canNext()}
              className={`pill-btn ${
                canNext() ? 'pill-btn-primary' : 'pill-btn-outline opacity-50 cursor-not-allowed'
              }`}
            >
              下一步
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              className="pill-btn pill-btn-primary"
            >
              保存
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
