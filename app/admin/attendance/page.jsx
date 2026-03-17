'use client'
import React, { useState, useEffect, useCallback } from 'react';
import { 
  Search, Filter, Download, Upload, Plus, Eye, Edit, Trash2, 
  X, Calendar, Clock, User, Users, CheckCircle, XCircle, 
  AlertCircle, MapPin, ChevronLeft, ChevronRight, FileText
} from 'lucide-react';
import SoftBackground from '@/components/SoftBackground';
import CreateAbsence from '@/app/student/absence/create/page';
import { startOfWeek, endOfWeek, startOfMonth, endOfMonth, format } from "date-fns"
import { toast } from 'sonner';
import {fr} from "date-fns/locale/fr";
import { AbsenceDetailsDialog } from '@/components/absence-detail-dialog';
import { TimeDashboard } from '../absence/page';
import AbsenceRepartitionChart from '@/components/absence-repartition-chart';
import AbsenceEvolutionChart from '@/components/absence-evolution-chart';
  
export default function AttendanceManagement() {

  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('create');
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [classes, setClasses] = useState([]);
  const [selectedRows, setSelectedRows] = useState([]); // ids sélectionnés
const [selectAll, setSelectAll] = useState(false);

  const itemsPerPage = 10;

  // --- données & loading ---
  const [pointages, setPointages] = useState([]); // liste renvoyée par l'API (POINTAGE join ETUDIANT/SEANCE/CAMERA)
  const [totalPointages, setTotalPointages] = useState(0);
  const [loadingPointages, setLoadingPointages] = useState(false);
  const [loadingStats, setLoadingStats] = useState(false);
  const [stats, setStats] = useState({ total: 0, present: 0, absent: 0, late: 0 });


  const [filters, setFilters] = useState({
  student_id: "",
  matricule: "",
  classe_id: "",
  from: "",
  to: "",
  period: "month", // today | week | month | custom
  status: "tous", // justifiee | non_justifiee | tous
})


const [pagination, setPagination] = useState({
  page: 1,
  perPage: 20,
  total: 0,
  lastPage: 1,
});

  // --- export en "Excel" (CSV compatible Excel) ---
  const escapeCSV = (value) => {
    if (value === null || value === undefined) return '';
    const str = String(value);
    if (str.includes('"') || str.includes(',') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  }

  const toggleRow = (id) => {
  setSelectedRows(prev =>
    prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
  );
};

const toggleAll = () => {
  if (selectAll) {
    setSelectedRows([]);
  } else {
    setSelectedRows(pointages.map(p => p.id));
  }
  setSelectAll(!selectAll);
};


  const exportToExcel = () => {
    // exporte l'intégralité des pointages actuellement chargés (peut être adapté pour tout le dataset)
    const headers = [
      'id_pointage', 'matricule', 'nom', 'prenom', 'date_naissance', 'email', 'cin', 'telephone',
      'date_inscription', 'id_niveau', 'id_parcours',
      'heure_arrivee', 'statut', 'confiance', 'qr_scane', 'camera_nom', 'camera_emplacement',
      'seance_id', 'seance_matiere', 'seance_salle', 'seance_date'
    ];
    const rows = pointages.map(p => {
      const e = p.etudiant || {};
      const c = p.camera || {};
      const s = p.seance || {};
      return [
        p.id_pointage,
        e.num_matricule,
        e.nom,
        e.prenom,
        e.date_naissance,
        e.email,
        e.cin,
        e.telephone,
        e.date_inscription,
        e.id_niveau,
        e.id_parcours,
        p.heure_arrivee,
        p.statut,
        p.confiance,
        p.qr_scane ? 'Oui' : 'Non',
        c.nom_camera,
        c.emplacement,
        s.id_seance,
        s.matiere,
        s.salle,
        s.date_seance
      ];
    });

    const csvContent = [
      headers.join(','),
      ...rows.map(r => r.map(escapeCSV).join(','))
    ].join('\r\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pointages_export_${new Date().toISOString().slice(0,10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  // --- UI helpers & pagination ---
const totalPages = pagination.lastPage;
const startIndex = (pagination.page - 1) * pagination.perPage

  const handleOpenModal = (mode, record = null) => {
    setModalMode(mode);
    setSelectedRecord(record);
    setShowModal(true);
  };
  const handleCloseModal = () => { setShowModal(false); setSelectedRecord(null); };

  const handleSubmit = (e) => { e.preventDefault(); handleCloseModal(); };
  const handleDelete = (id) => { if (confirm("Supprimer cet enregistrement ?")) { setPointages(prev => prev.filter(p => p.id_pointage !== id)); setTotalPointages(prev => Math.max(0, prev -1)); } };

  // --- classes sample for filter (id_niveau strings possible) ---
useEffect(() => {
		fetch(`${process.env.NEXT_PUBLIC_API}/classes`)
			.then(res => res.json())
			.then(data => setClasses(data.data || []))
			.catch(err => {console.error('Erreur chargement classes:', err)});
	}, []);

  useEffect(() => {
  fetchPointages(filters)
}, [filters.status, pagination.page, pagination.perPage]);


const applyPeriod = (period) => {
  const today = new Date();
  let from = "";
  let to = "";

  switch (period) {
    case "today":
      from = to = format(today, "yyyy-MM-dd");
      break;

    case "week":
      from = format(startOfWeek(today, { weekStartsOn: 1 }), "yyyy-MM-dd");
      to = format(endOfWeek(today, { weekStartsOn: 1 }), "yyyy-MM-dd");
      break;

    case "month":
      from = format(startOfMonth(today), "yyyy-MM-dd");
      to = format(endOfMonth(today), "yyyy-MM-dd");
      break;
  }

  setFilters(prev => ({
    ...prev,
    period,
    from: from,
    to: to,
  }));

  setCurrentPage(1);
};


const handleSearch = () => {
  setPagination(p => ({ ...p, page: 1 }));

  fetchPointages({
    ...filters,
    page: 1,
    perPage: pagination.perPage,
  });
};


const fetchPointages = async (params = {}) => {
  try {
    setLoadingPointages(true);

    const query = new URLSearchParams({
      ...params,
      page: pagination.page,
      per_page: pagination.perPage,
    }).toString();

    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API}/absences/all?${query}`
    );

    const json = await res.json();

    setPointages(json.data)
    setStats(json.stats || { total: 0, present: 0, absent: 0, late: 0 })
    setPagination(p => ({
      ...p,
      total: json.pagination?.total || 0,
      lastPage: json.pagination?.last_page,
      page: json.pagination?.current_page,
    }));
  } catch (e) {
    toast.error("Erreur chargement des absences");
  } finally {
    setLoadingPointages(false);
  }
};


function formatDate(dateInput, pattern = " dd MMM yyyy  HH:mm") {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  return format(date, pattern, { locale: fr });
}

const formatTime = (time) => {
  if (!time) return "-";
  return time.slice(0, 5); // HH:mm
};

const updateStatusAbsentToPresent = async () => {
  if (selectedRows.length === 0) {
    toast.error("Aucune ligne sélectionnée");
    return;
  }

  try {
    await fetch(`${process.env.NEXT_PUBLIC_API}/attendances/mark-present`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        ids: selectedRows
      }),
    });

    toast.success("Statut mis à jour : Présent");

    // refresh data
    fetchPointages(filters);

    // reset selection
    setSelectedRows([]);
    setSelectAll(false);

  } catch (e) {
    toast.error("Erreur lors de la mise à jour");
  }
};


  return (
    <SoftBackground>
      <header className="bg-white border-b border-gray-200 px-8 py-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Gestion de Pointage</h1>
            <p className="text-sm text-gray-500 mt-1">Suivi et gestion des présences (POINTAGE ↔ ETUDIANT / SEANCE / CAMERA)</p>
          </div>
          <div className="flex items-center gap-3">
            {/* <button onClick={exportToExcel} className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg border border-gray-200">
              <Download className="w-4 h-4" />
              Exporter (Excel)
            </button> */}
            <button onClick={() => handleOpenModal('create')} className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#00B383] hover:bg-[#009970] rounded-lg">
              <Plus className="w-4 h-4" />
              Nouveau Pointage
            </button>
          </div>
        </div>

        <div className="mt-6 space-y-4">
          <div className="flex items-center gap-4">
            <input
            className='input'
              type="text"
              placeholder="Rechercher par matricule"
              value={filters.matricule}
              onChange={(e) =>
                setFilters(f => ({ ...f, matricule: e.target.value }))
              }
            />

            <select
            className="px-4 py-2 text-sm font-medium text-gray-700
                      bg-white border border-gray-200 rounded-lg"
              value={filters.classe_id}
              onChange={(e) =>
                setFilters(f => ({ ...f, classe_id: e.target.value }))
              }
            >
              <option value="">Toutes les classes</option>
              {classes.map((cls, k) => (
                <option key={k} value={cls.id}>{cls.libelle}</option>
              ))}
            </select>
            <select
            value={filters.period}
            onChange={(e) => {
              const value = e.target.value;

              if (value === "custom") {
                setFilters(f => ({
                  ...f,
                  period: "custom",
                  from: "",
                  to: "",
                }));
              } else {
                applyPeriod(value);
              }
            }}
            className="px-4 py-2 text-sm font-medium text-gray-700
                      bg-white border border-gray-200 rounded-lg"
          >
            <option value="today">Aujourd’hui</option>
            <option value="week">Cette semaine</option>
            <option value="month">Ce mois</option>
            <option value="custom">Personnalisé</option>
          </select>
            {filters.period === "custom" && (
              <div className="flex items-center gap-2">
                <input
                  type="date"
                  value={filters.from}
                  onChange={(e) =>
                    setFilters(f => ({ ...f, from: e.target.value }))
                  }
                  className="px-3 py-2 text-sm border border-gray-200 rounded-lg"
                />

                <span className="text-gray-500 text-sm">à</span>

                <input
                  type="date"
                  value={filters.to}
                  onChange={(e) =>
                    setFilters(f => ({ ...f, to: e.target.value }))
                  }
                  className="px-3 py-2 text-sm border border-gray-200 rounded-lg"
                />
              </div>
            )}


            <button
          onClick={handleSearch}
          className="flex items-center gap-2 px-5 py-2 text-sm font-medium
                    text-white bg-[#00B383] hover:bg-[#009970] rounded-lg"
        >
          Rechercher
        </button>


         

          </div>
        </div>
      


<div className="flex justify-between items-center">
  <ul className="flex gap-6 items-center mt-4">
    {[
      { key: "tous", label: "Tous" },
      { key: "justifiee", label: "Justifiée" },
      { key: "non_justifiee", label: "Non Justifiée" },
    ].map(item => (
      <li
        key={item.key}
        onClick={() =>
          setFilters(f => ({ ...f, status: item.key }))
        }
        className={`cursor-pointer font-medium
          ${filters.status === item.key
            ? "text-[#00B383] border-b-2 border-[#00B383]"
            : "text-gray-500 hover:text-gray-700"
          }`}
      >
        {item.label}
      </li>
    ))}
  </ul>
  <select
      value={pagination.perPage}
      onChange={(e) => {
        setPagination(p => ({
          ...p,
          perPage: Number(e.target.value),
          page: 1,
        }));
      }}
      className="px-4 py-2 text-sm border border-gray-200 rounded-lg"
    >
      {[20, 30, 50].map(n => (
        <option key={n} value={n}>
          {n} / page
        </option>
      ))}
    </select>
</div>



      </header>

<TimeDashboard stats={stats} loading={loadingStats} />
      {/* <div className="flex gap-x-6 justify-between items-center mt-6 w-full px-8">
        <div className="flex w-full rounded-lg bg-white/60 backdrop-blur-sm border border-[#EFEFEF] py-4">
          <div className="flex w-full divide-x divide-[#EFEFEF]">
            <div className="flex items-top gap-3 w-full px-4">
              <div className="flex justify-center items-center size-9 rounded-md p-px bg-gradient-to-br from-blue-200 to-blue-300">
                <div className="flex justify-center items-center size-full rounded-md bg-gradient-to-br from-blue-50 via-white to-blue-50">
                  <Users className="size-4 text-blue-400" />
                </div>
              </div>
              <div className="text-left">
                <div className="text-base text-[#121411] font-semibold">Total Absence</div>
                <div className="text-gray-600 text-sm">{loadingStats ? '...' : stats.total}</div>
              </div>
            </div>

            <div className="flex items-top gap-3 w-full px-4">
              <div className="flex justify-center items-center size-9 rounded-md p-px bg-gradient-to-br from-green-200 to-emerald-300">
                <div className="flex justify-center items-center size-full rounded-md bg-gradient-to-br from-green-50 via-white to-green-50">
                  <CheckCircle className="size-4 text-green-400" />
                </div>
              </div>
              <div className="text-left">
                <div className="text-base text-[#121411] font-semibold">Absence justifiée</div>
                <div className="text-gray-600 text-sm">{loadingStats ? '...' : stats.present}</div>
              </div>
            </div>

            <div className="flex items-top gap-3 w-full px-4">
              <div className="flex justify-center items-center size-9 rounded-md p-px bg-gradient-to-br from-red-200 to-rose-300">
                <div className="flex justify-center items-center size-full rounded-md bg-gradient-to-br from-red-50 via-white to-red-50">
                  <XCircle className="size-4 text-red-400" />
                </div>
              </div>
              <div className="text-left">
                <div className="text-base text-[#121411] font-semibold">Absence Non Justifiée</div>
                <div className="text-gray-600 text-sm">{loadingStats ? '...' : stats.absent}</div>
              </div>
            </div>

            <div className="flex items-top gap-3 w-full px-4">
              <div className="flex justify-center items-center size-9 rounded-md p-px bg-gradient-to-br from-orange-200 to-amber-300">
                <div className="flex justify-center items-center size-full rounded-md bg-gradient-to-br from-orange-50 via-white to-orange-50">
                  <AlertCircle className="size-4 text-orange-400" />
                </div>
              </div>
              <div className="text-left">
                <div className="text-base text-[#121411] font-semibold">Aujourd'hui</div>
                <div className="text-gray-600 text-sm">{loadingStats ? '...' : stats.late}</div>
              </div>
            </div>
          </div>
        </div>
      </div> */}

      <section className="px-8 mt-8 mb-8">
        <div className="rounded-2xl overflow-hidden border border-gray-200 bg-white ">
          <div className="p-6 border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Historique de Pointage</h3>
            <p className="text-sm text-gray-500 mt-1">{pointages?.length || 0} enregistrements trouvés</p>
          </div>

          {selectedRows?.length > 0 && ( 
            <div className="flex items-center justify-between gap-3 px-6 mb-6">
              <div>
                {selectedRows?.length} lignes selectionnées
              </div>
              <button
                onClick={updateStatusAbsentToPresent}
                disabled={selectedRows.length === 0}
                className="px-4 py-2 rounded-lg text-sm font-semibold
                          bg-green-600 text-white
                          hover:bg-green-700
                          disabled:opacity-40 disabled:cursor-not-allowed
                          transition"
              >
                Marquer Présent
              </button>
            </div>
          )}
          <div className="w-full overflow-x-auto">
            <table className="w-full min-w-max">
              <thead>
                <tr className="text-left text-gray-600 text-xs uppercase tracking-wider bg-[#f6f6f6]">
                  
                  {/* checkbox all */}
                  <th className="px-4 py-3">
                    <input
                      type="checkbox"
                      checked={selectAll}
                      onChange={toggleAll}
                      className="w-3.5 h-3.5 accent-green-600"
                    />
                  </th>

                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Étudiant</th>
                  <th className="px-4 py-3 font-medium">Classe</th>
                  <th className="px-4 py-3 font-medium">Séance</th>
                  <th className="px-4 py-3 font-medium">Professeur</th>
                  <th className="px-4 py-3 font-medium">Statut</th>
                  <th className="px-4 py-3 font-medium">Actions</th>
                    </tr>
                </thead>


              <tbody className="divide-y divide-gray-200">
                {loadingPointages ? (
                  <tr><td colSpan={13} className="p-6 text-center text-gray-500">Chargement...</td></tr>
                ) : pointages?.length === 0 ? (
                  <tr><td colSpan={13} className="p-6 text-center text-gray-500">Aucun enregistrement trouvé.</td></tr>
                ) : (
                  pointages?.map((p, index) => {
                  const e = p.student || {};
                  const s = p.sceance || {};
                  const c = p.sceance.classe || {};

                    return (
                      <tr key={index} className="hover:bg-white/80 bg-white/60 backdrop-blur-sm transition">
                        
                        <td className="px-4 py-3">
                          <input
                            type="checkbox"
                            checked={selectedRows.includes(p.id)}
                            onChange={() => toggleRow(p.id)}
                            className="w-3.5 h-3.5 accent-green-600"
                          />
                        </td>
                        <td className="px-4 py-3 text-sm font-medium text-gray-700 italic">{formatDate(p.created_at) ?? '-'}</td>
                         <td className="px-4 py-3 text-sm font-medium text-gray-700">
                          <div className="flex flex-col items-start gap-1">
                            <div>{e.nom} {e.prenom}</div>   
                            <div className='bg-lime-100 text-xs font-bold text-green-950 px-1.5 py-1 rounded-full'>{e.num_matricule}</div>                       
                            </div></td>
                        {/* <td className="px-4 py-3 text-sm text-gray-600">{e.telephone ?? '-'}</td> */}
                        <td className="px-4 py-3 text-sm">
                          <span className="px-2 py-1 rounded-lg bg-gray-50 text-xs text-gray-700">
                            {c.libelle ?? '-'} 
                          </span>
                        </td>
                         <td className="px-4 py-3 text-sm">
                          <div className=" text-gray-700 font-medium">{s.matiere ?? '-'} {'(' + s.salle ?? '-'}{')'}</div>
                          {/* <div className=" text-gray-500">{s.salle ?? '-'}</div> */}
                          <div className=" text-gray-500">{formatTime(s.debut_sceance)} • {formatTime(s.fin_sceance)}</div>
                        </td>
                        <td>{s.professeur ?? '-'}</td>
                        <td className="px-4 py-3">
                          {/* <span className={`px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 ${getStatusColor(p.status)}`}>
                            {p.justificatif ? "Justifié" : "Non Justifié"}
                          </span> */}
                           <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${p.justificatif ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                              {p.justificatif ? (<><CheckCircle className="w-3 h-3" />Justifiée</>) : (<><XCircle className="w-3 h-3" />Non justifiée</>)}
                            </span>
                        </td>                         
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <AbsenceDetailsDialog absence={p}>
                            <button className="p-1.5 hover:bg-blue-50 rounded-lg group" title="Voir">
                              <Eye className="w-4 h-4 text-gray-400 group-hover:text-blue-600" />
                            </button>
                            </AbsenceDetailsDialog>
                            <button onClick={() => handleOpenModal('edit', p)} className="p-1.5 hover:bg-orange-50 rounded-lg group" title="Modifier">
                              <Edit className="w-4 h-4 text-gray-400 group-hover:text-orange-600" />
                            </button>
                            <button onClick={() => handleDelete(p.id_pointage)} className="p-1.5 hover:bg-red-50 rounded-lg group" title="Supprimer">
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
{pagination.total > 0 && (
   <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
            {/* <div className="text-sm text-gray-600">Affichage {Math.min(startIndex + 1, totalPointages === 0 ? 0 : startIndex + 1)} à {Math.min(startIndex + pagination?., totalPointages)} sur {totalPointages} enregistrements</div> */}
            <div className="flex items-center gap-2">
              <button onClick={() => setPagination(p => ({ ...p, page: p.page - 1 }))} disabled={pagination.page === 1} className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"><ChevronLeft className="w-4 h-4" /></button>
              <div className="flex items-center gap-1">
                {[...Array(Math.min(5, Math.max(1, pagination.lastPage)))].map((_, i) => (
                  <button key={i+1} onClick={() => setPagination(p => ({ ...p, page: i+1 }))} className={`px-3 py-1 rounded-lg text-sm font-medium ${pagination.page === i+1 ? 'bg-[#00B383] text-white' : 'text-gray-600 hover:bg-gray-50'}`}>{i+1}</button>
                ))}
              </div>
              <button onClick={() => setPagination(p => ({ ...p, page: p.page + 1 }))} disabled={pagination.page === pagination.lastPage} className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"><ChevronRight className="w-4 h-4" /></button>
            </div>
          </div>
        )
}
         
        </div>

      </section>



      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 flex items-center justify-between sticky top-0 bg-white z-10">
              <h2 className="text-xl font-bold text-gray-900">{modalMode === 'create' ? 'Nouveau Pointage' : modalMode === 'edit' ? "Modifier le Pointage" : "Détails du Pointage"}</h2>
              <button onClick={handleCloseModal} className="p-2 hover:bg-gray-100 rounded-lg"><X className="w-5 h-5" /></button>
            </div>

            <form onSubmit={handleSubmit} className="p-6">
              {modalMode === 'view' && selectedRecord && (
                <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-4 border border-blue-100">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-white font-bold text-xl">{selectedRecord.etudiant?.prenom?.charAt(0) ?? '?'}</div>
                    <div>
                      <h3 className="font-semibold text-gray-900 text-lg">{selectedRecord.etudiant?.prenom} {selectedRecord.etudiant?.nom}</h3>
                      <p className="text-sm text-gray-600">{selectedRecord.etudiant?.num_matricule} • {selectedRecord.seance?.matiere ?? '-'}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* fields simplified for brevity */}
              <div className="grid grid-cols-2 gap-4 mt-4">
                <div>
                  <label className="block text-sm text-gray-700 mb-2">Heure arrivée</label>
                  <input type="time" disabled={modalMode==='view'} defaultValue={selectedRecord?.heure_arrivee ?? ''} className="w-full px-4 py-2 border rounded-lg" />
                </div>
                <div>
                  <label className="block text-sm text-gray-700 mb-2">Statut</label>
                  <select disabled={modalMode==='view'} defaultValue={selectedRecord?.statut ?? 'Présent'} className="w-full px-4 py-2 border rounded-lg">
                    <option>Présent</option><option>Absent</option><option>Retard</option>
                  </select>
                </div>
              </div>

              {modalMode !== 'view' && (
                <div className="mt-6 flex justify-end gap-4">
                  <button type="button" onClick={handleCloseModal} className="px-6 py-2 bg-gray-100 rounded-lg">Annuler</button>
                  <button type="submit" className="px-6 py-2 bg-[#00B383] text-white rounded-lg">Enregistrer</button>
                </div>
              )}
            </form>
          </div>
        </div>
      )}

      <CreateAbsence show={false} onClose={() => {}} onSubmit={() => {}} />
    </SoftBackground>
  );
}
