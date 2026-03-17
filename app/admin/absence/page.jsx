'use client';
import React, { useState, useEffect, useCallback } from 'react';
import { Search, Calendar, Download, Filter, Users, AlertCircle, CheckCircle, XCircle, Clock, Eye, Edit, Trash2, Plus, Upload, X, FileText, ChevronLeft, ChevronRight } from 'lucide-react';
import SoftBackground from '@/components/SoftBackground';
import { ArrowDown, ArrowDown2, ArrowUp, ArrowUp2 } from 'iconsax-react';

export default function page() {
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [showAddModal, setShowAddModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedAbsence, setSelectedAbsence] = useState(null);
  const itemsPerPage = 8;

  const [absences, setAbsences] = useState([])
  const [totalAbsences, setTotalAbsences] = useState(0);
  const [loading, setLoading] = useState(false);
  const [loadingStats, setLoadingStats] = useState(false);
  const [stats, setStats] = useState({
    totalAbsences: 0,
    absencesJustifiees: 0,
    absencesNonJustifiees: 0,
    absencesAujourdhui: 0
  });

  // fallback sample conforme au nouveau schéma (ABSENCE avec ETUDIANT relation)
  const sampleAbsences = [
    {
      id_absence: 1,
      id_etudiant: 1,
      date_debut_absence: '2025-11-11',
      date_fin_absence: '2025-11-11',
      justification: 'Maladie',
      est_justifie: true,
      remarque: 'Certificat médical fourni',
      photo_justificatif: null,
      etudiant: {
        id_etudiant: 1,
        num_matricule: 'ET001',
        nom: 'Rakoto',
        prenom: 'Jean',
        date_naissance: '2002-05-15',
        email: 'jean.rakoto@ecole.mg',
        cin: 'AA123456',
        telephone: '+261341234567',
        date_inscription: '2023-09-01',
        id_niveau: 1,
        id_parcours: 1,
        photo_reference: null,
        encodage_facial: null
      }
    },
    {
      id_absence: 2,
      id_etudiant: 5,
      date_debut_absence: '2025-11-11',
      date_fin_absence: '2025-11-11',
      justification: null,
      est_justifie: false,
      remarque: 'Absence non pointée',
      photo_justificatif: null,
      etudiant: {
        id_etudiant: 5,
        num_matricule: 'ET005',
        nom: 'Raharison',
        prenom: 'Luc',
        date_naissance: '2003-06-25',
        email: 'luc.raharison@ecole.mg',
        cin: 'CC987654',
        telephone: '+261331122233',
        date_inscription: '2024-09-01',
        id_niveau: 4,
        id_parcours: 2,
        photo_reference: null,
        encodage_facial: null
      }
    }
  ];

  // form state pour création/modif (date_debut_absence/date_fin_absence)
  const [newAbsence, setNewAbsence] = useState({
    id_etudiant: '',
    date_debut_absence: '',
    date_fin_absence: '',
    justification: '',
    est_justifie: false,
    remarque: '',
    photo_justificatif: ''
  });

  // Fetch absences depuis API (avec fallback)
  const fetchAbsences = useCallback(async (signal) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (filterStatus && filterStatus !== 'all') params.append('status', filterStatus);
      params.append('page', currentPage);
      params.append('perPage', itemsPerPage);

      const url = `${process.env.NEXT_PUBLIC_API || ''}/api/absences?${params.toString()}`;
      const res = await fetch(url, { signal });
      await new Promise(r => setTimeout(r, 400)); // simuler loading
      if (!res.ok) throw new Error('API absences indisponible');
      const data = await res.json();
      // attendre format: { absences: [...], total: number }
      setAbsences(data.absences ?? []);
      setTotalAbsences(typeof data.total === 'number' ? data.total : (data.absences ?? []).length);
    } catch (err) {
      console.warn('fetchAbsences failed, use sample', err);
      // filtration côté client sur sample
      const filtered = sampleAbsences.filter(a => {
        const e = a.etudiant || {};
        const matchesSearch = !searchTerm ||
          e.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
          e.prenom.toLowerCase().includes(searchTerm.toLowerCase()) ||
          e.num_matricule.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = filterStatus === 'all' ||
          (filterStatus === 'justified' && a.est_justifie) ||
          (filterStatus === 'unjustified' && !a.est_justifie);
        return matchesSearch && matchesStatus;
      });
      const total = filtered.length;
      const start = (currentPage - 1) * itemsPerPage;
      const pageItems = filtered.slice(start, start + itemsPerPage);
      await new Promise(r => setTimeout(r, 200));
      setAbsences(pageItems);
      setTotalAbsences(total);
    } finally {
      setLoading(false);
    }
  }, [searchTerm, filterStatus, currentPage]);

  // Fetch stats
  const fetchStats = useCallback(async (signal) => {
    setLoadingStats(true);
    try {
      const url = `${process.env.NEXT_PUBLIC_API || ''}/api/absences/stats`;
      const res = await fetch(url, { signal });
      await new Promise(r => setTimeout(r, 300));
      if (!res.ok) throw new Error('API stats indisponible');
      const data = await res.json();
      // attendre format : { totalAbsences, absencesJustifiees, absencesNonJustifiees, absencesAujourdhui }
      setStats({
        totalAbsences: data.totalAbsences ?? 0,
        absencesJustifiees: data.absencesJustifiees ?? 0,
        absencesNonJustifiees: data.absencesNonJustifiees ?? 0,
        absencesAujourdhui: data.absencesAujourdhui ?? 0
      });
    } catch (err) {
      console.warn('fetchStats failed, compute from sample', err);
      const all = sampleAbsences;
      const total = all.length;
      const just = all.filter(a => a.est_justifie).length;
      const notJust = total - just;
      const todayISO = new Date().toISOString().slice(0,10);
      const todayCount = all.filter(a => a.date_debut_absence === todayISO || a.date_fin_absence === todayISO).length;
      await new Promise(r => setTimeout(r, 150));
      setStats({
        totalAbsences: total,
        absencesJustifiees: just,
        absencesNonJustifiees: notJust,
        absencesAujourdhui: todayCount
      });
    } finally {
      setLoadingStats(false);
    }
  }, []);

  useEffect(() => {
    const ctrl = new AbortController();
    fetchAbsences(ctrl.signal);
    fetchStats(ctrl.signal);
    return () => ctrl.abort();
  }, [fetchAbsences, fetchStats]);

  // API create absence
  const createAbsence = async (payload) => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API || ''}/api/absences`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Impossible de créer');
      const created = await res.json();
      // soit refetch, soit ajouter localement
      setAbsences(prev => [created, ...prev]);
      setTotalAbsences(prev => prev + 1);
      fetchStats(new AbortController().signal).catch(()=>{});
      return created;
    } catch (err) {
      console.warn('createAbsence failed, add local', err);
      const local = {
        id_absence: Math.floor(Math.random() * 1000000),
        ...payload,
        etudiant: payload.etudiant || { id_etudiant: payload.id_etudiant, num_matricule: payload.num_matricule, nom: payload.nom, prenom: payload.prenom }
      };
      setAbsences(prev => [local, ...prev]);
      setTotalAbsences(prev => prev + 1);
      return local;
    }
  };

  // API update absence
  const updateAbsence = async (id, payload) => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API || ''}/api/absences/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Impossible de mettre à jour');
      const updated = await res.json();
      setAbsences(prev => prev.map(a => a.id_absence === id ? updated : a));
      fetchStats(new AbortController().signal).catch(()=>{});
      return updated;
    } catch (err) {
      console.warn('updateAbsence failed, update local', err);
      setAbsences(prev => prev.map(a => a.id_absence === id ? {...a, ...payload} : a));
      return { id_absence: id, ...payload };
    }
  };

  // API delete absence
  const deleteAbsence = async (id) => {
    if (!confirm('Supprimer cette absence ?')) return;
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API || ''}/api/absences/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Impossible de supprimer');
      setAbsences(prev => prev.filter(a => a.id_absence !== id));
      setTotalAbsences(prev => Math.max(0, prev - 1));
      fetchStats(new AbortController().signal).catch(()=>{});
    } catch (err) {
      console.warn('deleteAbsence failed, remove local', err);
      setAbsences(prev => prev.filter(a => a.id_absence !== id));
      setTotalAbsences(prev => Math.max(0, prev - 1));
    }
  };

  // validation (marquer justifiée)
  const validateAbsence = async (id) => {
    const target = absences.find(a => a.id_absence === id);
    if (!target) return;
    const payload = { ...target, est_justifie: true };
    await updateAbsence(id, payload);
    setAbsences(prev => prev.map(a => a.id_absence === id ? {...a, est_justifie: true} : a));
  };

  // Pagination & filtered
  const filteredData = absences.filter(a => {
    const e = a.etudiant || {};
    const matchesSearch = !searchTerm ||
      e.nom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.prenom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.num_matricule?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' ||
      (filterStatus === 'justified' && a.est_justifie) ||
      (filterStatus === 'unjustified' && !a.est_justifie);
    return matchesSearch && matchesFilter;
  });
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedData = filteredData.slice(startIndex, startIndex + itemsPerPage);

  const handleAddAbsence = async () => {
    // construire payload minimal attendu par l'API
    const payload = {
      id_etudiant: newAbsence.id_etudiant,
      date_debut_absence: newAbsence.date_debut_absence,
      date_fin_absence: newAbsence.date_fin_absence || newAbsence.date_debut_absence,
      justification: newAbsence.justification,
      est_justifie: newAbsence.est_justifie,
      remarque: newAbsence.remarque,
      photo_justificatif: newAbsence.photo_justificatif || null
    };
    await createAbsence(payload);
    setShowAddModal(false);
    setNewAbsence({
      id_etudiant: '',
      date_debut_absence: '',
      date_fin_absence: '',
      justification: '',
      est_justifie: false,
      remarque: '',
      photo_justificatif: ''
    });
  };

  return (
    <SoftBackground>
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-8 py-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Gestion des Absences</h1>
            <p className="text-sm text-gray-500 mt-1">Suivi des absences (ABSENCE ↔ ETUDIANT)</p>
          </div>
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg border border-gray-200">
              <Calendar className="w-4 h-4" />
              Aujourd'hui
            </button>
            {/* <button onClick={() => { }} className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg border border-gray-200">
              <Download className="w-4 h-4" />
              Exporter
            </button> */}
            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#00B383] hover:bg-[#009970] rounded-lg"
            >
              <Plus className="w-4 h-4" />
              Déclarer une Absence
            </button>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="flex items-center justify-between mt-6">
          <div className="relative max-w-md flex-1">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Rechercher par matricule, nom ou prénom..."
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
              className="w-full pl-9 pr-4 py-2 bg-gray-50 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#00B383] border border-gray-200"
            />
          </div>
          <div className="flex items-center gap-2 ml-4">
            <button
              onClick={() => setFilterStatus('all')}
              className={`px-4 py-2 text-sm font-medium rounded-lg ${filterStatus === 'all' ? 'bg-[#00B383] text-white' : 'bg-white text-gray-700 border border-gray-200'}`}
            >
              Toutes
            </button>
            <button
              onClick={() => setFilterStatus('justified')}
              className={`px-4 py-2 text-sm font-medium rounded-lg ${filterStatus === 'justified' ? 'bg-green-500 text-white' : 'bg-white text-gray-700 border border-gray-200'}`}
            >
              Justifiées
            </button>
            <button
              onClick={() => setFilterStatus('unjustified')}
              className={`px-4 py-2 text-sm font-medium rounded-lg ${filterStatus === 'unjustified' ? 'bg-red-500 text-white' : 'bg-white text-gray-700 border border-gray-200'}`}
            >
              Non justifiées
            </button>
          </div>
        </div>
      </header>
      <TimeDashboard stats={stats} loading={loadingStats} />

      {/* Table */}
      <div className="mx-8 mb-8 mt-6">
        <div className="bg-white rounded-xl border border-gray-200 drop-shadow-xs">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Liste des Absences</h3>
            <p className="text-sm text-gray-500 mt-1">{filteredData.length} absences affichées</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600">#</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600">Matricule</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600">Nom</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600">Prénom</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600">Période</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600">Justification</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600">Remarque</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600">Statut</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {loading ? (
                  <tr><td colSpan={9} className="p-6 text-center text-gray-500">Chargement...</td></tr>
                ) : paginatedData.length === 0 ? (
                  <tr><td colSpan={9} className="p-6 text-center text-gray-500">Aucune absence trouvée.</td></tr>
                ) : (
                  paginatedData.map((absence) => {
                    const e = absence.etudiant || {};
                    return (
                      <tr key={absence.id_absence} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 text-sm font-medium text-gray-900">#{absence.id_absence}</td>
                        <td className="px-6 py-4 text-sm text-gray-700">{e.num_matricule ?? '-'}</td>
                        <td className="px-6 py-4 text-sm text-gray-900">{e.nom ?? '-'}</td>
                        <td className="px-6 py-4 text-sm text-gray-900">{e.prenom ?? '-'}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {absence.date_debut_absence}
                          {absence.date_fin_absence && absence.date_fin_absence !== absence.date_debut_absence ? ` → ${absence.date_fin_absence}` : ''}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">{absence.justification || <span className="text-gray-400 italic">Aucune</span>}</td>
                        <td className="px-6 py-4 text-sm text-gray-600 max-w-xs truncate">{absence.remarque}</td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${absence.est_justifie ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                            {absence.est_justifie ? (<><CheckCircle className="w-3 h-3" />Justifiée</>) : (<><XCircle className="w-3 h-3" />Non justifiée</>)}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            {!absence.est_justifie && (
                              <button onClick={() => validateAbsence(absence.id_absence)} className="p-1.5 hover:bg-green-50 rounded-lg group" title="Valider">
                                <CheckCircle className="w-4 h-4 text-gray-400 group-hover:text-green-600" />
                              </button>
                            )}
                            <button onClick={() => setSelectedAbsence(absence)} className="p-1.5 hover:bg-blue-50 rounded-lg group" title="Voir détails">
                              <Eye className="w-4 h-4 text-gray-400 group-hover:text-blue-600" />
                            </button>
                            <button onClick={() => deleteAbsence(absence.id_absence)} className="p-1.5 hover:bg-red-50 rounded-lg group" title="Supprimer">
                              <Trash2 className="w-4 h-4 text-gray-400 group-hover:text-red-600" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
            <div className="text-sm text-gray-600">Affichage {startIndex + 1} à {Math.min(startIndex + itemsPerPage, filteredData.length)} sur {filteredData.length} absences</div>
            <div className="flex items-center gap-2">
              <button onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))} disabled={currentPage === 1} className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-1">
                {[...Array(Math.max(1, totalPages))].map((_, i) => (
                  <button key={i + 1} onClick={() => setCurrentPage(i + 1)} className={`px-3 py-1 rounded-lg text-sm font-medium ${currentPage === i + 1 ? 'bg-[#00B383] text-white' : 'text-gray-600 hover:bg-gray-50'}`}>
                    {i + 1}
                  </button>
                ))}
              </div>
              <button onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))} disabled={currentPage === totalPages} className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Modal Ajout Absence */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 flex items-center justify-between sticky top-0 bg-white">
              <h2 className="text-xl font-bold text-gray-900">Déclarer une Absence</h2>
              <button onClick={() => setShowAddModal(false)} className="p-2 hover:bg-gray-100 rounded-lg"><X className="w-5 h-5" /></button>
            </div>

            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">ID Étudiant</label>
                  <input type="text" value={newAbsence.id_etudiant} onChange={(e) => setNewAbsence({...newAbsence, id_etudiant: e.target.value})} className="w-full px-4 py-2 border border-gray-300 rounded-lg" placeholder="Ex: 1 ou ET001" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Date début</label>
                  <input type="date" value={newAbsence.date_debut_absence} onChange={(e) => setNewAbsence({...newAbsence, date_debut_absence: e.target.value})} className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Date fin</label>
                  <input type="date" value={newAbsence.date_fin_absence} onChange={(e) => setNewAbsence({...newAbsence, date_fin_absence: e.target.value})} className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Justification</label>
                  <input type="text" value={newAbsence.justification} onChange={(e) => setNewAbsence({...newAbsence, justification: e.target.value})} className="w-full px-4 py-2 border border-gray-300 rounded-lg" placeholder="Motif (optionnel)" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Remarque</label>
                <textarea value={newAbsence.remarque} onChange={(e) => setNewAbsence({...newAbsence, remarque: e.target.value})} rows={3} className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
              </div>

              <div className="flex items-center gap-2">
                <input id="justifie" type="checkbox" checked={newAbsence.est_justifie} onChange={(e) => setNewAbsence({...newAbsence, est_justifie: e.target.checked})} className="w-4 h-4 text-[#00B383] border-gray-300 rounded" />
                <label htmlFor="justifie" className="text-sm font-medium text-gray-700">Marquer comme justifiée</label>
              </div>

              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-[#00B383] transition-colors cursor-pointer">
                <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-600">Télécharger un justificatif (optionnel)</p>
              </div>
            </div>

            <div className="p-6 border-t border-gray-200 flex items-center justify-end gap-3 sticky bottom-0 bg-white">
              <button onClick={() => setShowAddModal(false)} className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg border border-gray-200">Annuler</button>
              <button onClick={handleAddAbsence} className="px-4 py-2 text-sm font-medium text-white bg-[#00B383] hover:bg-[#009970] rounded-lg">Enregistrer l'Absence</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Détails Absence */}
      {selectedAbsence && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full">
            <div className="p-6 border-b border-gray-200 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Détails de l'Absence</h2>
              <button onClick={() => setSelectedAbsence(null)} className="p-2 hover:bg-gray-100 rounded-lg"><X className="w-5 h-5" /></button>
            </div>

            <div className="p-6 space-y-4">
              <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-red-400 to-red-600 flex items-center justify-center text-white text-xl font-bold">
                  {selectedAbsence.etudiant?.prenom?.[0] ?? '?'}{selectedAbsence.etudiant?.nom?.[0] ?? '?'}
                </div>
                <div>
                  <div className="text-lg font-bold text-gray-900">{selectedAbsence.etudiant?.prenom} {selectedAbsence.etudiant?.nom}</div>
                  <div className="text-sm text-gray-500">{selectedAbsence.etudiant?.num_matricule}</div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between py-2 border-b border-gray-100">
                  <span className="text-sm font-medium text-gray-600">Période</span>
                  <span className="text-sm text-gray-900">{selectedAbsence.date_debut_absence}{selectedAbsence.date_fin_absence && selectedAbsence.date_fin_absence !== selectedAbsence.date_debut_absence ? ` → ${selectedAbsence.date_fin_absence}` : ''}</span>
                </div>

                <div className="flex items-center justify-between py-2 border-b border-gray-100">
                  <span className="text-sm font-medium text-gray-600">Justification</span>
                  <span className="text-sm text-gray-900">{selectedAbsence.justification || 'Aucune'}</span>
                </div>

                <div className="flex items-center justify-between py-2 border-b border-gray-100">
                  <span className="text-sm font-medium text-gray-600">Statut</span>
                  <span className={`text-sm px-2 py-1 rounded-full ${selectedAbsence.est_justifie ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{selectedAbsence.est_justifie ? 'Justifiée' : 'Non justifiée'}</span>
                </div>

                <div className="py-2">
                  <span className="text-sm font-medium text-gray-600">Remarque</span>
                  <p className="text-sm text-gray-900 mt-1">{selectedAbsence.remarque || 'Aucune remarque'}</p>
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-gray-200 flex items-center justify-end gap-3">
              <button onClick={() => setSelectedAbsence(null)} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Fermer</button>
            </div>
          </div>
        </div>
      )}
    </SoftBackground>
  );
}



