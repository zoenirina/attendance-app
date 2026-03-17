
'use client'

import { useState } from 'react';
import { 
  SearchNormal1, 
  Notification, 
  ArrowDown2, 
  Home, 
  DocumentText, 
  ClipboardText,
  InfoCircle,
  Calendar,
  Camera,
  User,
  Clock,
  Check,
  CloseSquare,
  Warning2
} from 'iconsax-react';

export default function StudentDashboard() {
  const [activeTab, setActiveTab] = useState('dashboard');

  // Données de l'étudiant
  const studentInfo = {
    name: "Jean Rakoto",
    matricule: "20231234",
    niveau: "Licence 3",
    group: "INFO-L3-A",
    absences: 3,
    retards: 5,
    presences: 42
  };

  // Historique de pointage
  const attendanceHistory = [
    { date: "24 Nov 2025", course: "Programmation Web", heure: "08:00", status: "present", type: "Entrée" },
    { date: "24 Nov 2025", course: "Programmation Web", heure: "10:30", status: "present", type: "Sortie" },
    { date: "23 Nov 2025", course: "Base de données", heure: "14:15", status: "retard", type: "Entrée" },
    { date: "22 Nov 2025", course: "Algorithmique", heure: "09:00", status: "present", type: "Entrée" },
    { date: "21 Nov 2025", course: "Réseaux", heure: "13:00", status: "absent", type: "Absence" },
    { date: "20 Nov 2025", course: "Système", heure: "08:00", status: "present", type: "Entrée" },
  ];

  // Requêtes d'absence
  const absenceRequests = [
    { id: "REQ001", motif: "Maladie", date: "21 Nov 2025", status: "En attente", priority: "high" },
    { id: "REQ002", motif: "Urgence familiale", date: "15 Nov 2025", status: "Approuvée", priority: "medium" },
    { id: "REQ003", motif: "Rendez-vous médical", date: "10 Nov 2025", status: "Rejetée", priority: "low" },
  ];

  // Statistiques
  const stats = [
    { label: "Taux de présence", value: "84%", icon: "📊", color: "from-green-400 to-green-300", change: "+2%" },
    { label: "Heures de cours", value: "156h", icon: "⏰", color: "from-blue-400 to-blue-300", change: "+12h" },
    { label: "Absences", value: studentInfo.absences, icon: "⚠️", color: "from-red-400 to-red-300", change: "-1" },
  ];

  return (
    <div className="min-h-screen bg-[#F6F6F6]">
      {/* Header */}
      <header className="bg-gradient-to-r from-[#38559B] to-[#5075C8] px-6 py-4 shadow-lg">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-md">
              <div className="text-[#38559B] text-2xl font-bold">✓</div>
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">SYSTÈME CHECK</h1>
              <p className="text-xs text-blue-100">Portail Étudiant</p>
            </div>
          </div>

          <div className="flex-1 max-w-md mx-8">
            <div className="relative">
              <SearchNormal1 size="20" className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Rechercher un cours, une absence..."
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border-0 bg-white/90 backdrop-blur focus:outline-none focus:ring-2 focus:ring-white shadow-sm"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button className="relative w-10 h-10 rounded-full bg-white/20 backdrop-blur flex items-center justify-center hover:bg-white/30 transition">
              <Notification size="20" className="text-white" />
              <span className="absolute top-0 right-0 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-semibold">
                2
              </span>
            </button>
            <div className="flex items-center gap-3 bg-white/20 backdrop-blur rounded-full px-3 py-2">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-yellow-400 to-orange-400 flex items-center justify-center text-white font-bold text-sm shadow-md">
                JR
              </div>
              <div className="text-white">
                <div className="font-semibold text-sm">{studentInfo.name}</div>
                <div className="text-xs text-blue-100">{studentInfo.matricule}</div>
              </div>
              <ArrowDown2 size="16" className="text-white" />
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white border-b border-gray-200 px-6 py-3 shadow-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg font-medium transition ${
                activeTab === 'dashboard' 
                  ? 'bg-[#38559B] text-white shadow-md' 
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Home size="20" />
              Tableau de bord
            </button>
            <button 
              onClick={() => setActiveTab('pointage')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg font-medium transition ${
                activeTab === 'pointage' 
                  ? 'bg-[#38559B] text-white shadow-md' 
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Camera size="20" />
              Pointage
            </button>
            <button 
              onClick={() => setActiveTab('historique')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg font-medium transition ${
                activeTab === 'historique' 
                  ? 'bg-[#38559B] text-white shadow-md' 
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <DocumentText size="20" />
              Historique
            </button>
            <button 
              onClick={() => setActiveTab('absences')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg font-medium transition ${
                activeTab === 'absences' 
                  ? 'bg-[#38559B] text-white shadow-md' 
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <ClipboardText size="20" />
              Demandes d'absence
              {absenceRequests.filter(r => r.status === "En attente").length > 0 && (
                <span className="bg-orange-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {absenceRequests.filter(r => r.status === "En attente").length}
                </span>
              )}
            </button>
            <button className="flex items-center gap-2 px-4 py-2.5 text-gray-600 hover:bg-gray-100 rounded-lg font-medium transition">
              <InfoCircle size="20" />
              Aide
            </button>
          </div>

          <button className="px-5 py-2.5 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg font-medium hover:shadow-lg transition-all flex items-center gap-2">
            <ClipboardText size="18" />
            Nouvelle demande
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-3xl font-bold text-gray-800">Bonjour, {studentInfo.name.split(' ')[0]} 👋</h2>
            <p className="text-gray-500 mt-1">{studentInfo.niveau} - {studentInfo.group}</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="bg-white rounded-lg px-4 py-2 shadow-sm border border-gray-200">
              <div className="text-xs text-gray-500">Année académique</div>
              <div className="font-semibold text-gray-800">2024-2025</div>
            </div>
            <div className="bg-white rounded-lg px-4 py-2 shadow-sm border border-gray-200">
              <div className="text-xs text-gray-500">Semestre</div>
              <div className="font-semibold text-gray-800">Semestre 1</div>
            </div>
          </div>
        </div>

        {activeTab === 'dashboard' && (
          <>
            {/* Stats Cards */}
            <div className="grid grid-cols-3 gap-6 mb-8">
              {stats.map((stat, idx) => (
                <div key={idx} className="bg-white rounded-2xl p-6 shadow-md hover:shadow-xl transition-shadow relative overflow-hidden">
                  <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${stat.color} opacity-10 rounded-full -mr-16 -mt-16`}></div>
                  <div className="relative z-10">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-gray-600 font-medium">{stat.label}</span>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        stat.change.startsWith('+') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                      }`}>
                        {stat.change}
                      </span>
                    </div>
                    <div className="flex items-end justify-between">
                      <div className="text-4xl font-bold text-gray-900">{stat.value}</div>
                      <div className="text-5xl">{stat.icon}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-6">
              {/* Info Étudiant */}
              <div className="bg-white rounded-2xl p-6 shadow-md">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-bold text-gray-900">Mes informations</h3>
                  <button className="text-[#38559B] hover:text-[#2a4177] text-sm font-medium">Modifier</button>
                </div>

                <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-100">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-yellow-400 to-orange-400 flex items-center justify-center text-white font-bold text-2xl shadow-lg">
                    JR
                  </div>
                  <div>
                    <div className="font-bold text-lg text-gray-900">{studentInfo.name}</div>
                    <div className="text-gray-500 text-sm">{studentInfo.matricule}</div>
                    <div className="text-[#38559B] text-sm font-medium">{studentInfo.niveau}</div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between py-2">
                    <span className="text-gray-600">Groupe</span>
                    <span className="font-semibold text-gray-900">{studentInfo.group}</span>
                  </div>
                  <div className="flex items-center justify-between py-2">
                    <span className="text-gray-600">Présences</span>
                    <span className="font-semibold text-green-600">{studentInfo.presences}</span>
                  </div>
                  <div className="flex items-center justify-between py-2">
                    <span className="text-gray-600">Retards</span>
                    <span className="font-semibold text-orange-600">{studentInfo.retards}</span>
                  </div>
                  <div className="flex items-center justify-between py-2">
                    <span className="text-gray-600">Absences</span>
                    <span className="font-semibold text-red-600">{studentInfo.absences}</span>
                  </div>
                </div>

                <div className="mt-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-4">
                  <div className="flex items-center gap-3">
                    <div className="text-3xl">🎯</div>
                    <div>
                      <div className="font-semibold text-gray-900 text-sm">Excellent travail !</div>
                      <div className="text-xs text-gray-600">Continuez comme ça 💪</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Pointages récents */}
              <div className="col-span-2 bg-white rounded-2xl p-6 shadow-md">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-bold text-gray-900">Pointages récents</h3>
                  <button 
                    onClick={() => setActiveTab('historique')}
                    className="text-[#38559B] hover:text-[#2a4177] text-sm font-medium"
                  >
                    Voir tout
                  </button>
                </div>

                <div className="space-y-3">
                  {attendanceHistory.slice(0, 5).map((record, idx) => (
                    <div key={idx} className="flex items-center justify-between p-4 hover:bg-gray-50 rounded-lg transition border border-gray-100">
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                          record.status === 'present' ? 'bg-green-100' :
                          record.status === 'retard' ? 'bg-orange-100' :
                          'bg-red-100'
                        }`}>
                          {record.status === 'present' ? <Check size="24" className="text-green-600" /> :
                           record.status === 'retard' ? <Clock size="24" className="text-orange-600" /> :
                           <CloseSquare size="24" className="text-red-600" />}
                        </div>
                        <div>
                          <div className="font-semibold text-gray-900">{record.course}</div>
                          <div className="text-sm text-gray-500">{record.date} • {record.heure}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                          record.status === 'present' ? 'bg-green-100 text-green-700' :
                          record.status === 'retard' ? 'bg-orange-100 text-orange-700' :
                          'bg-red-100 text-red-700'
                        }`}>
                          {record.type}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}

        {activeTab === 'pointage' && (
          <div className="max-w-2xl mx-auto">
            <div className="bg-white rounded-2xl p-8 shadow-md">
              <div className="text-center mb-8">
                <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <Camera className="w-10 h-10 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Pointage par reconnaissance faciale</h3>
                <p className="text-gray-600">Positionnez votre visage dans le cadre pour vous pointer</p>
              </div>

              <div className="relative bg-gray-900 rounded-2xl overflow-hidden mb-6" style={{ aspectRatio: '4/3' }}>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-64 h-80 border-4 border-dashed border-blue-400 rounded-full flex items-center justify-center">
                    <Camera className="w-20 h-20 text-gray-400" />
                  </div>
                </div>
                <div className="absolute top-4 left-4 bg-black/50 backdrop-blur text-white px-3 py-2 rounded-lg text-sm">
                  <Clock size="16" className="inline mr-2" />
                  {new Date().toLocaleTimeString('fr-FR')}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <button className="px-6 py-4 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all">
                  Démarrer le pointage
                </button>
                <button className="px-6 py-4 border-2 border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition">
                  Annuler
                </button>
              </div>

              <div className="mt-6 bg-blue-50 rounded-xl p-4 border border-blue-200">
                <div className="flex items-start gap-3">
                  <InfoCircle size="20" className="text-blue-600 mt-0.5" />
                  <div className="text-sm text-blue-900">
                    <div className="font-semibold mb-1">Instructions :</div>
                    <ul className="space-y-1 text-blue-800">
                      <li>• Assurez-vous d'être dans un endroit bien éclairé</li>
                      <li>• Regardez directement la caméra</li>
                      <li>• Retirez vos lunettes de soleil si vous en portez</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'historique' && (
          <div className="bg-white rounded-2xl p-6 shadow-md">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">Historique de pointage</h3>
              <div className="flex items-center gap-3">
                <button className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                  <Calendar size="18" />
                  Filtrer par date
                </button>
                <button className="px-4 py-2 bg-[#38559B] text-white rounded-lg font-medium hover:bg-[#2a4177]">
                  Exporter
                </button>
              </div>
            </div>

            <table className="w-full">
              <thead>
                <tr className="text-left text-gray-600 text-sm border-b-2 border-gray-200">
                  <th className="pb-3 font-semibold">Date</th>
                  <th className="pb-3 font-semibold">Cours</th>
                  <th className="pb-3 font-semibold">Heure</th>
                  <th className="pb-3 font-semibold">Type</th>
                  <th className="pb-3 font-semibold">Statut</th>
                </tr>
              </thead>
              <tbody>
                {attendanceHistory.map((record, idx) => (
                  <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-4 text-gray-800">{record.date}</td>
                    <td className="py-4">
                      <div className="font-medium text-gray-900">{record.course}</div>
                    </td>
                    <td className="py-4 text-gray-600">{record.heure}</td>
                    <td className="py-4">
                      <span className="text-gray-700">{record.type}</span>
                    </td>
                    <td className="py-4">
                      <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${
                        record.status === 'present' ? 'bg-green-100 text-green-700' :
                        record.status === 'retard' ? 'bg-orange-100 text-orange-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        <span className="w-2 h-2 rounded-full bg-current"></span>
                        {record.status === 'present' ? 'Présent' :
                         record.status === 'retard' ? 'Retard' : 'Absent'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'absences' && (
          <div className="bg-white rounded-2xl p-6 shadow-md">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">Demandes d'absence</h3>
              <button className="px-5 py-2.5 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg font-medium hover:shadow-lg transition">
                + Nouvelle demande
              </button>
            </div>

            <div className="space-y-4">
              {absenceRequests.map((request, idx) => (
                <div key={idx} className="border border-gray-200 rounded-xl p-5 hover:shadow-md transition">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                        request.status === 'En attente' ? 'bg-orange-100' :
                        request.status === 'Approuvée' ? 'bg-green-100' :
                        'bg-red-100'
                      }`}>
                        <Warning2 size="24" className={
                          request.status === 'En attente' ? 'text-orange-600' :
                          request.status === 'Approuvée' ? 'text-green-600' :
                          'text-red-600'
                        } />
                      </div>
                      <div>
                        <div className="font-semibold text-gray-900">{request.motif}</div>
                        <div className="text-sm text-gray-500">ID: {request.id} • {request.date}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`px-4 py-2 rounded-full text-sm font-medium ${
                        request.status === 'En attente' ? 'bg-orange-100 text-orange-700' :
                        request.status === 'Approuvée' ? 'bg-green-100 text-green-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {request.status}
                      </span>
                      <button className="text-gray-400 hover:text-gray-600">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

