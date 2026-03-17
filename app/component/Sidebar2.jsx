'use client';
import { useState } from 'react';
import {
  Grid1,        // Dashboard
  Book,         // Gestion des classes
  People,       // Gestion des professeurs
  Teacher,      // Gestion des élèves
  Camera,       // Base de visages
  Calendar,     // Pointages
  Setting2,     // Paramètres
  SearchNormal1,// Recherche
  Logout,
  Calendar1,       // Déconnexion
} from 'iconsax-react';
import { useRouter } from 'next/navigation';
import { CalendarClock } from 'lucide-react';

export default function Sidebar2() {
  const [activeMenu, setActiveMenu] = useState('Tableau de bord');
  const router = useRouter();

  const menus = [
    { name: 'Tableau de bord', path: '/admin/home', icon: Grid1 },
    // { name: 'Gestion des classes', path: '/admin/students', icon: Book },
    // { name: 'Gestion des professeurs', path: '/admin/professors', icon: People },
    { name: 'Gestion des étudiants', path: '/admin/students', icon: Teacher },
    { name: 'Base de visages', path: '/admin/facerecognition', icon: Camera },
    { name: 'Pointages', path: '/admin/attendance', icon: Calendar },
    { name: 'Absences', path: '/admin/absence', icon: Calendar1 },
    { name: 'Paramètres', path: '/admin/parameter', icon: Setting2 },
  ];

  return (
    <aside className="hidden relative lg:fixed lg:flex min-w-60  bg-[#ffffff] border-r border-gray-200  flex-col z-40 h-screen min-h-screen">
      {/* Header Logo */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-[#00B383] rounded-lg flex items-center justify-center">
            <img src="/logo/logo.jpeg" alt="logo" className="size-8" />
          </div>
          
          <div className="flex flex-col">
            <div className="text-xl font-bold text-gray-900 tracking-widest">
              Système
            </div>
            <div className="uppercase text-xs wrap-normal text-gray-400 tracking-[0.2em]">
              de pointage
            </div>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="p-4 border-b border-gray-200">
        <div className="relative">
          <SearchNormal1 className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Rechercher..."
            className="w-full pl-9 pr-8 py-2 bg-gray-50 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#00B383]"
          />
          <span className="absolute right-3 top-2.5 text-xs text-gray-400">⌘/</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4">
        <div className="text-xs font-semibold text-gray-500 mb-3">MENU</div>
        <div className="space-y-1">
          {menus.map(({ name, path, icon: Icon }) => (
            <button
              key={name}
              onClick={() => {
                setActiveMenu(name);
                router.push(path);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm  transition ${
                activeMenu === name
                  ? 'text-[#181818] bg-[#F7F7F7] font-semibold'
                  : 'text-gray-700 font-medium hover:bg-gray-50'
              }`}
            >
              <Icon
                size="18"
                variant={activeMenu === name ? 'Bold' : 'Linear'}
                color={activeMenu === name ? '#181818' : '#717772'}
                className=""
              />
              {name}
            </button>
          ))}

        </div>
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200 space-y-1">
        <button className="w-full flex items-center gap-3 px-3 py-2.5 text-gray-700 hover:bg-gray-50 rounded-lg">
          <Setting2 size="20" />
          <span className="text-sm font-medium">Paramètres</span>
        </button>
        <button className="w-full flex items-center gap-3 px-3 py-2.5 text-red-600 hover:bg-red-50 rounded-lg">
          <Logout size="20" />
          <span className="text-sm font-medium">Déconnexion</span>
        </button>
      </div>
    </aside>
  );
}