const AnalyticsCard2 = ({ title, value, change, isPositive }) => (
  <div className="p-4 bg-white rounded-lg drop-shadow-xs">
    <div className="text-sm text-gray-500">{title}</div>
    <div className="text-2xl font-bold mt-2">{value}</div>
    {change ? (
      <div className={`mt-2 inline-flex items-center px-2 py-1 text-xs rounded-full ${isPositive ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
        {change}
      </div>
    ) : null}
  </div>
);

const AnalyticsCard = ({ title, value, change, isPositive }) => (
    <div className="flex flex-col items-center">
        <span className="text-3xl font-bold text-gray-900 mb-1">{value}</span>
        <span className="text-sm text-gray-600 mb-2">{title}</span>
        <div 
            className={`flex items-center px-2 py-1 rounded-full text-xs font-semibold ${
                isPositive ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
            }`}
        >
            {isPositive ? (
              <ArrowUp size="24" variant="Linear" className=" text-green-800" />
            ) : (
              <ArrowDown size="24" variant="Linear" className=" text-red-800" />
            )}
            {change}
        </div>
    </div>
);

const TimeSegment = ({ value, label }) => (
  <div className="bg-pr-gray p-4 rounded-xl flex flex-col items-center justify-center w-24 h-24">
    <span className="text-2xl font-semibold text-gray-900">{value}</span>
    <span className="text-xs text-gray-500">{label}</span>
  </div>
);



export const TimeDashboard = ({ stats, loading }) => {
  const [now, setNow] = useState(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setNow(new Date());

    const interval = setInterval(() => {
      setNow(new Date());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // 🔒 Bloque tout tant que le client n’est pas monté
  if (!mounted || !now) return null;

  // ✅ Calcul APRÈS sécurité
  const clockData = {
    hours: String(now.getHours()).padStart(2, "0"),
    minutes: String(now.getMinutes()).padStart(2, "0"),
    seconds: String(now.getSeconds()).padStart(2, "0"),
  };

  return (
    <div className="pt-6 px-8">
      <div className="flex gap-6">
        <div className="flex-1 bg-gradient-to-tr from-white/60 to-white/40 backdrop-blur-sm rounded-xl p-6 border border-[#EFEFEF]">
          <h2 className="text-lg font-semibold mb-4">Chiffres</h2>

          <div className="grid grid-cols-4 gap-4 divide-x divide-gray-100">
            <AnalyticsCard title="Total absences" value={loading ? "..." : stats?.total_absences ?? 0} />
            <AnalyticsCard title="Justifiées" value={loading ? "..." : stats?.justifiees ?? 0} />
            <AnalyticsCard title="Non justifiées" value={loading ? "..." : stats?.non_justifiees ?? 0} isPositive={false} />
            <AnalyticsCard title="Aujourd'hui" value={loading ? "..." : stats?.aujourdhui ?? 0} />
          </div>
        </div>

        <div className="w-1/3 max-w-md bg-white/60 backdrop-blur-sm border p-6 rounded-xl">
          <h2 className="text-lg font-semibold mb-4">Horloge</h2>

          <div className="flex items-center justify-center space-x-3">
            <TimeSegment value={clockData.hours} label="Heures" />
            <span className="text-3xl text-gray-400">:</span>
            <TimeSegment value={clockData.minutes} label="Minutes" />
            <span className="text-3xl text-gray-400">:</span>
            <TimeSegment value={clockData.seconds} label="Secondes" />
          </div>
        </div>
      </div>
    </div>
  );
};


// 'use client';
// import React, { useState } from 'react';
// import { Search, Calendar, Download, Filter, Users, AlertCircle, CheckCircle, XCircle, Clock, Eye, Edit, Trash2, Plus, Upload, X, FileText, ChevronLeft, ChevronRight } from 'lucide-react';
// import SoftBackground from '@/components/SoftBackground';

// export default function page() {
//   const [searchTerm, setSearchTerm] = useState('');
//   const [currentPage, setCurrentPage] = useState(1);
//   const [showAddModal, setShowAddModal] = useState(false);
//   const [filterStatus, setFilterStatus] = useState('all');
//   const [selectedAbsence, setSelectedAbsence] = useState(null);
//   const itemsPerPage = 8;

//   // Données de démonstration
//   const [absences, setAbsences] = useState([
//     {
//       id_absence: 1,
//       id_etudiant: 'ET001',
//       nom: 'Rakoto',
//       prenom: 'Jean',
//       date_absence: '2025-11-11',
//       justification: 'Maladie',
//       est_justifie: true,
//       remarque: 'Certificat médical fourni',
//       type: 'manual'
//     },
//     {
//       id_absence: 2,
//       id_etudiant: 'ET005',
//       nom: 'Raharison',
//       prenom: 'Luc',
//       date_absence: '2025-11-11',
//       justification: null,
//       est_justifie: false,
//       remarque: 'Absence non pointée',
//       type: 'auto'
//     },
//     {
//       id_absence: 3,
//       id_etudiant: 'ET012',
//       nom: 'Rakotondrasoa',
//       prenom: 'Lova',
//       date_absence: '2025-11-10',
//       justification: 'Rendez-vous officiel',
//       est_justifie: true,
//       remarque: 'Convocation administrative',
//       type: 'manual'
//     },
//     {
//       id_absence: 4,
//       id_etudiant: 'ET007',
//       nom: 'Randrianasolo',
//       prenom: 'Tiana',
//       date_absence: '2025-11-10',
//       justification: null,
//       est_justifie: false,
//       remarque: 'Absence non pointée',
//       type: 'auto'
//     },
//     {
//       id_absence: 5,
//       id_etudiant: 'ET003',
//       nom: 'Andriamanalina',
//       prenom: 'Paul',
//       date_absence: '2025-11-09',
//       justification: 'Raisons familiales',
//       est_justifie: true,
//       remarque: 'Décès dans la famille',
//       type: 'manual'
//     },
//     {
//       id_absence: 6,
//       id_etudiant: 'ET009',
//       nom: 'Rabearivelo',
//       prenom: 'Miora',
//       date_absence: '2025-11-09',
//       justification: null,
//       est_justifie: false,
//       remarque: 'Absence non pointée',
//       type: 'auto'
//     }
//   ]);

//   const [newAbsence, setNewAbsence] = useState({
//     id_etudiant: '',
//     nom: '',
//     prenom: '',
//     date_absence: '',
//     justification: '',
//     est_justifie: false,
//     remarque: ''
//   });

//   // Statistiques
//   const stats = {
//     totalAbsences: absences.length,
//     absencesJustifiees: absences.filter(a => a.est_justifie).length,
//     absencesNonJustifiees: absences.filter(a => !a.est_justifie).length,
//     absencesAujourdhui: absences.filter(a => a.date_absence === '2025-11-11').length
//   };

//   // Filtrer les données
//   const filteredData = absences.filter(a => {
//     const matchesSearch = 
//       a.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
//       a.prenom.toLowerCase().includes(searchTerm.toLowerCase()) ||
//       a.id_etudiant.toLowerCase().includes(searchTerm.toLowerCase());
    
//     const matchesFilter = 
//       filterStatus === 'all' ||
//       (filterStatus === 'justified' && a.est_justifie) ||
//       (filterStatus === 'unjustified' && !a.est_justifie) ||
//       (filterStatus === 'auto' && a.type === 'auto') ||
//       (filterStatus === 'manual' && a.type === 'manual');
    
//     return matchesSearch && matchesFilter;
//   });

//   // Pagination
//   const totalPages = Math.ceil(filteredData.length / itemsPerPage);
//   const startIndex = (currentPage - 1) * itemsPerPage;
//   const paginatedData = filteredData.slice(startIndex, startIndex + itemsPerPage);

//   const handleAddAbsence = () => {
//     const absence = {
//       id_absence: absences.length + 1,
//       ...newAbsence,
//       type: 'manual'
//     };
//     setAbsences([...absences, absence]);
//     setShowAddModal(false);
//     setNewAbsence({
//       id_etudiant: '',
//       nom: '',
//       prenom: '',
//       date_absence: '',
//       justification: '',
//       est_justifie: false,
//       remarque: ''
//     });
//   };

//   const handleDeleteAbsence = (id) => {
//     setAbsences(absences.filter(a => a.id_absence !== id));
//   };

//   const handleValidateAbsence = (id) => {
//     setAbsences(absences.map(a => 
//       a.id_absence === id ? {...a, est_justifie: true} : a
//     ));
//   };

//   return (
//     <SoftBackground>
//       <header className="bg-white border-b border-gray-200 px-8 py-5">
//         <div className="flex items-center justify-between">
//           <div>
//             <h1 className="text-2xl font-bold text-gray-900">Gestion des Absences</h1>
//             <p className="text-sm text-gray-500 mt-1">Suivi des absences automatiques et déclarées</p>
//           </div>
//           <div className="flex items-center gap-3">
//             <button className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg border border-gray-200">
//               <Calendar className="w-4 h-4" />
//               Aujourd'hui
//             </button>
//             <button className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg border border-gray-200">
//               <Download className="w-4 h-4" />
//               Exporter
//             </button>
//             <button 
//               onClick={() => setShowAddModal(true)}
//               className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#00B383] hover:bg-[#009970] rounded-lg"
//             >
//               <Plus className="w-4 h-4" />
//               Déclarer une Absence
//             </button>
//           </div>
//         </div>

//         {/* Search and Filters */}
//         <div className="flex items-center justify-between mt-6">
//           <div className="relative max-w-md flex-1">
//             <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
//             <input
//               type="text"
//               placeholder="Rechercher par nom, prénom ou ID étudiant..."
//               value={searchTerm}
//               onChange={(e) => setSearchTerm(e.target.value)}
//               className="w-full pl-9 pr-4 py-2 bg-gray-50 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#00B383] border border-gray-200"
//             />
//           </div>
//           <div className="flex items-center gap-2 ml-4">
//             <button
//               onClick={() => setFilterStatus('all')}
//               className={`px-4 py-2 text-sm font-medium rounded-lg ${
//                 filterStatus === 'all' ? 'bg-[#00B383] text-white' : 'bg-white text-gray-700 border border-gray-200'
//               }`}
//             >
//               Toutes
//             </button>
//             <button
//               onClick={() => setFilterStatus('justified')}
//               className={`px-4 py-2 text-sm font-medium rounded-lg ${
//                 filterStatus === 'justified' ? 'bg-green-500 text-white' : 'bg-white text-gray-700 border border-gray-200'
//               }`}
//             >
//               Justifiées
//             </button>
//             <button
//               onClick={() => setFilterStatus('unjustified')}
//               className={`px-4 py-2 text-sm font-medium rounded-lg ${
//                 filterStatus === 'unjustified' ? 'bg-red-500 text-white' : 'bg-white text-gray-700 border border-gray-200'
//               }`}
//             >
//               Non justifiées
//             </button>
//             <button
//               onClick={() => setFilterStatus('auto')}
//               className={`px-4 py-2 text-sm font-medium rounded-lg ${
//                 filterStatus === 'auto' ? 'bg-orange-500 text-white' : 'bg-white text-gray-700 border border-gray-200'
//               }`}
//             >
//               Automatiques
//             </button>
//           </div>
//         </div>
//       </header>
//       <TimeDashboard />

//       {/* Table */}
//       <div className="mx-8 mb-8">
//         <div className="bg-white rounded-xl border border-gray-200 drop-shadow-xs">
//           <div className="p-6 border-b border-gray-200">
//             <h3 className="text-lg font-semibold text-gray-900">Liste des Absences</h3>
//             <p className="text-sm text-gray-500 mt-1">{filteredData.length} absences enregistrées</p>
//           </div>

//           <div className="overflow-x-auto">
//             <table className="w-full">
//               <thead className="bg-gray-50 border-b border-gray-200">
//                 <tr>
//                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-600">ID</th>
//                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-600">Étudiant</th>
//                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-600">Date</th>
//                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-600">Type</th>
//                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-600">Justification</th>
//                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-600">Remarque</th>
//                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-600">Statut</th>
//                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-600">Actions</th>
//                 </tr>
//               </thead>
//               <tbody className="divide-y divide-gray-200">
//                 {paginatedData.map((absence) => (
//                   <tr key={absence.id_absence} className="hover:bg-gray-50 transition-colors">
//                     <td className="px-6 py-4 text-sm font-medium text-gray-900">
//                       #{absence.id_absence}
//                     </td>
//                     <td className="px-6 py-4">
//                       <div className="flex items-center gap-3">
//                         <div className="w-10 h-10 rounded-full bg-gradient-to-br from-red-400 to-red-600 flex items-center justify-center text-white font-semibold">
//                           {absence.prenom[0]}{absence.nom[0]}
//                         </div>
//                         <div>
//                           <div className="text-sm font-medium text-gray-900">
//                             {absence.prenom} {absence.nom}
//                           </div>
//                           <div className="text-xs text-gray-500">{absence.id_etudiant}</div>
//                         </div>
//                       </div>
//                     </td>
//                     <td className="px-6 py-4 text-sm text-gray-600">
//                       {new Date(absence.date_absence).toLocaleDateString('fr-FR', {
//                         day: '2-digit',
//                         month: 'short',
//                         year: 'numeric'
//                       })}
//                     </td>
//                     <td className="px-6 py-4">
//                       <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${
//                         absence.type === 'auto' 
//                           ? 'bg-orange-100 text-orange-700' 
//                           : 'bg-blue-100 text-blue-700'
//                       }`}>
//                         {absence.type === 'auto' ? 'Automatique' : 'Déclarée'}
//                       </span>
//                     </td>
//                     <td className="px-6 py-4 text-sm text-gray-600">
//                       {absence.justification || <span className="text-gray-400 italic">Aucune</span>}
//                     </td>
//                     <td className="px-6 py-4 text-sm text-gray-600 max-w-xs truncate">
//                       {absence.remarque}
//                     </td>
//                     <td className="px-6 py-4">
//                       <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${
//                         absence.est_justifie 
//                           ? 'bg-green-100 text-green-700' 
//                           : 'bg-red-100 text-red-700'
//                       }`}>
//                         {absence.est_justifie ? (
//                           <>
//                             <CheckCircle className="w-3 h-3" />
//                             Justifiée
//                           </>
//                         ) : (
//                           <>
//                             <XCircle className="w-3 h-3" />
//                             Non justifiée
//                           </>
//                         )}
//                       </span>
//                     </td>
//                     <td className="px-6 py-4">
//                       <div className="flex items-center gap-2">
//                         {!absence.est_justifie && (
//                           <button 
//                             onClick={() => handleValidateAbsence(absence.id_absence)}
//                             className="p-1.5 hover:bg-green-50 rounded-lg transition-colors group"
//                             title="Valider"
//                           >
//                             <CheckCircle className="w-4 h-4 text-gray-400 group-hover:text-green-600" />
//                           </button>
//                         )}
//                         <button 
//                           onClick={() => setSelectedAbsence(absence)}
//                           className="p-1.5 hover:bg-blue-50 rounded-lg transition-colors group"
//                           title="Voir détails"
//                         >
//                           <Eye className="w-4 h-4 text-gray-400 group-hover:text-blue-600" />
//                         </button>
//                         <button 
//                           onClick={() => handleDeleteAbsence(absence.id_absence)}
//                           className="p-1.5 hover:bg-red-50 rounded-lg transition-colors group"
//                           title="Supprimer"
//                         >
//                           <Trash2 className="w-4 h-4 text-gray-400 group-hover:text-red-600" />
//                         </button>
//                       </div>
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>

//           {/* Pagination */}
//           <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
//             <div className="text-sm text-gray-600">
//               Affichage {startIndex + 1} à {Math.min(startIndex + itemsPerPage, filteredData.length)} sur {filteredData.length} absences
//             </div>
//             <div className="flex items-center gap-2">
//               <button
//                 onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
//                 disabled={currentPage === 1}
//                 className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
//               >
//                 <ChevronLeft className="w-4 h-4" />
//               </button>
//               <div className="flex items-center gap-1">
//                 {[...Array(totalPages)].map((_, i) => (
//                   <button
//                     key={i + 1}
//                     onClick={() => setCurrentPage(i + 1)}
//                     className={`px-3 py-1 rounded-lg text-sm font-medium ${
//                       currentPage === i + 1
//                         ? 'bg-[#00B383] text-white'
//                         : 'text-gray-600 hover:bg-gray-50'
//                     }`}
//                   >
//                     {i + 1}
//                   </button>
//                 ))}
//               </div>
//               <button
//                 onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
//                 disabled={currentPage === totalPages}
//                 className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
//               >
//                 <ChevronRight className="w-4 h-4" />
//               </button>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Modal Ajout Absence */}
//       {showAddModal && (
//         <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
//           <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
//             <div className="p-6 border-b border-gray-200 flex items-center justify-between sticky top-0 bg-white">
//               <h2 className="text-xl font-bold text-gray-900">Déclarer une Absence</h2>
//               <button 
//                 onClick={() => setShowAddModal(false)}
//                 className="p-2 hover:bg-gray-100 rounded-lg"
//               >
//                 <X className="w-5 h-5" />
//               </button>
//             </div>
            
//             <div className="p-6 space-y-4">
//               <div className="grid grid-cols-2 gap-4">
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-2">ID Étudiant</label>
//                   <input
//                     type="text"
//                     value={newAbsence.id_etudiant}
//                     onChange={(e) => setNewAbsence({...newAbsence, id_etudiant: e.target.value})}
//                     className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#00B383] focus:border-transparent"
//                     placeholder="Ex: ET001"
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-2">Date d'Absence</label>
//                   <input
//                     type="date"
//                     value={newAbsence.date_absence}
//                     onChange={(e) => setNewAbsence({...newAbsence, date_absence: e.target.value})}
//                     className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#00B383] focus:border-transparent"
//                   />
//                 </div>
//               </div>

//               <div className="grid grid-cols-2 gap-4">
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-2">Nom</label>
//                   <input
//                     type="text"
//                     value={newAbsence.nom}
//                     onChange={(e) => setNewAbsence({...newAbsence, nom: e.target.value})}
//                     className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#00B383] focus:border-transparent"
//                     placeholder="Nom de famille"
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-2">Prénom</label>
//                   <input
//                     type="text"
//                     value={newAbsence.prenom}
//                     onChange={(e) => setNewAbsence({...newAbsence, prenom: e.target.value})}
//                     className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#00B383] focus:border-transparent"
//                     placeholder="Prénom"
//                   />
//                 </div>
//               </div>

//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-2">Justification</label>
//                 <input
//                   type="text"
//                   value={newAbsence.justification}
//                   onChange={(e) => setNewAbsence({...newAbsence, justification: e.target.value})}
//                   className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#00B383] focus:border-transparent"
//                   placeholder="Ex: Maladie, Rendez-vous officiel..."
//                 />
//               </div>

//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-2">Remarque</label>
//                 <textarea
//                   value={newAbsence.remarque}
//                   onChange={(e) => setNewAbsence({...newAbsence, remarque: e.target.value})}
//                   rows={3}
//                   className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#00B383] focus:border-transparent"
//                   placeholder="Informations complémentaires..."
//                 />
//               </div>

//               <div className="flex items-center gap-2">
//                 <input
//                   type="checkbox"
//                   id="justifie"
//                   checked={newAbsence.est_justifie}
//                   onChange={(e) => setNewAbsence({...newAbsence, est_justifie: e.target.checked})}
//                   className="w-4 h-4 text-[#00B383] border-gray-300 rounded focus:ring-[#00B383]"
//                 />
//                 <label htmlFor="justifie" className="text-sm font-medium text-gray-700">
//                   Marquer comme justifiée
//                 </label>
//               </div>

//               <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-[#00B383] transition-colors cursor-pointer">
//                 <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
//                 <p className="text-sm text-gray-600">Cliquez pour télécharger un justificatif</p>
//                 <p className="text-xs text-gray-400 mt-1">PDF, JPG, PNG (Max 5MB)</p>
//               </div>
//             </div>

//             <div className="p-6 border-t border-gray-200 flex items-center justify-end gap-3 sticky bottom-0 bg-white">
//               <button
//                 onClick={() => setShowAddModal(false)}
//                 className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg border border-gray-200"
//               >
//                 Annuler
//               </button>
//               <button
//                 onClick={handleAddAbsence}
//                 className="px-4 py-2 text-sm font-medium text-white bg-[#00B383] hover:bg-[#009970] rounded-lg"
//               >
//                 Enregistrer l'Absence
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* Modal Détails Absence */}
//       {selectedAbsence && (
//         <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
//           <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full">
//             <div className="p-6 border-b border-gray-200 flex items-center justify-between">
//               <h2 className="text-xl font-bold text-gray-900">Détails de l'Absence</h2>
//               <button 
//                 onClick={() => setSelectedAbsence(null)}
//                 className="p-2 hover:bg-gray-100 rounded-lg"
//               >
//                 <X className="w-5 h-5" />
//               </button>
//             </div>
            
//             <div className="p-6 space-y-4">
//               <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
//                 <div className="w-16 h-16 rounded-full bg-gradient-to-br from-red-400 to-red-600 flex items-center justify-center text-white text-xl font-bold">
//                   {selectedAbsence.prenom[0]}{selectedAbsence.nom[0]}
//                 </div>
//                 <div>
//                   <div className="text-lg font-bold text-gray-900">
//                     {selectedAbsence.prenom} {selectedAbsence.nom}
//                   </div>
//                   <div className="text-sm text-gray-500">{selectedAbsence.id_etudiant}</div>
//                 </div>
//               </div>

//               <div className="space-y-3">
//                 <div className="flex items-center justify-between py-2 border-b border-gray-100">
//                   <span className="text-sm font-medium text-gray-600">Date d'absence</span>
//                   <span className="text-sm text-gray-900">
//                     {new Date(selectedAbsence.date_absence).toLocaleDateString('fr-FR', {
//                       day: '2-digit',
//                       month: 'long',
//                       year: 'numeric'
//                     })}
//                   </span>
//                 </div>

//                 <div className="flex items-center justify-between py-2 border-b border-gray-100">
//                   <span className="text-sm font-medium text-gray-600">Type</span>
//                   <span className={`text-sm px-2 py-1 rounded-full ${
//                     selectedAbsence.type === 'auto' 
//                       ? 'bg-orange-100 text-orange-700' 
//                       : 'bg-blue-100 text-blue-700'
//                   }`}>
//                     {selectedAbsence.type === 'auto' ? 'Automatique' : 'Déclarée'}
//                   </span>
//                 </div>

//                 <div className="flex items-center justify-between py-2 border-b border-gray-100">
//                   <span className="text-sm font-medium text-gray-600">Statut</span>
//                   <span className={`text-sm px-2 py-1 rounded-full ${
//                     selectedAbsence.est_justifie 
//                       ? 'bg-green-100 text-green-700'
//                       : 'bg-red-100 text-red-700'
//                   }`}>
//                     {selectedAbsence.est_justifie ? 'Justifiée' : 'Non Justifiée'}
//                   </span> 
//                 </div>

//                 <div className="py-2 border-b border-gray-100">
//                   <span className="text-sm font-medium text-gray-600">Motif</span>
//                   <span className="text-sm text-gray-900">{selectedAbsence.motif || 'Aucun motif fourni'}</span>
//                 </div>
//                 <div className="py-2">
//                   <span className="text-sm font-medium text-gray-600">Remarque</span>
//                   <p className="text-sm text-gray-900 mt-1">{selectedAbsence.remarque || 'Aucune remarque'}</p>
//                 </div>
//               </div>
//             </div>
//             <div className="p-6 border-t border-gray-200 flex items-center justify-end">
//               <button
//                 onClick={() => setSelectedAbsence(null)}
//                 className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
//               >
//                 Fermer
//               </button>
//             </div>
//           </div>
//         </div>
//         )}
//     </SoftBackground>
//   );
// }

// const AnalyticsCard = ({ title, value, change, isPositive }) => (
//     <div className="flex flex-col items-center">
//         <span className="text-3xl font-bold text-gray-900 mb-1">{value}</span>
//         <span className="text-sm text-gray-600 mb-2">{title}</span>
//         <div 
//             className={`flex items-center px-2 py-1 rounded-full text-xs font-semibold ${
//                 isPositive ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
//             }`}
//         >
//             <svg 
//                 className="w-3 h-3 mr-0.5" 
//                 fill="currentColor" 
//                 viewBox="0 0 20 20" 
//                 xmlns="http://www.w3.org/2000/svg"
//             >
//                 {isPositive ? (
//                     <path fillRule="evenodd" d="M14.707 10.293a1 1 0 010 1.414l-5 5a1 1 0 01-1.414 0l-5-5a1 1 0 111.414-1.414L9 13.586l4.293-4.293a1 1 0 011.414 0z" clipRule="evenodd" />
//                 ) : (
//                     <path fillRule="evenodd" d="M5.293 9.707a1 1 0 010-1.414l5-5a1 1 0 011.414 0l5 5a1 1 0 11-1.414 1.414L11 6.414V16a1 1 0 11-2 0V6.414L5.293 9.707z" clipRule="evenodd" />
//                 )}
//             </svg>
//             {change}
//         </div>
//     </div>
// );

// // Composant pour l'affichage du temps (Clock In)
// const TimeSegment = ({ value, label }) => (
//     <div className="bg-pr-gray p-4 rounded-xl flex flex-col items-center justify-center w-24 h-24">
//         <span className="text-4xl font-semibold text-gray-900">{value}</span>
//         <span className="text-xs text-gray-500">{label}</span>
//     </div>
// );

// // Composant principal du Tableau de Bord
// const TimeDashboard = () => {

//     // Données d'analyse
//     const analyticsData = [
//         { title: "Work Schedule", value: "3,540", change: "+5%", isPositive: true },
//         { title: "Logged Time", value: "2,520", change: "+1.2%", isPositive: false },
//         { title: "Paid Time", value: "3,240", change: "+0.3%", isPositive: true },
//         { title: "Overtime", value: "1,540", change: "+1%", isPositive: true },
//     ];

//     // Données d'horloge
//     const clockData = {
//         hours: "06",
//         minutes: "54",
//         seconds: "15",
//     };

//     return (
//         <div className="pt-6 mx-6 ">
//             <div className="flex space-x-6 mx-auto">
//                 <div className="flex-1 bg-white p-6 rounded-xl shadow-lg border border-gray-100 ">
//                     <div className="flex justify-between items-center mb-6">
//                         <h2 className="text-lg font-semibold text-gray-900">Analytics</h2>
//                         <div className="relative">
//                             <select className="appearance-none bg-white border border-gray-300 text-gray-700 py-1.5 pl-3 pr-8 rounded-lg drop-shadow-xs focus:outline-none focus:ring-1 focus:ring-gray-300 focus:border-gray-300 text-sm cursor-pointer">
//                                 <option>Last month</option>
//                                 <option>Last week</option>
//                                 <option>Last year</option>
//                             </select>
//                             <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
//                                 <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
//                             </div>
//                         </div>
//                     </div>
//                     <div className="grid grid-cols-4 gap-4 divide-x divide-gray-100">
//                         {analyticsData.map((data, index) => (
//                             <AnalyticsCard key={index} {...data} />
//                         ))}
//                     </div>
//                 </div>

//                 <div className="w-1/3 max-w-md bg-white p-6 rounded-xl shadow-lg border border-gray-100">
//                     <div className="flex justify-between items-center mb-6">
//                         <h2 className="text-lg font-semibold text-gray-900">Clock in</h2>
//                         <button className="flex items-center px-4 py-2 bg-green-500 text-white font-semibold rounded-lg shadow-md hover:bg-green-600 transition duration-150">
                            
//                             <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H5a3 3 0 01-3-3v-1m12-11V6a3 3 0 00-3-3H5a3 3 0 00-3 3v1"></path></svg>
//                             Clock Out
//                         </button>
//                     </div>
//                     <div className="flex items-center justify-center space-x-2">
//                         <TimeSegment value={clockData.hours} label="Hours" />
//                         <span className="text-4xl font-semibold text-gray-400">:</span>
//                         <TimeSegment value={clockData.minutes} label="Minutes" />
//                         <span className="text-4xl font-semibold text-gray-400">:</span>
//                         <TimeSegment value={clockData.seconds} label="Seconds" />
//                     </div>
//                 </div>

//             </div>
//         </div>
//     );
// };