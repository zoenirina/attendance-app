"use client"
import React, { useState, useEffect } from 'react';
import { Calendar, Clock, Plus, Search, Download, Eye, Trash2, Edit, X, ChevronLeft, ChevronRight, MapPin, Book, User, QrCode, ArrowUp, ArrowDown } from 'lucide-react';

const SoftBackground = ({ children }) => (
  <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100">
    {children}
  </div>
);

const AnalyticsCard = ({ title, value, change, isPositive }) => (
  <div className="flex flex-col items-center">
    <span className="text-3xl font-bold text-gray-900 mb-1">{value}</span>
    <span className="text-sm text-gray-600 mb-2">{title}</span>
    {change && (
      <div className={`flex items-center px-2 py-1 rounded-full text-xs font-semibold ${isPositive ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
        {isPositive ? <ArrowUp className="w-3 h-3 mr-1" /> : <ArrowDown className="w-3 h-3 mr-1" />}
        {change}
      </div>
    )}
  </div>
);

const TimeSegment = ({ value, label }) => (
  <div className="bg-gray-50 p-4 rounded-xl flex flex-col items-center justify-center w-24 h-24">
    <span className="text-2xl font-semibold text-gray-900">{value}</span>
    <span className="text-xs text-gray-500">{label}</span>
  </div>
);

const SeanceDashboard = ({ stats, loading }) => {
  const [clockData, setClockData] = useState({ hours: '00', minutes: '00', seconds: '00' });

  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      setClockData({
        hours: String(now.getHours()).padStart(2, '0'),
        minutes: String(now.getMinutes()).padStart(2, '0'),
        seconds: String(now.getSeconds()).padStart(2, '0')
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const analyticsData = [
    { title: 'Total séances', value: loading ? '...' : (stats.totalSeances ?? 0), change: '', isPositive: true },
    { title: "Aujourd'hui", value: loading ? '...' : (stats.seancesAujourdhui ?? 0), change: '', isPositive: true },
    { title: 'Cette semaine', value: loading ? '...' : (stats.seancesSemaine ?? 0), change: '', isPositive: true },
    { title: 'Professeurs actifs', value: loading ? '...' : (stats.professeursActifs ?? 0), change: '', isPositive: true }
  ];

  return (
    <div className="pt-6 px-8">
      <div className="flex gap-6">
        <div className="flex-1 bg-white p-6 rounded-xl drop-shadow-xs border border-gray-200">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Analytics</h2>
          </div>
          <div className="grid grid-cols-4 gap-4 divide-x divide-gray-100">
            {analyticsData.map((d, i) => (
              <AnalyticsCard key={i} {...d} />
            ))}
          </div>
        </div>

        <div className="w-1/3 max-w-md bg-white p-6 rounded-xl drop-shadow-xs border border-gray-200">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Horloge</h2>
          </div>
          <div className="flex items-center justify-center space-x-3">
            <TimeSegment value={clockData.hours} label="Heures" />
            <span className="text-3xl font-semibold text-gray-400">:</span>
            <TimeSegment value={clockData.minutes} label="Minutes" />
            <span className="text-3xl font-semibold text-gray-400">:</span>
            <TimeSegment value={clockData.seconds} label="Secondes" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default function SeanceManagement () {
  const [seances, setSeances] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingStats, setLoadingStats] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDate, setFilterDate] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedSeance, setSelectedSeance] = useState(null);
  const [stats, setStats] = useState({
    totalSeances: 0,
    seancesAujourdhui: 0,
    seancesSemaine: 0,
    professeursActifs: 0
  });

  const [newSeance, setNewSeance] = useState({
    date_seance: '',
    heure_debut: '',
    heure_fin: '',
    salle: '',
    matiere: '',
    id_professeur: '',
    id_niveau: '',
    id_parcours: ''
  });

  const itemsPerPage = 10;

  // Simuler le chargement des données
  useEffect(() => {
    loadSeances();
    loadStats();
  }, []);

  const loadSeances = () => {
    setLoading(true);
    // Simulation de données
    setTimeout(() => {
      const mockSeances = [
        {
          id_seance: 1,
          date_seance: '2024-12-13',
          heure_debut: '08:00',
          heure_fin: '10:00',
          salle: 'A101',
          matiere: 'Mathématiques',
          id_professeur: 1,
          professeur: { nom: 'HAJARISENA', prenom: '' },
          qr_code: 'QR001',
          id_niveau: 1,
          niveau: { libelle: 'L1' },
          id_parcours: 1,
          parcours: { libelle: 'Informatique' }
        },
        {
          id_seance: 2,
          date_seance: '2024-12-13',
          heure_debut: '10:15',
          heure_fin: '12:15',
          salle: 'B203',
          matiere: 'Physique',
          id_professeur: 2,
          professeur: { nom: 'RALAIVAO', prenom: 'Christian' },
          qr_code: 'QR002',
          id_niveau: 1,
          niveau: { libelle: 'L1' },
          id_parcours: 1,
          parcours: { libelle: 'Informatique' }
        },
        {
          id_seance: 3,
          date_seance: '2024-12-14',
          heure_debut: '14:00',
          heure_fin: '16:00',
          salle: 'C305',
          matiere: 'Programmation Web',
          id_professeur: 3,
          professeur: { nom: 'BERTIN', prenom: 'Olivier' },
          qr_code: 'QR003',
          id_niveau: 2,
          niveau: { libelle: 'L2' },
          id_parcours: 1,
          parcours: { libelle: 'Informatique' }
        }
      ];
      setSeances(mockSeances);
      setLoading(false);
    }, 500);
  };

  const loadStats = () => {
    setLoadingStats(true);
    setTimeout(() => {
      setStats({
        totalSeances: 45,
        seancesAujourdhui: 8,
        seancesSemaine: 35,
        professeursActifs: 12
      });
      setLoadingStats(false);
    }, 300);
  };

  const handleAddSeance = () => {
    const seance = {
      id_seance: seances.length + 1,
      ...newSeance,
      professeur: { nom: 'Nouveau', prenom: 'Prof' },
      niveau: { libelle: 'L1' },
      parcours: { libelle: 'Info' },
      qr_code: `QR${String(seances.length + 1).padStart(3, '0')}`
    };
    setSeances([...seances, seance]);
    setShowAddModal(false);
    setNewSeance({
      date_seance: '',
      heure_debut: '',
      heure_fin: '',
      salle: '',
      matiere: '',
      id_professeur: '',
      id_niveau: '',
      id_parcours: ''
    });
  };

  const handleEditSeance = () => {
    setSeances(seances.map(s => s.id_seance === selectedSeance.id_seance ? { ...selectedSeance } : s));
    setShowEditModal(false);
    setSelectedSeance(null);
  };

  const deleteSeance = (id) => {
    if (confirm('Voulez-vous vraiment supprimer cette séance ?')) {
      setSeances(seances.filter(s => s.id_seance !== id));
    }
  };

  // Filtrage et recherche
  const filteredData = seances.filter(seance => {
    const matchSearch = searchTerm === '' || 
      seance.matiere?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      seance.salle?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      seance.professeur?.nom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      seance.professeur?.prenom?.toLowerCase().includes(searchTerm.toLowerCase());

    const today = new Date().toISOString().split('T')[0];
    const matchDate = filterDate === 'all' ||
      (filterDate === 'today' && seance.date_seance === today) ||
      (filterDate === 'upcoming' && seance.date_seance >= today);

    return matchSearch && matchDate;
  });

  // Pagination
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedData = filteredData.slice(startIndex, startIndex + itemsPerPage);

  return (
    <SoftBackground>
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-8 py-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Gestion des Séances</h1>
            <p className="text-sm text-gray-500 mt-1">Planning et organisation des cours</p>
          </div>
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg border border-gray-200">
              <Calendar className="w-4 h-4" />
              Aujourd'hui
            </button>
            <button className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg border border-gray-200">
              <Download className="w-4 h-4" />
              Exporter
            </button>
            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#00B383] hover:bg-[#009970] rounded-lg"
            >
              <Plus className="w-4 h-4" />
              Nouvelle Séance
            </button>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="flex items-center justify-between mt-6">
          <div className="relative max-w-md flex-1">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Rechercher par matière, salle ou professeur..."
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
              className="w-full pl-9 pr-4 py-2 bg-gray-50 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#00B383] border border-gray-200"
            />
          </div>
          <div className="flex items-center gap-2 ml-4">
            <button
              onClick={() => setFilterDate('all')}
              className={`px-4 py-2 text-sm font-medium rounded-lg ${filterDate === 'all' ? 'bg-[#00B383] text-white' : 'bg-white text-gray-700 border border-gray-200'}`}
            >
              Toutes
            </button>
            <button
              onClick={() => setFilterDate('today')}
              className={`px-4 py-2 text-sm font-medium rounded-lg ${filterDate === 'today' ? 'bg-blue-500 text-white' : 'bg-white text-gray-700 border border-gray-200'}`}
            >
              Aujourd'hui
            </button>
            <button
              onClick={() => setFilterDate('upcoming')}
              className={`px-4 py-2 text-sm font-medium rounded-lg ${filterDate === 'upcoming' ? 'bg-purple-500 text-white' : 'bg-white text-gray-700 border border-gray-200'}`}
            >
              À venir
            </button>
          </div>
        </div>
      </header>

      <SeanceDashboard stats={stats} loading={loadingStats} />

      {/* Table */}
      <div className="mx-8 mb-8 mt-6">
        <div className="bg-white rounded-xl border border-gray-200 drop-shadow-xs">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Liste des Séances</h3>
            <p className="text-sm text-gray-500 mt-1">{filteredData.length} séances affichées</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600">#</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600">Horaire</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600">Matière</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600">Salle</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600">Professeur</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600">Niveau/Parcours</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600">QR Code</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {loading ? (
                  <tr><td colSpan={9} className="p-6 text-center text-gray-500">Chargement...</td></tr>
                ) : paginatedData.length === 0 ? (
                  <tr><td colSpan={9} className="p-6 text-center text-gray-500">Aucune séance trouvée.</td></tr>
                ) : (
                  paginatedData.map((seance) => (
                    <tr key={seance.id_seance} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">#{seance.id_seance}</td>
                      <td className="px-6 py-4 text-sm text-gray-700">{seance.date_seance}</td>
                      <td className="px-6 py-4 text-sm text-gray-700">
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-gray-400" />
                          {seance.heure_debut} - {seance.heure_fin}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">{seance.matiere}</td>
                      <td className="px-6 py-4 text-sm text-gray-700">
                        <div className="flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-gray-400" />
                          {seance.salle}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700">
                        {seance.professeur ? `${seance.professeur.prenom} ${seance.professeur.nom}` : '-'}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700">
                        <div className="flex flex-col gap-1">
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs bg-blue-100 text-blue-700">
                            {seance.niveau?.libelle}
                          </span>
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs bg-purple-100 text-purple-700">
                            {seance.parcours?.libelle}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <QrCode className="w-3 h-3 text-gray-400" />
                          {seance.qr_code}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <button 
                            onClick={() => { setSelectedSeance(seance); setShowEditModal(true); }}
                            className="p-1.5 hover:bg-blue-50 rounded-lg group" 
                            title="Modifier"
                          >
                            <Edit className="w-4 h-4 text-gray-400 group-hover:text-blue-600" />
                          </button>
                          <button 
                            onClick={() => setSelectedSeance(seance)} 
                            className="p-1.5 hover:bg-purple-50 rounded-lg group" 
                            title="Voir détails"
                          >
                            <Eye className="w-4 h-4 text-gray-400 group-hover:text-purple-600" />
                          </button>
                          <button 
                            onClick={() => deleteSeance(seance.id_seance)} 
                            className="p-1.5 hover:bg-red-50 rounded-lg group" 
                            title="Supprimer"
                          >
                            <Trash2 className="w-4 h-4 text-gray-400 group-hover:text-red-600" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
            <div className="text-sm text-gray-600">
              Affichage {startIndex + 1} à {Math.min(startIndex + itemsPerPage, filteredData.length)} sur {filteredData.length} séances
            </div>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))} 
                disabled={currentPage === 1} 
                className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-1">
                {[...Array(Math.max(1, totalPages))].map((_, i) => (
                  <button 
                    key={i + 1} 
                    onClick={() => setCurrentPage(i + 1)} 
                    className={`px-3 py-1 rounded-lg text-sm font-medium ${currentPage === i + 1 ? 'bg-[#00B383] text-white' : 'text-gray-600 hover:bg-gray-50'}`}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
              <button 
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))} 
                disabled={currentPage === totalPages} 
                className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Modal Ajout Séance */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 flex items-center justify-between sticky top-0 bg-white">
              <h2 className="text-xl font-bold text-gray-900">Nouvelle Séance</h2>
              <button onClick={() => setShowAddModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Date de la séance</label>
                  <input 
                    type="date" 
                    value={newSeance.date_seance} 
                    onChange={(e) => setNewSeance({...newSeance, date_seance: e.target.value})} 
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#00B383] focus:border-transparent" 
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Salle</label>
                  <input 
                    type="text" 
                    value={newSeance.salle} 
                    onChange={(e) => setNewSeance({...newSeance, salle: e.target.value})} 
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#00B383] focus:border-transparent" 
                    placeholder="Ex: A101" 
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Heure début</label>
                  <input 
                    type="time" 
                    value={newSeance.heure_debut} 
                    onChange={(e) => setNewSeance({...newSeance, heure_debut: e.target.value})} 
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#00B383] focus:border-transparent" 
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Heure fin</label>
                  <input 
                    type="time" 
                    value={newSeance.heure_fin} 
                    onChange={(e) => setNewSeance({...newSeance, heure_fin: e.target.value})} 
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#00B383] focus:border-transparent" 
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Matière</label>
                <input 
                  type="text" 
                  value={newSeance.matiere} 
                  onChange={(e) => setNewSeance({...newSeance, matiere: e.target.value})} 
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#00B383] focus:border-transparent" 
                  placeholder="Ex: Mathématiques" 
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">ID Professeur</label>
                  <input 
                    type="text" 
                    value={newSeance.id_professeur} 
                    onChange={(e) => setNewSeance({...newSeance, id_professeur: e.target.value})} 
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#00B383] focus:border-transparent" 
                    placeholder="Ex: 1" 
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">ID Niveau</label>
                  <input 
                    type="text" 
                    value={newSeance.id_niveau} 
                    onChange={(e) => setNewSeance({...newSeance, id_niveau: e.target.value})} 
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#00B383] focus:border-transparent" 
                    placeholder="Ex: 1" 
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">ID Parcours</label>
                  <input 
                    type="text" 
                    value={newSeance.id_parcours} 
                    onChange={(e) => setNewSeance({...newSeance, id_parcours: e.target.value})} 
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#00B383] focus:border-transparent" 
                    placeholder="Ex: 1" 
                  />
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-gray-200 flex items-center justify-end gap-3 sticky bottom-0 bg-white">
              <button 
                onClick={() => setShowAddModal(false)} 
                className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg border border-gray-200"
              >
                Annuler
              </button>
              <button 
                onClick={handleAddSeance} 
                className="px-4 py-2 text-sm font-medium text-white bg-[#00B383] hover:bg-[#009970] rounded-lg"
              >
                Créer la Séance
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Modification Séance */}
      {showEditModal && selectedSeance && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 flex items-center justify-between sticky top-0 bg-white">
              <h2 className="text-xl font-bold text-gray-900">Modifier la Séance</h2>
              <button onClick={() => { setShowEditModal(false); setSelectedSeance(null); }} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Date de la séance</label>
                  <input 
                    type="date"
                    value={selectedSeance.date_seance}
                    onChange={(e) => setSelectedSeance({...selectedSeance, date_seance: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#00B383] focus:border-transparent"
                    />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Salle</label> 
                    <input
                    type="text"
                    value={selectedSeance.salle}
                    onChange={(e) => setSelectedSeance({...selectedSeance, salle: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#00B383] focus:border-transparent"
                    />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Heure début</label>
                  <input
                    type="time"
                    value={selectedSeance.heure_debut}
                    onChange={(e) => setSelectedSeance({...selectedSeance, heure_debut: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#00B383] focus:border-transparent"
                    />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Heure fin</label>
                  <input
                    type="time"
                    value={selectedSeance.heure_fin}
                    onChange={(e) => setSelectedSeance({...selectedSeance, heure_fin: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#00B383] focus:border-transparent"
                    />
                </div>  
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Matière</label>
                <input
                    type="text"
                    value={selectedSeance.matiere}
                    onChange={(e) => setSelectedSeance({...selectedSeance, matiere: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#00B383] focus:border-transparent"
                    />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">ID Professeur</label>
                  <input
                    type="text"
                    value={selectedSeance.id_professeur}
                    onChange={(e) => setSelectedSeance({...selectedSeance, id_professeur: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#00B383] focus:border-transparent"
                    />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">ID Niveau</label>
                  <input
                  type='text'
                  value={selectedSeance.id_niveau}
                  onChange={(e) => setSelectedSeance({...selectedSeance, id_niveau: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#00B383] focus:border-transparent"
                  />
                </div>

                {/*  manquant */}

              </div>
              </div>

              </div>
              </div>
      )
    }
    </SoftBackground>
  )}


                  