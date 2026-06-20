import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Plus, Shirt, Droplets, Thermometer, Wind } from 'lucide-react';
import { useClothingStore } from '@/store/clothingStore';
import { CATEGORY_LABELS, COLOR_DEPTH_LABELS } from '@/types';
import type { ClothingCategory, ColorDepth } from '@/types';

const CATEGORIES: (ClothingCategory | 'all')[] = ['all', 'top', 'bottom', 'outerwear', 'dress', 'underwear', 'accessory'];
const CATEGORY_PILL_LABELS: Record<string, string> = { all: '全部', ...CATEGORY_LABELS };
const COLOR_DEPTHS: (ColorDepth | 'all')[] = ['all', 'light', 'medium', 'dark'];
const COLOR_DEPTH_PILL_LABELS: Record<string, string> = { all: '全部色度', ...COLOR_DEPTH_LABELS };

function WashIcon() {
  return <Droplets className="w-3.5 h-3.5 text-laundry-400" />;
}

function DryIcon() {
  return <Wind className="w-3.5 h-3.5 text-laundry-400" />;
}

function IronIcon() {
  return <Thermometer className="w-3.5 h-3.5 text-laundry-400" />;
}

function ClothingCard({ clothing }: { clothing: ReturnType<typeof useClothingStore.getState>['clothing'][number] }) {
  return (
    <Link to={`/clothing/${clothing.id}`} className="tag-card block overflow-hidden pt-3">
      <div className="h-40 bg-warmgray-50 flex items-center justify-center relative">
        {clothing.clothingPhoto ? (
          <img src={clothing.clothingPhoto} alt={clothing.name} className="w-full h-full object-cover" />
        ) : (
          <Shirt className="w-12 h-12 text-warmgray-200" />
        )}
      </div>
      <div className="p-4">
        <h3 className="font-display text-base font-semibold text-charcoal truncate">{clothing.name}</h3>
        <div className="flex items-center gap-2 mt-2">
          <span className="pill-btn pill-btn-primary text-xs !py-0.5 !px-2.5 !gap-1">
            {CATEGORY_LABELS[clothing.category]}
          </span>
          <span className="pill-btn pill-btn-outline text-xs !py-0.5 !px-2.5">
            {COLOR_DEPTH_LABELS[clothing.colorDepth]}
          </span>
        </div>
        <div className="flex items-center gap-2 mt-3">
          <WashIcon />
          <DryIcon />
          <IronIcon />
          <span className="text-xs text-warmgray-300 ml-auto">{clothing.fabricComposition}</span>
        </div>
      </div>
    </Link>
  );
}

export default function Wardrobe() {
  const { clothing } = useClothingStore();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<ClothingCategory | 'all'>('all');
  const [colorDepthFilter, setColorDepthFilter] = useState<ColorDepth | 'all'>('all');

  const filtered = clothing.filter((item) => {
    const matchSearch =
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.fabricComposition.toLowerCase().includes(search.toLowerCase());
    const matchCategory = categoryFilter === 'all' || item.category === categoryFilter;
    const matchColorDepth = colorDepthFilter === 'all' || item.colorDepth === colorDepthFilter;
    return matchSearch && matchCategory && matchColorDepth;
  });

  return (
    <div className="min-h-screen bg-cotton fabric-texture">
      <div className="max-w-5xl mx-auto px-4 py-6">
        <header className="flex items-center justify-between mb-6">
          <div>
            <h1 className="font-display text-3xl font-bold text-charcoal">我的衣橱</h1>
            <p className="text-warmgray-300 text-sm mt-1">共 {clothing.length} 件衣物</p>
          </div>
          <Link
            to="/clothing/add"
            className="hidden md:inline-flex items-center gap-2 bg-laundry-300 text-white px-5 py-2.5 rounded-full font-medium hover:bg-laundry-400 transition-colors"
          >
            <Plus className="w-4 h-4" />
            添加衣物
          </Link>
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

        <div className="flex flex-wrap gap-2 mb-6">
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

        {filtered.length === 0 ? (
          <div className="text-center py-20">
            <Shirt className="w-16 h-16 text-warmgray-100 mx-auto mb-4" />
            <p className="text-warmgray-300 text-lg font-body">还没有衣物</p>
            <p className="text-warmgray-200 text-sm mt-1">点击下方按钮添加你的第一件衣物</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {filtered.map((item) => (
              <ClothingCard key={item.id} clothing={item} />
            ))}
          </div>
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
