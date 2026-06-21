import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Search, Plus, Shirt, Droplets, Thermometer, Wind, ShoppingBasket, Check } from 'lucide-react';
import { useClothingStore } from '@/store/clothingStore';
import {
  CATEGORY_LABELS,
  COLOR_DEPTH_LABELS,
  TAG_LABELS,
  TAG_COLORS,
  STATUS_LABELS,
  STORAGE_STATUS_LABELS,
} from '@/types';
import type { ClothingCategory, ColorDepth, CustomTag, ClothingStatus, StorageStatus } from '@/types';

const CATEGORIES: (ClothingCategory | 'all')[] = ['all', 'top', 'bottom', 'outerwear', 'dress', 'underwear', 'accessory'];
const CATEGORY_PILL_LABELS: Record<string, string> = { all: '全部', ...CATEGORY_LABELS };
const COLOR_DEPTHS: (ColorDepth | 'all')[] = ['all', 'light', 'medium', 'dark'];
const COLOR_DEPTH_PILL_LABELS: Record<string, string> = { all: '全部色度', ...COLOR_DEPTH_LABELS };
const TAGS: CustomTag[] = ['valuable', 'colorBleed', 'baby', 'sport', 'work', 'casual', 'formal', 'favorite'];
const STATUSES: (ClothingStatus | 'all')[] = ['all', 'normal', 'needRepair', 'needLint', 'pendingDryClean', 'eliminated'];
const STORAGE_STATUSES: (StorageStatus | 'all')[] = ['all', 'inUse', 'stored', 'pendingStore'];

function WashIcon() {
  return <Droplets className="w-3.5 h-3.5 text-laundry-400" />;
}

function DryIcon() {
  return <Wind className="w-3.5 h-3.5 text-laundry-400" />;
}

function IronIcon() {
  return <Thermometer className="w-3.5 h-3.5 text-laundry-400" />;
}

interface ClothingCardProps {
  clothing: ReturnType<typeof useClothingStore.getState>['clothing'][number];
  inBasket: boolean;
  onToggleBasket: (id: string) => void;
}

function ClothingCard({ clothing, inBasket, onToggleBasket }: ClothingCardProps) {
  const statusColors: Record<string, string> = {
    normal: 'bg-green-100 text-green-700',
    needRepair: 'bg-amber-100 text-amber-700',
    needLint: 'bg-purple-100 text-purple-700',
    pendingDryClean: 'bg-blue-100 text-blue-700',
    eliminated: 'bg-gray-100 text-gray-500',
  };

  return (
    <div className="tag-card block overflow-hidden pt-3 group relative">
      <Link to={`/clothing/${clothing.id}`}>
        <div className="h-40 bg-warmgray-50 flex items-center justify-center relative">
          {clothing.clothingPhoto ? (
            <img src={clothing.clothingPhoto} alt={clothing.name} className="w-full h-full object-cover" />
          ) : (
            <Shirt className="w-12 h-12 text-warmgray-200" />
          )}
          {clothing.status !== 'normal' && (
            <span className={`absolute top-2 right-2 text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[clothing.status]}`}>
              {STATUS_LABELS[clothing.status]}
            </span>
          )}
        </div>
        <div className="p-4">
          <h3 className="font-display text-base font-semibold text-charcoal truncate">{clothing.name}</h3>
          <div className="flex items-center gap-2 mt-2 flex-wrap">
            <span className="pill-btn pill-btn-primary text-xs !py-0.5 !px-2.5 !gap-1">
              {CATEGORY_LABELS[clothing.category]}
            </span>
            <span className="pill-btn pill-btn-outline text-xs !py-0.5 !px-2.5">
              {COLOR_DEPTH_LABELS[clothing.colorDepth]}
            </span>
          </div>
          {clothing.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {clothing.tags.slice(0, 3).map((tag) => (
                <span key={tag} className={`text-xs px-2 py-0.5 rounded-full ${TAG_COLORS[tag]}`}>
                  {TAG_LABELS[tag]}
                </span>
              ))}
              {clothing.tags.length > 3 && (
                <span className="text-xs text-warmgray-300">+{clothing.tags.length - 3}</span>
              )}
            </div>
          )}
          <div className="flex items-center gap-2 mt-3">
            <WashIcon />
            <DryIcon />
            <IronIcon />
            <span className="text-xs text-warmgray-300 ml-auto">{clothing.fabricComposition}</span>
          </div>
        </div>
      </Link>
      {clothing.status !== 'eliminated' && (
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onToggleBasket(clothing.id);
          }}
          className={`absolute top-3 left-3 w-8 h-8 rounded-full flex items-center justify-center transition-all ${
            inBasket
              ? 'bg-laundry-300 text-white shadow-md'
              : 'bg-white/80 text-warmgray-300 opacity-0 group-hover:opacity-100 hover:bg-laundry-50 hover:text-laundry-500'
          }`}
        >
          {inBasket ? <Check className="w-4 h-4" /> : <ShoppingBasket className="w-4 h-4" />}
        </button>
      )}
    </div>
  );
}

