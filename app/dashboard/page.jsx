'use client'

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Calendar, 
  DocumentText, 
  Clock, 
  Location, 
  Setting2, 
  Notification, 
  ArrowDown2,
  SearchNormal,
  Filter,
  ExportSquare,
  ImportSquare,
  TrendUp,
  TrendDown,
  People
} from 'iconsax-react';

export default function AttendanceDashboard() {
  const [activeTab, setActiveTab] = useState('Overview');
  const [activeDivision, setActiveDivision] = useState('All Employee');

  const stats = [
    { label: 'Total Employees', value: '345', icon: '📊', bg: 'bg-orange-50' },
    { label: 'On Time', value: '290', icon: '✓', bg: 'bg-green-50' },
    { label: 'Late In', value: '36', icon: '⏰', bg: 'bg-red-50' },
    { label: 'Absent', value: '5', icon: '✓', bg: 'bg-green-50' },
    { label: 'Time Off', value: '5', icon: '✓', bg: 'bg-green-50' }
  ];

  const divisions = ['All Employee', 'IT Division', 'Content Division', 'Marketing', 'Finance'];

  const students = [
  {
    "id": 1,
    "name": "Rasolo Miora",
    "class": "L1 Informatique",
    "date": "16-11-2025",
    "status": "Présent",
    "clockIn": "07:58",
    "clockOut": "12:05",
    "late": "0 min",
    "location": "-21.4567, 47.1234"
  },
  {
    "id": 2,
    "name": "Rakoto Narindra",
    "class": "L2 Gestion",
    "date": "16-11-2025",
    "status": "En retard",
    "clockIn": "08:22",
    "clockOut": "12:03",
    "late": "22 min",
    "location": "-21.4590, 47.1267"
  },
  {
    "id": 3,
    "name": "Ravelomanana Tahina",
    "class": "L1 Informatique",
    "date": "16-11-2025",
    "status": "Absent",
    "clockIn": "-",
    "clockOut": "-",
    "late": "-",
    "location": null
  },
  {
    "id": 4,
    "name": "Randria Fano",
    "class": "L3 Mathématiques",
    "date": "16-11-2025",
    "status": "Présent",
    "clockIn": "07:49",
    "clockOut": "12:10",
    "late": "0 min",
    "location": "-21.4583, 47.1251"
  },
  {
    "id": 5,
    "name": "Andrianina Malala",
    "class": "L2 Gestion",
    "date": "16-11-2025",
    "status": "Présent",
    "clockIn": "07:55",
    "clockOut": "12:02",
    "late": "0 min",
    "location": "-21.4574, 47.1242"
  }
]


  return (
<div className="min-h-screen bg-[#f6f6f6]">
  {/* Header */}
  <header className="bg-black backdrop-blur-sm border-b border-slate-700/50 px-8 py-3">
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="text-2xl">🎓</div>
        <span className="text-xl font-bold text-white">Système de Pointage</span>
      </div>

      <nav className="flex items-center gap-6 text-sm">
        <button className="flex items-center gap-2 text-gray-300 hover:text-white transition">
          <span className="text-base">🏠</span>
          <span>Tableau de bord</span>
        </button>

        <button className="flex items-center gap-2 text-gray-300 hover:text-white transition">
          <People size={18} />
          <span>Étudiants</span>
        </button>

        <button className="flex items-center gap-2 text-gray-300 hover:text-white transition">
          <Clock size={18} />
          <span>Pointage</span>
          <ArrowDown2 size={14} />
        </button>

        <button className="flex items-center gap-2 text-gray-300 hover:text-white transition">
          <span className="text-base">📚</span>
          <span>Classes</span>
        </button>

        <button className="flex items-center gap-2 text-gray-300 hover:text-white transition">
          <span className="text-base">⚙️</span>
          <span>Paramètres</span>
        </button>
      </nav>

      <div className="flex items-center gap-4">
        <button className="relative text-gray-300 hover:text-white">
          <Notification size={22} />
          <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full"></span>
        </button>

        <div className="flex items-center gap-2 text-white">
          <div className="w-8 h-8 bg-orange-400 rounded-full"></div>
          <span className="text-sm">Admin</span>
          <ArrowDown2 size={14} className="text-gray-400" />
        </div>
      </div>
    </div>
  </header>

  {/* Main Content */}
  <main>
    <div className=" relative
   w-full h-[300px] before:h-[300px] p-8 bg-[url('/back01.jpeg')] bg-cover bg-center
  before:content-[''] before:absolute before:inset-0 
  before:bg-black/75 before:z-0
">
   <div className="relative z-">
      {/* Page Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-5xl font-bold text-white mb-3">Présences</h1>

          <div className="flex items-center gap-2 text-gray-400">
            <div className="w-5 h-5 bg-purple-500 rounded-full flex items-center justify-center text-xs text-white">
              U
            </div>
            <span className="text-sm">Université / Établissement</span>
          </div>
        </div>

        <div className="flex gap-3">
          <button className="px-5 py-2.5 bg-slate-800/50 border border-slate-700 rounded-xl flex items-center gap-2 text-white hover:bg-slate-700/50 transition text-sm">
            <DocumentText size={18} />
            <span>Rapport</span>
          </button>

          <button className="px-5 py-2.5 bg-slate-800/50 border border-slate-700 rounded-xl flex items-center gap-2 text-white hover:bg-slate-700/50 transition text-sm">
            <Clock size={18} />
            <span>Retards / Absences</span>
          </button>

          <button className="px-5 py-2.5 bg-slate-800/50 border border-slate-700 rounded-xl flex items-center gap-2 text-white hover:bg-slate-700/50 transition text-sm">
            <Location size={18} />
            <span>Localisation</span>
          </button>

          <button className="px-5 py-2.5 bg-slate-800/50 border border-slate-700 rounded-xl flex items-center gap-2 text-white hover:bg-slate-700/50 transition text-sm">
            <Setting2 size={18} />
            <span>Paramètres</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-8 mb-8">
        {["Vue d’ensemble", "Activité"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`pb-3 font-medium transition relative text-base ${
              activeTab === tab ? "text-yellow-500" : "text-gray-400 hover:text-white"
            }`}
          >
            {tab}
            {activeTab === tab && (
              <motion.div
                layoutId="activeTab"
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-yellow-500"
              />
            )}
          </button>
        ))}
      </div>
    </div>
    </div>

    {/* Stats Card */}
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-3xl p-8 shadow-xl mb-8 mx-8 -mt-20 z-20 relative"
    >
      <div className="flex items-center gap-4 mb-8">
        <div className="w-14 h-14 bg-blue-500 rounded-full flex items-center justify-center text-2xl">
          📊
        </div>

        <div>
          <h2 className="text-2xl font-bold text-gray-900">Aujourd’hui, 27 Mars 2023</h2>
          <p className="text-sm text-gray-500">
            Données en temps réel |{" "}
            <span className="text-orange-500 font-medium cursor-pointer">Voir les statistiques →</span>
          </p>
        </div>
      </div>

      <div className="grid grid-cols-5 gap-6">
        {stats.map((stat, index) => (
          <div key={index} className="flex flex-col border p-4 rounded-md border-slate-200">
            <div className="text-xs text-gray-500 mb-3 font-medium">{stat.label}</div>

            <div className="flex items-center gap-3">
              <span className="text-4xl font-bold text-gray-900">{stat.value}</span>
              <div
                className={`w-7 h-7 rounded-md flex items-center justify-center text-base ${stat.bg}`}
              >
                {stat.icon}
              </div>
            </div>
          </div>
        ))}
      </div>

      
    </motion.div>
<div class="flex gap-6 justify-start items-center mt-4 w-full !mt-3 !gap-0"><div class="w-6 h-full snap-start"></div><a href="https://lottiefiles.com/lottie-creator?utm_source=Workflow&amp;utm_medium=dashboard" class="flex flex-col rounded-lg cursor-pointer pb-1 w-[240px]" target="_blank" rel="noopener noreferrer"><div class="relative flex p-4 transition-all bg-white border border-gray-100 rounded-lg gap-x-4 hover:shadow"><div><div class="flex justify-center items-center w-6 h-6 rounded-md bg-[#000] bg-opacity-90"><svg class="
      flex-shrink-0
      
      
      
      
      
      
      
      w-4 h-4 text-white" width="24" height="24"><use href="#icons-sprite_svg__lottie-thick"></use></svg></div></div><div class="text-left"><div class="flex items-center justify-between mb-1 text-base leading-4"><span class="inline-block">Lottie Creator</span><div class="px-2 py-0.5 text-[10px] font-semibold text-[#20272C] bg-[#ebedef] rounded-full">New</div></div><div class="text-xs leading-4 text-gray-400">Create animations with our intuitive web-based tool.</div></div></div></a><div class="w-6 h-full snap-start"></div><a href="https://meetings.hubspot.com/hairgrove/b2b-team-meeting-calendar?__hstc=35243198.20643ef04fda5ad9336ec6b4a8e7f3e5.1763451477894.1763451477894.1763451477894.1&amp;__hssc=35243198.9.1763451477894&amp;__hsfp=3297137191" class="flex flex-col rounded-lg cursor-pointer pb-1 w-[240px]" target="_blank" rel="noopener noreferrer"><div class="relative flex p-4 transition-all bg-white border border-gray-100 rounded-lg gap-x-4 hover:shadow"><div><div class="flex justify-center items-center w-6 h-6 rounded-md bg-[#FF88EEED] bg-opacity-90"><svg class="
      flex-shrink-0
      
      
      
      
      
      
      
      w-4 h-4 text-[#20272C]" width="24" height="24"><use href="#icons-sprite_svg__calendar"></use></svg></div></div><div class="text-left"><div class="flex items-center justify-between mb-1 text-base leading-4"><span class="inline-block">Talk to an Expert</span></div><div class="text-xs leading-4 text-gray-400">Chat with our team for a free motion audit or training.</div></div></div></a><div class="w-6 h-full snap-start"></div><a href="https://lottiefiles.com/ai?utm_source=Workflow&amp;utm_medium=dashboard" class="flex flex-col rounded-lg cursor-pointer pb-1 w-[240px]" target="_blank" rel="noopener noreferrer"><div class="relative flex p-4 transition-all bg-white border border-gray-100 rounded-lg gap-x-4 hover:shadow"><div><div class="flex justify-center items-center w-6 h-6 rounded-md bg-[#00DDB3] bg-opacity-90"><svg class="
      flex-shrink-0
      
      
      
      
      
      
      
      w-4 h-4 text-[#20272C]" width="24" height="24"><use href="#icons-sprite_svg__sparkles"></use></svg></div></div><div class="text-left"><div class="flex items-center justify-between mb-1 text-base leading-4"><span class="inline-block">AI Tools</span></div><div class="text-xs leading-4 text-gray-400">Turn your ideas or images into crisp, editable vectors with AI.</div></div></div></a><div class="w-6 h-full snap-start"></div><a href="https://lottiefiles.com/plugins/figma?utm_source=Workflow&amp;utm_medium=dashboard" class="flex flex-col rounded-lg cursor-pointer pb-1 w-[240px]" target="_blank" rel="noopener noreferrer"><div class="relative flex p-4 transition-all bg-white border border-gray-100 rounded-lg gap-x-4 hover:shadow"><div><div class="flex justify-center items-center w-6 h-6 rounded-md  bg-opacity-90"><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" width="1em" class="w-full h-full"><path fill="#1ABCFE" d="M12 12a4 4 0 1 1 8 0 4 4 0 0 1-8 0"></path><path fill="#0ACF83" d="M4 20a4 4 0 0 1 4-4h4v4a4 4 0 1 1-8 0"></path><path fill="#FF7262" d="M12 0v8h4a4 4 0 1 0 0-8z"></path><path fill="#F24E1E" d="M4 4a4 4 0 0 0 4 4h4V0H8a4 4 0 0 0-4 4"></path><path fill="#A259FF" d="M4 12a4 4 0 0 0 4 4h4V8H8a4 4 0 0 0-4 4"></path></svg></div></div><div class="text-left"><div class="flex items-center justify-between mb-1 text-base leading-4"><span class="inline-block">Figma</span></div><div class="text-xs leading-4 text-gray-400">Create and insert animations with our Figma plugin.</div></div></div></a><div class="w-6 h-full snap-start"></div><a href="https://lottiefiles.com/plugins/after-effects?utm_source=Workflow&amp;utm_medium=dashboard" class="flex flex-col rounded-lg cursor-pointer pb-1 w-[240px]" target="_blank" rel="noopener noreferrer"><div class="relative flex p-4 transition-all bg-white border border-gray-100 rounded-lg gap-x-4 hover:shadow"><div><div class="flex justify-center items-center w-6 h-6 rounded-md  bg-opacity-90"><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" width="1em" class="w-full h-full"><g clip-path="url(#icon-tool-adobe-after-effects-original_svg__a)"><path fill="#00005B" d="M4.25 0h15.5C22.1 0 24 1.9 24 4.25v15.5C24 22.1 22.1 24 19.75 24H4.25C1.9 24 0 22.1 0 19.75V4.25C0 1.9 1.9 0 4.25 0"></path><path fill="#99F" d="M9.64 14H5.92l-.76 2.36c-.02.09-.1.15-.19.14H3.09c-.11 0-.14-.06-.11-.18L6.2 7.09c.03-.1.06-.19.1-.31.04-.21.06-.43.06-.65-.01-.05.03-.1.08-.11h2.59c.07 0 .12.03.13.08l3.65 10.25c.03.11 0 .16-.1.16h-2.09c-.07.01-.14-.04-.16-.11zM6.5 12.01h2.54c-.06-.21-.14-.46-.23-.72-.09-.27-.18-.56-.27-.86-.1-.31-.19-.61-.29-.92s-.19-.6-.27-.89c-.08-.28-.15-.54-.22-.78h-.02c-.09.43-.2.86-.34 1.29-.15.48-.3.98-.46 1.48-.13.51-.29.98-.44 1.4M18.74 13.08h-3.17c.04.31.14.62.31.89.18.27.43.48.73.6.4.17.84.26 1.28.25.35-.01.7-.04 1.04-.11.31-.04.61-.12.89-.23.05-.04.08-.02.08.08v1.53c0 .04-.01.08-.02.12-.02.03-.04.05-.07.07-.32.14-.65.24-1 .3-.47.09-.94.13-1.42.12-.76 0-1.4-.12-1.92-.35-.49-.21-.92-.54-1.26-.95a3.7 3.7 0 0 1-.69-1.31c-.14-.47-.21-.96-.21-1.46 0-.54.08-1.07.25-1.59.16-.5.41-.96.75-1.37.33-.4.74-.72 1.21-.95s1.03-.31 1.67-.31c.53-.01 1.06.09 1.55.31.41.18.77.45 1.05.8.26.34.47.72.6 1.14.13.4.19.81.19 1.22 0 .24-.01.45-.02.64-.02.19-.03.33-.04.42-.01.07-.07.13-.14.13-.06 0-.17.01-.33.02-.16.02-.35.03-.58.03s-.47-.04-.73-.04m-3.17-1.46h2.11c.26 0 .45 0 .57-.01.08-.01.16-.03.23-.08v-.1a1.324 1.324 0 0 0-1.36-1.29c-.55-.03-1.07.26-1.33.76-.12.23-.19.47-.22.72"></path></g><defs><clipPath id="icon-tool-adobe-after-effects-original_svg__a"><path fill="#fff" d="M0 0h24v24H0z"></path></clipPath></defs></svg></div></div><div class="text-left"><div class="flex items-center justify-between mb-1 text-base leading-4"><span class="inline-block">Adobe After Effects</span></div><div class="text-xs leading-4 text-gray-400">Create stunning animations with our After Effects plugin.</div></div></div></a><div class="w-6 h-full snap-start"></div><a href="https://developers.lottiefiles.com?utm_source=Workflow&amp;utm_medium=dashboard" class="flex flex-col rounded-lg cursor-pointer pb-1 w-[240px]" target="_blank" rel="noopener noreferrer"><div class="relative flex p-4 transition-all bg-white border border-gray-100 rounded-lg gap-x-4 hover:shadow"><div><div class="flex justify-center items-center w-6 h-6 rounded-md bg-[#00DDB3] bg-opacity-90"><svg class="
      flex-shrink-0
      
      
      
      
      
      
      
      w-4 h-4 text-white" width="24" height="24"><use href="#icons-sprite_svg__lottie-thick"></use></svg></div></div><div class="text-left"><div class="flex items-center justify-between mb-1 text-base leading-4"><span class="inline-block">Developer Portal</span></div><div class="text-xs leading-4 text-gray-400">Tooling and documentation for all things Lottie and dotLottie.</div></div></div></a><div class="w-6 h-full snap-start"></div></div>
    {/* Student Attendance Section */}
    <div className="bg-white rounded-3xl p-8 border border-gray-200 shadow-sm mx-8">
      <div className="flex items-start justify-between mb-8">
        <div>
          <h3 className="text-2xl font-bold text-gray-900 mb-1">Présence des étudiants</h3>
          <p className="text-sm text-gray-500">
            Consultez et suivez la présence quotidienne des étudiants.
          </p>
        </div>

        <div className="flex gap-3">
          <button className="px-4 py-2.5 bg-white border border-gray-300 rounded-xl flex items-center gap-2 text-gray-700 text-sm hover:bg-gray-100 transition">
            <Calendar size={18} className="text-gray-600" />
            <span>28 Mars 2023</span>
          </button>

          <button className="px-4 py-2.5 bg-white border border-gray-300 rounded-xl flex items-center gap-2 text-gray-700 text-sm hover:bg-gray-100 transition">
            <ImportSquare size={18} className="text-gray-600" />
            <span>Importer</span>
          </button>

          <button className="px-5 py-2.5 bg-yellow-500 hover:bg-yellow-400 text-black rounded-xl flex items-center gap-2 font-semibold text-sm transition shadow-md shadow-yellow-400/20">
            <ExportSquare size={18} />
            <span>Exporter</span>
          </button>
        </div>
      </div>

      {/* Division Tabs */}
      <div className="flex items-center gap-3 mb-6">
        {divisions.map((division) => (
          <button
            key={division}
            onClick={() => setActiveDivision(division)}
            className={`px-5 py-2.5 rounded-lg font-medium transition text-sm ${
              activeDivision === division
                ? "bg-yellow-500 text-black shadow-md"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200 border border-gray-300"
            }`}
          >
            {division}
          </button>
        ))}
      </div>

      {/* Search Bar */}
      <div className="flex items-center gap-3 mb-6">
        <div className="flex-1 relative">
          <SearchNormal
            size={20}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            placeholder="Rechercher un étudiant..."
            className="w-full bg-white border border-gray-300 rounded-xl pl-12 pr-4 py-3 text-gray-800 placeholder-gray-400 focus:outline-none focus:border-gray-500 text-sm"
          />
        </div>

        <button className="px-5 py-3 bg-white border border-gray-300 rounded-xl flex items-center gap-2 text-gray-700 hover:bg-gray-100 transition text-sm">
          <Filter size={18} className="text-gray-600" />
          <span>Filtres</span>
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl overflow-hidden border border-gray-200">
        <table className="w-full">
          <thead>
            <tr className="text-left text-gray-600 text-xs uppercase tracking-wider bg-gray-100">
              <th className="px-6 py-4 font-medium">ID Étudiant</th>
              <th className="px-6 py-4 font-medium">Étudiant</th>
              <th className="px-6 py-4 font-medium">Date</th>
              <th className="px-6 py-4 font-medium">Classe</th>
              <th className="px-6 py-4 font-medium">Statut</th>
              <th className="px-6 py-4 font-medium">Heure d’arrivée</th>
              <th className="px-6 py-4 font-medium">Heure de sortie</th>
              <th className="px-6 py-4 font-medium">Retard</th>
              <th className="px-6 py-4 font-medium">Localisation</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-200">
            {students.map((student, index) => (
              <motion.tr
                key={student.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="hover:bg-gray-50 transition"
              >
                <td className="px-6 py-5 text-gray-700 text-sm">{student.id}</td>

                <td className="px-6 py-5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-300 to-blue-500 rounded-full flex items-center justify-center text-white font-medium text-sm">
                      {student.name.charAt(0)}
                    </div>

                    <div>
                      <div className="font-medium text-gray-900 text-sm">{student.name}</div>
                      <div className="text-xs text-gray-500">{student.class}</div>
                    </div>
                  </div>
                </td>

                <td className="px-6 py-5 text-gray-700 text-sm">{student.date}</td>

                <td className="px-6 py-5">
                  <span className="px-3 py-1.5 bg-yellow-100 text-yellow-700 rounded-lg text-xs font-medium">
                    {student.class}
                  </span>
                </td>

                <td className="px-6 py-5">
                  <span className="px-3 py-1.5 bg-blue-100 text-blue-700 rounded-lg text-xs font-medium">
                    {student.status}
                  </span>
                </td>

                <td className="px-6 py-5 text-gray-700 text-sm">{student.clockIn}</td>
                <td className="px-6 py-5 text-gray-700 text-sm">{student.clockOut}</td>

                <td className="px-6 py-5 text-gray-500 text-sm">{student.late}</td>

                <td className="px-6 py-5">
                  <button className="flex items-center gap-2 text-yellow-600 hover:text-yellow-500 transition">
                    <Location size={16} />
                    <span className="text-xs font-medium">Voir sur la carte</span>
                  </button>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between mt-6">
        <span className="text-sm text-gray-500">Page 1 sur 300</span>

        <div className="flex gap-2">
          <button className="px-5 py-2.5 bg-white border border-gray-300 rounded-xl text-gray-600 hover:bg-gray-100 transition text-sm">
            Précédent
          </button>

          <button className="px-5 py-2.5 bg-yellow-500 text-black rounded-xl font-medium hover:bg-yellow-400 transition text-sm shadow-sm">
            Suivant
          </button>
        </div>
      </div>
    </div>
  </main>
</div>

  );
}