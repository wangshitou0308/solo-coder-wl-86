import { NavLink, Outlet } from 'react-router-dom';
import {
  Shirt,
  ShoppingBasket,
  Filter,
  BookOpen,
  AlertTriangle,
  BarChart3,
  Plus,
} from 'lucide-react';
import { useClothingStore } from '@/store/clothingStore';

const navItems = [
  { to: '/', icon: Shirt, label: '衣橱' },
  { to: '/laundry-basket', icon: ShoppingBasket, label: '洗衣篮' },
  { to: '/wash-filter', icon: Filter, label: '洗涤筛选' },
  { to: '/symbols', icon: BookOpen, label: '符号图鉴' },
  { to: '/incidents', icon: AlertTriangle, label: '事故记录' },
  { to: '/dashboard', icon: BarChart3, label: '数据看板' },
];

export default function Layout() {
  const basketCount = useClothingStore((s) => s.basketItemIds.length);

  return (
    <div className="min-h-screen bg-cotton fabric-texture flex">
      <aside className="hidden md:flex md:w-56 lg:w-64 flex-col bg-white/80 backdrop-blur-sm border-r border-warmgray-100 p-4 sticky top-0 h-screen">
        <div className="mb-8 px-2">
          <h1 className="font-display text-2xl font-bold text-charcoal">
            <span className="text-laundry-300">衣</span>护管家
          </h1>
          <p className="text-xs text-warmgray-300 mt-1">家庭衣物洗涤护理系统</p>
        </div>
        <nav className="flex-1 space-y-1">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 relative ${
                  isActive
                    ? 'bg-laundry-50 text-laundry-500 shadow-sm'
                    : 'text-warmgray-300 hover:bg-warmgray-50 hover:text-charcoal'
                }`
              }
              end={to === '/'}
            >
              <Icon size={18} />
              {label}
              {to === '/laundry-basket' && basketCount > 0 && (
                <span className="absolute right-2 bg-incident text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                  {basketCount}
                </span>
              )}
            </NavLink>
          ))}
        </nav>
        <NavLink
          to="/clothing/add"
          className="pill-btn pill-btn-primary justify-center mt-4 py-2.5"
        >
          <Plus size={16} />
          添加衣物
        </NavLink>
      </aside>

      <main className="flex-1 min-h-screen pb-20 md:pb-0">
        <div className="max-w-6xl mx-auto px-4 md:px-6 lg:px-8 py-6">
          <Outlet />
        </div>
      </main>

      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-md border-t border-warmgray-100 px-2 py-1 z-50">
        <div className="flex justify-around items-center">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex flex-col items-center py-2 px-3 rounded-lg text-xs transition-colors relative ${
                  isActive
                    ? 'text-laundry-500'
                    : 'text-warmgray-300'
                }`
              }
              end={to === '/'}
            >
              <Icon size={20} />
              <span className="mt-0.5">{label}</span>
              {to === '/laundry-basket' && basketCount > 0 && (
                <span className="absolute top-1 right-1 bg-incident text-white text-xs w-4 h-4 rounded-full flex items-center justify-center text-[10px]">
                  {basketCount}
                </span>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