export default function Wardrobe() {
  const { clothing, basketItemIds, addToBasket, removeFromBasket, getActiveClothing } = useClothingStore();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<ClothingCategory | 'all'>('all');
  const [colorDepthFilter, setColorDepthFilter] = useState<ColorDepth | 'all'>('all');
  const [tagFilter, setTagFilter] = useState<CustomTag | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<ClothingStatus | 'all'>('all');
  const [storageFilter, setStorageFilter] = useState<StorageStatus | 'all'>('all');
  const [showMoreFilters, setShowMoreFilters] = useState(false);

  const activeClothing = useMemo(() => {
    if (statusFilter === 'eliminated') {
      return clothing.filter((c) => c.status === 'eliminated');
    }
    return getActiveClothing();
  }, [clothing, getActiveClothing, statusFilter]);

  const filtered = useMemo(() => {
    return activeClothing.filter((item) => {
      const matchSearch =
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.fabricComposition.toLowerCase().includes(search.toLowerCase());
      const matchCategory = categoryFilter === 'all' || item.category === categoryFilter;
      const matchColorDepth = colorDepthFilter === 'all' || item.colorDepth === colorDepthFilter;
      const matchTag = tagFilter === 'all' || item.tags.includes(tagFilter);
      const matchStatus = statusFilter === 'all' || item.status === statusFilter;
      const matchStorage = storageFilter === 'all' || item.storageStatus === storageFilter;
      return matchSearch && matchCategory && matchColorDepth && matchTag && matchStatus && matchStorage;
    });
  }, [activeClothing, search, categoryFilter, colorDepthFilter, tagFilter, statusFilter, storageFilter]);

  const toggleBasket = (id: string) => {
    if (basketItemIds.includes(id)) {
      removeFromBasket(id);
    } else {
      addToBasket(id);
    }
  };

  return (
    <div className="min-h-screen bg-cotton fabric-texture">
      <div className="max-w-5xl mx-auto px-4 py-6">
        <header className="flex items-center justify-between mb-6">
          <div>
            <h1 className="font-display text-3xl font-bold text-charcoal">我的衣橱</h1>
            <p className="text-warmgray-300 text-sm mt-1">
              共 {activeClothing.length} 件衣物
              {basketItemIds.length > 0 && (
                <span className="ml-2 text-laundry-500">
                  · 洗衣篮 {basketItemIds.length} 件
                </span>
              )}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {basketItemIds.length > 0 && (
              <Link
                to="/laundry-basket"
                className="hidden md:inline-flex items-center gap-2 bg-laundry-100 text-laundry-600 px-4 py-2 rounded-full font-medium hover:bg-laundry-200 transition-colors"
              >
                <ShoppingBasket className="w-4 h-4" />
                洗衣篮 ({basketItemIds.length})
              </Link>
            )}
            <Link
              to="/clothing/add"
              className="hidden md:inline-flex items-center gap-2 bg-laundry-300 text-white px-5 py-2.5 rounded-full font-medium hover:bg-laundry-400 transition-colors"
            >
              <Plus className="w-4 h-4" />
              添加衣物
            </Link>
          </div>
        </header>

        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-warmgray-300" />
          <input
            type="text"
            placeholder="搜索衣物名称或面料…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white rounded-full border border-warmgray-100 focus:border-laundry-300 focus:outline-none focus:ring-2 focus:ring-laundry-50 text-sm font-body text-charcoal placeholder:text-warmgray-300 transition"
          />
        </div>

        <div className="flex flex-wrap gap-2 mb-3">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`pill-btn ${categoryFilter === cat ? 'pill-btn-active' : 'pill-btn-outline'}`}
            >
              {CATEGORY_PILL_LABELS[cat]}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2 mb-3">
          {COLOR_DEPTHS.map((cd) => (
            <button
              key={cd}
              onClick={() => setColorDepthFilter(cd)}
              className={`pill-btn ${colorDepthFilter === cd ? 'pill-btn-active' : 'pill-btn-outline'}`}
            >
              {COLOR_DEPTH_PILL_LABELS[cd]}
            </button>
          ))}
        </div>

        <button
          onClick={() => setShowMoreFilters(!showMoreFilters)}
          className="text-sm text-laundry-500 mb-3 hover:underline"
        >
          {showMoreFilters ? '收起筛选' : '更多筛选'} ▾
        </button>

        {showMoreFilters && (
          <div className="space-y-3 mb-6">
            <div>
              <p className="text-xs text-warmgray-300 mb-2">标签筛选</p>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setTagFilter('all')}
                  className={`pill-btn text-xs !py-1 !px-3 ${
                    tagFilter === 'all' ? 'pill-btn-active' : 'pill-btn-outline'
                  }`}
                >
                  全部标签
                </button>
                {TAGS.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => setTagFilter(tag)}
                    className={`text-xs px-3 py-1 rounded-full font-medium transition-all ${
                      tagFilter === tag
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
              <p className="text-xs text-warmgray-300 mb-2">状态筛选</p>
              <div className="flex flex-wrap gap-2">
                {STATUSES.map((status) => (
                  <button
                    key={status}
                    onClick={() => setStatusFilter(status)}
                    className={`pill-btn text-xs !py-1 !px-3 ${
                      statusFilter === status ? 'pill-btn-active' : 'pill-btn-outline'
                    }`}
                  >
                    {status === 'all' ? '全部状态' : STATUS_LABELS[status]}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs text-warmgray-300 mb-2">收纳状态</p>
              <div className="flex flex-wrap gap-2">
                {STORAGE_STATUSES.map((status) => (
                  <button
                    key={status}
                    onClick={() => setStorageFilter(status)}
                    className={`pill-btn text-xs !py-1 !px-3 ${
                      storageFilter === status ? 'pill-btn-active' : 'pill-btn-outline'
                    }`}
                  >
                    {status === 'all' ? '全部' : STORAGE_STATUS_LABELS[status]}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {filtered.length === 0 ? (
          <div className="text-center py-20">
            <Shirt className="w-16 h-16 text-warmgray-100 mx-auto mb-4" />
            <p className="text-warmgray-300 text-lg font-body">还没有衣物</p>
            <p className="text-warmgray-200 text-sm mt-1">点击下方按钮添加你的第一件衣物</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {filtered.map((item) => (
              <ClothingCard
                key={item.id}
                clothing={item}
                inBasket={basketItemIds.includes(item.id)}
                onToggleBasket={toggleBasket}
              />
            ))}
          </div>
        )}
      </div>

      <div className="md:hidden fixed right-5 bottom-20 flex flex-col gap-2 z-50">
        {basketItemIds.length > 0 && (
          <Link
            to="/laundry-basket"
            className="w-14 h-14 bg-laundry-100 text-laundry-500 rounded-full shadow-lg flex items-center justify-center hover:bg-laundry-200 transition-colors relative"
          >
            <ShoppingBasket className="w-6 h-6" />
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-incident text-white text-xs rounded-full flex items-center justify-center">
              {basketItemIds.length}
            </span>
          </Link>
        )}
      </div>

      <Link
        to="/clothing/add"
        className="md:hidden fixed right-5 bottom-6 w-14 h-14 bg-laundry-300 text-white rounded-full shadow-lg flex items-center justify-center hover:bg-laundry-400 transition-colors z-50"
      >
        <Plus className="w-6 h-6" />
      </Link>
    </div>
  );
}
