import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, Plus, Minus, Shirt, BookmarkPlus } from 'lucide-react';
import { useClothingStore } from '@/store/clothingStore';
import {
  type ClothingCategory,
  type ColorDepth,
  type WashCare,
  type FabricType,
  type CustomTag,
  CATEGORY_LABELS,
  COLOR_DEPTH_LABELS,
  BLEACH_TYPE_LABELS,
  DRYING_METHOD_LABELS,
  DRY_CLEAN_SOLVENT_LABELS,
  FABRIC_LABELS,
  TAG_LABELS,
  TAG_COLORS,
  defaultWashCare,
  BUILTIN_TEMPLATES,
} from '@/types';

const STEPS = ['选择模板', '基础信息', '照片上传', '护理标记'];
const WASH_TEMPS = [30, 40, 50, 60, 70, 95];
const DRYING_TEMPS = [60, 80, 100];
const IRON_TEMPS = [110, 150, 200];
const FABRICS: FabricType[] = ['cotton', 'wool', 'silk', 'polyester', 'linen', 'nylon', 'acrylic', 'spandex', 'cashmere', 'down'];
const TAGS: CustomTag[] = ['valuable', 'colorBleed', 'baby', 'sport', 'work', 'casual', 'formal', 'favorite'];

export default function AddClothing() {
  const navigate = useNavigate();
  const addClothing = useClothingStore((s) => s.addClothing);
  const addClothingBatch = useClothingStore((s) => s.addClothingBatch);
  const addCareScheme = useClothingStore((s) => s.addCareScheme);
  const careSchemes = useClothingStore((s) => s.careSchemes);
  const templates = useClothingStore((s) => s.templates);

  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<ClothingCategory>('top');
  const [colorDepth, setColorDepth] = useState<ColorDepth>('light');
  const [fabricComposition, setFabricComposition] = useState('');
  const [fabrics, setFabrics] = useState<FabricType[]>([]);
  const [purchaseDate, setPurchaseDate] = useState('');
  const [storageLocation, setStorageLocation] = useState('');
  const [clothingPhoto, setClothingPhoto] = useState('');
  const [labelPhoto, setLabelPhoto] = useState('');
  const [washCare, setWashCare] = useState<WashCare>({ ...defaultWashCare });
  const [tags, setTags] = useState<CustomTag[]>([]);
  const [batchCount, setBatchCount] = useState(1);
  const [showSaveScheme, setShowSaveScheme] = useState(false);
  const [schemeName, setSchemeName] = useState('');

  const applyTemplate = useCallback((templateId: string) => {
    const template = templates.find((t) => t.id === templateId);
    if (!template) return;
    setName(template.name);
    setCategory(template.category);
    setColorDepth(template.colorDepth);
    setFabrics([...template.fabrics]);
    setFabricComposition(template.fabricComposition);
    setWashCare({ ...template.washCare });
    setTags([...template.tags]);
    setStep(1);
  }, [templates]);

  const applyScheme = useCallback((schemeId: string) => {
    const scheme = careSchemes.find((s) => s.id === schemeId);
    if (scheme) {
      setWashCare({ ...scheme.washCare });
    }
  }, [careSchemes]);

  const toggleFabric = (fabric: FabricType) => {
    setFabrics((prev) =>
      prev.includes(fabric) ? prev.filter((f) => f !== fabric) : [...prev, fabric]
    );
  };

  const toggleTag = (tag: CustomTag) => {
    setTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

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

  const handleSaveScheme = () => {
    if (schemeName.trim()) {
      addCareScheme(schemeName.trim(), washCare);
      setShowSaveScheme(false);
      setSchemeName('');
    }
  };

  const handleSubmit = () => {
    if (batchCount > 1) {
      addClothingBatch(
        {
          name,
          category,
          colorDepth,
          fabricComposition,
          fabrics,
          purchaseDate,
          storageLocation,
          clothingPhoto,
          labelPhoto,
          washCare,
          tags,
        },
        batchCount,
        name
      );
    } else {
      addClothing({
        name,
        category,
        colorDepth,
        fabricComposition,
        fabrics,
        purchaseDate,
        storageLocation,
        clothingPhoto,
        labelPhoto,
        washCare,
        tags,
      });
    }
    navigate('/');
  };

  const canNext = () => {
    if (step === 0) return true;
    if (step === 1) return name.trim() !== '';
    return true;
  };

  return (
    <div className="min-h-screen bg-cotton py-6 px-4 pb-24">
      <div className="max-w-lg mx-auto">
        <h1 className="text-2xl font-display font-semibold text-charcoal mb-6 text-center">
          添加衣物
        </h1>

        <div className="flex items-center justify-center gap-1 mb-8 flex-wrap">
          {STEPS.map((label, i) => (
            <div key={label} className="flex items-center">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-medium transition-colors ${
                  i <= step
                    ? 'bg-laundry-300 text-white'
                    : 'bg-warmgray-200 text-warmgray-300'
                }`}
              >
                {i + 1}
              </div>
              <span
                className={`ml-1 text-xs ${
                  i <= step ? 'text-laundry-500' : 'text-warmgray-300'
                }`}
              >
                {label}
              </span>
              {i < STEPS.length - 1 && (
                <div
                  className={`w-6 h-0.5 mx-1 ${
                    i < step ? 'bg-laundry-300' : 'bg-warmgray-200'
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        {step === 0 && (
          <div className="space-y-4">
            <div className="tag-card p-4 pt-6">
              <h2 className="font-display text-lg font-semibold text-charcoal mb-4">
                选择衣物模板
              </h2>
              <div className="grid grid-cols-2 gap-3">
                {BUILTIN_TEMPLATES.map((template, index) => (
                  <button
                    key={`builtin-${index}`}
                    onClick={() => applyTemplate(`builtin-${index}`)}
                    className="text-left p-3 rounded-xl border border-warmgray-100 hover:border-laundry-300 hover:bg-laundry-50 transition-all group"
                  >
                    <div className="w-10 h-10 bg-laundry-50 rounded-lg flex items-center justify-center mb-2 group-hover:bg-laundry-100 transition">
                      <Shirt className="w-5 h-5 text-laundry-400" />
                    </div>
                    <p className="text-sm font-medium text-charcoal">{template.name}</p>
                    <p className="text-xs text-warmgray-300 mt-0.5 line-clamp-2">
                      {template.description}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            <div className="text-center">
              <button
                onClick={() => setStep(1)}
                className="pill-btn pill-btn-outline"
              >
                不使用模板，手动添加
              </button>
            </div>
          </div>
        )}

        {step === 1 && (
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
              <label className="block text-sm font-medium text-charcoal mb-2">
                面料成分（多选）
              </label>
              <div className="flex flex-wrap gap-2 mb-2">
                {FABRICS.map((fabric) => (
                  <button
                    key={fabric}
                    type="button"
                    onClick={() => toggleFabric(fabric)}
                    className={`pill-btn text-xs !py-1 !px-3 ${
                      fabrics.includes(fabric) ? 'pill-btn-active' : 'pill-btn-outline'
                    }`}
                  >
                    {FABRIC_LABELS[fabric]}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={fabricComposition}
                onChange={(e) => setFabricComposition(e.target.value)}
                placeholder="详细描述，如：100%棉"
                className="w-full px-3 py-2 rounded-lg border border-warmgray-200 bg-white focus:border-laundry-300 focus:outline-none transition-colors text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-charcoal mb-2">
                自定义标签
              </label>
              <div className="flex flex-wrap gap-2">
                {TAGS.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    className={`text-xs px-3 py-1.5 rounded-full font-medium transition-all ${
                      tags.includes(tag)
                        ? TAG_COLORS[tag] + ' ring-2 ring-offset-1'
                        : 'bg-warmgray-100 text-warmgray-300 hover:bg-warmgray-200'
                    }`}
                  >
                    {TAG_LABELS[tag]}
                  </button>
                ))}
              </div>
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

            <div>
              <label className="block text-sm font-medium text-charcoal mb-2">
                批量添加数量
              </label>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setBatchCount((c) => Math.max(1, c - 1))}
                  className="w-9 h-9 rounded-full bg-warmgray-100 hover:bg-warmgray-200 flex items-center justify-center transition"
                >
                  <Minus className="w-4 h-4 text-warmgray-300" />
                </button>
                <span className="text-lg font-semibold text-charcoal w-12 text-center">
                  {batchCount}
                </span>
                <button
                  type="button"
                  onClick={() => setBatchCount((c) => Math.min(20, c + 1))}
                  className="w-9 h-9 rounded-full bg-laundry-100 hover:bg-laundry-200 flex items-center justify-center transition"
                >
                  <Plus className="w-4 h-4 text-laundry-500" />
                </button>
                <span className="text-xs text-warmgray-300">件</span>
              </div>
              {batchCount > 1 && (
                <p className="text-xs text-warmgray-300 mt-1">
                  将创建 {batchCount} 件相同护理规则的衣物，名称自动编号
                </p>
              )}
            </div>
          </div>
        )}

        {step === 2 && (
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

        {step === 3 && (
          <div className="space-y-4">
            {careSchemes.length > 0 && (
              <div className="tag-card p-4 pt-6">
                <h3 className="text-sm font-medium text-charcoal mb-3">快速应用常用方案</h3>
                <div className="flex flex-wrap gap-2">
                  {careSchemes.map((scheme) => (
                    <button
                      key={scheme.id}
                      onClick={() => applyScheme(scheme.id)}
                      className="pill-btn pill-btn-outline text-xs"
                    >
                      {scheme.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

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

            <button
              onClick={() => setShowSaveScheme(true)}
              className="w-full pill-btn pill-btn-outline justify-center"
            >
              <Save className="w-4 h-4" />
              保存为常用方案
            </button>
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
              提交
            </button>
          )}
        </div>
      </div>

      {showSaveScheme && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 p-4">
          <div className="tag-card p-6 w-full max-w-sm">
            <h3 className="font-display text-lg font-semibold text-charcoal mb-4">
              保存为常用方案
            </h3>
            <input
              type="text"
              value={schemeName}
              onChange={(e) => setSchemeName(e.target.value)}
              placeholder="输入方案名称"
              className="w-full px-3 py-2 rounded-lg border border-warmgray-200 bg-white focus:border-laundry-300 focus:outline-none mb-4"
              autoFocus
            />
            <div className="flex gap-3">
              <button
                onClick={() => setShowSaveScheme(false)}
                className="flex-1 pill-btn pill-btn-outline justify-center"
              >
                取消
              </button>
              <button
                onClick={handleSaveScheme}
                disabled={!schemeName.trim()}
                className={`flex-1 pill-btn justify-center ${
                  schemeName.trim() ? 'pill-btn-primary' : 'pill-btn-outline opacity-50 cursor-not-allowed'
                }`}
              >
                保存
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
