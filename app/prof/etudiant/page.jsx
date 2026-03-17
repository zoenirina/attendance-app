'use client'
import React, { useState, useEffect } from 'react';
import { Search, Download, Upload, Plus, Edit, Trash2, Eye, Camera, ChevronLeft, ChevronRight, X, User, Mail, Phone, Calendar, BookOpen, Filter, FileDown } from 'lucide-react';
import SoftBackground from '@/components/SoftBackground';
import { EmptyState, SkeletonRows } from '@/components/EmptyState';

// ...existing code...
export default function ProfesseurEtudiant() {
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('create'); // 'create', 'edit', 'view'
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [filterNiveau, setFilterNiveau] = useState('all');
  const itemsPerPage = 8;

  // données de démonstration (fallback si l'API n'est pas disponible)
  const sampleStudents = [
    {
      id_etudiant: 1,
      matricule: 'ET001',
      nom: 'Rakoto',
      prenom: 'Jean',
      email: 'jean.rakoto@ecole.mg',
      telephone: '+261 34 12 345 67',
      date_naissance: '2002-05-15',
      photo_reference: 'photo1.jpg',
      niveau: 'L3 Informatique',
      id_niveau: 1,
      date_inscription: '2023-09-01',
      has_face: true
    },
    {
      id_etudiant: 2,
      matricule: 'ET002',
      nom: 'Rasoanaivo',
      prenom: 'Marie',
      email: 'marie.rasoanaivo@ecole.mg',
      telephone: '+261 33 98 765 43',
      date_naissance: '2003-08-22',
      photo_reference: 'photo2.jpg',
      niveau: 'L2 Informatique',
      id_niveau: 2,
      date_inscription: '2023-09-01',
      has_face: true
    },
    {
      id_etudiant: 3,
      matricule: 'ET003',
      nom: 'Andriamanalina',
      prenom: 'Paul',
      email: 'paul.andriam@ecole.mg',
      telephone: '+261 32 55 444 33',
      date_naissance: '2001-12-10',
      photo_reference: 'photo3.jpg',
      niveau: 'M1 Génie Logiciel',
      id_niveau: 3,
      date_inscription: '2023-09-01',
      has_face: false
    },
    {
      id_etudiant: 4,
      matricule: 'ET004',
      nom: 'Razafindrakoto',
      prenom: 'Sophie',
      email: 'sophie.razaf@ecole.mg',
      telephone: '+261 34 77 888 99',
      date_naissance: '2002-03-18',
      photo_reference: 'photo4.jpg',
      niveau: 'L3 Informatique',
      id_niveau: 1,
      date_inscription: '2023-09-01',
      has_face: true
    },
    {
      id_etudiant: 5,
      matricule: 'ET005',
      nom: 'Raharison',
      prenom: 'Luc',
      email: 'luc.raharison@ecole.mg',
      telephone: '+261 33 11 222 33',
      date_naissance: '2003-06-25',
      photo_reference: 'photo5.jpg',
      niveau: 'L1 Informatique',
      id_niveau: 4,
      date_inscription: '2024-09-01',
      has_face: false
    }
  ];

  const [students, setStudents] = useState([]); // données paginées reçues de l'API
  const [totalStudents, setTotalStudents] = useState(0);
  const [loadingStudents, setLoadingStudents] = useState(false);

  const [stats, setStats] = useState({
    total: 0,
    withFace: 0,
    withoutFace: 0,
    activeToday: 0
  });
  const [loadingStats, setLoadingStats] = useState(false);

  const [formData, setFormData] = useState({
    matricule: '',
    nom: '',
    prenom: '',
    email: '',
    telephone: '',
    date_naissance: '',
    id_niveau: '',
    niveau: ''
  });

  const niveaux = [
    { id: 1, code: 'L3 Informatique' },
    { id: 2, code: 'L2 Informatique' },
    { id: 3, code: 'M1 Génie Logiciel' },
    { id: 4, code: 'L1 Informatique' },
    { id: 5, code: 'M2 Génie Logiciel' }
  ];

  // Pagination côté client (affichage)
  const totalPages = Math.ceil(totalStudents / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;

  // fetch students depuis l'API (avec simulation de loading)
  const fetchStudents = async (signal) => {
    setLoadingStudents(true);
    try {
      // construire query params
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (filterNiveau && filterNiveau !== 'all') params.append('niveau', filterNiveau);
      params.append('page', currentPage);
      params.append('perPage', itemsPerPage);

      const url = `${process.env.NEXT_PUBLIC_API}/api/students?${params.toString()}`;
      const res = await fetch(url, { signal });

      // simuler latence pour l'effet loading
      await new Promise((r) => setTimeout(r, 700));

      if (!res.ok) throw new Error('Erreur API students');

      const data = await res.json();
      // attente que l'API renvoie { students: [...], total: number }
      setStudents(data.students || []);
      setTotalStudents(typeof data.total === 'number' ? data.total : (data.students || []).length);
    } catch (err) {
      // fallback vers les données locales si l'API échoue
      console.warn('fetchStudents failed, using sample data', err);
      // filtrer sample selon search & niveau & pagination pour comportement similaire à l'API
      const filtered = sampleStudents.filter(s => {
        const matchesSearch =
          !searchTerm ||
          s.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
          s.prenom.toLowerCase().includes(searchTerm.toLowerCase()) ||
          s.matricule.toLowerCase().includes(searchTerm.toLowerCase()) ||
          s.email.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesNiveau = filterNiveau === 'all' || s.id_niveau === parseInt(filterNiveau);
        return matchesSearch && matchesNiveau;
      });
      const total = filtered.length;
      const start = (currentPage - 1) * itemsPerPage;
      const pageItems = filtered.slice(start, start + itemsPerPage);
      // simuler délai
      await new Promise((r) => setTimeout(r, 300));
      setStudents(pageItems);
      setTotalStudents(total);
    } finally {
      setLoadingStudents(false);
    }
  };

  const fetchStats = async (signal) => {
    setLoadingStats(true);
    try {
      const url = `${process.env.NEXT_PUBLIC_API}/api/stats`;
      const res = await fetch(url, { signal });

      await new Promise((r) => setTimeout(r, 500));

      if (!res.ok) throw new Error('Erreur API stats');
      const data = await res.json();
      // attente que l'API renvoie { total, withFace, withoutFace, activeToday }
      setStats({
        total: data.total ?? 0,
        withFace: data.withFace ?? 0,
        withoutFace: data.withoutFace ?? 0,
        activeToday: data.activeToday ?? 0
      });
    } catch (err) {
      console.warn('fetchStats failed, using computed sample stats', err);
      // fallback: calculer à partir des sampleStudents
      const total = sampleStudents.length;
      const withFace = sampleStudents.filter(s => s.has_face).length;
      const withoutFace = total - withFace;
      const activeToday = Math.max(0, total - 2);
      await new Promise((r) => setTimeout(r, 200));
      setStats({ total, withFace, withoutFace, activeToday });
    } finally {
      setLoadingStats(false);
    }
  };

  // charge données quand search/filter/page change
  useEffect(() => {
    const controller = new AbortController();
    fetchStudents(controller.signal);
    fetchStats(controller.signal);
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchTerm, filterNiveau, currentPage]);

  const handleOpenModal = (mode, student = null) => {
    setModalMode(mode);
    if (student) {
      setSelectedStudent(student);
      setFormData({
        matricule: student.matricule,
        nom: student.nom,
        prenom: student.prenom,
        email: student.email,
        telephone: student.telephone,
        date_naissance: student.date_naissance,
        id_niveau: student.id_niveau.toString(),
        niveau: student.niveau
      });
    } else {
      setFormData({
        matricule: '',
        nom: '',
        prenom: '',
        email: '',
        telephone: '',
        date_naissance: '',
        id_niveau: '',
        niveau: ''
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedStudent(null);
    setFormData({
      matricule: '',
      nom: '',
      prenom: '',
      email: '',
      telephone: '',
      date_naissance: '',
      id_niveau: '',
      niveau: ''
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (modalMode === 'create') {
      const newStudent = {
        id_etudiant: Math.floor(Math.random() * 1000000),
        ...formData,
        id_niveau: parseInt(formData.id_niveau),
        niveau: niveaux.find(n => n.id === parseInt(formData.id_niveau))?.code || '',
        photo_reference: null,
        date_inscription: new Date().toISOString().split('T')[0],
        has_face: false
      };
      // ici on ferait POST /api/students, mais pour la démo on met à jour l'état local
      setStudents(prev => [newStudent, ...prev]);
      setTotalStudents(prev => prev + 1);
    } else if (modalMode === 'edit') {
      setStudents(prev => prev.map(s =>
        s.id_etudiant === selectedStudent.id_etudiant
          ? {
              ...s,
              ...formData,
              id_niveau: parseInt(formData.id_niveau),
              niveau: niveaux.find(n => n.id === parseInt(formData.id_niveau))?.code || ''
            }
          : s
      ));
    }

    handleCloseModal();
  };

  const handleDelete = (id) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cet étudiant ?')) {
      // ici on ferait DELETE /api/students/:id
      setStudents(prev => prev.filter(s => s.id_etudiant !== id));
      setTotalStudents(prev => Math.max(0, prev - 1));
    }
  };

  const handleRegisterFace = (id) => {
    // Simuler l'enregistrement facial
    setStudents(prev => prev.map(s =>
      s.id_etudiant === id ? { ...s, has_face: true } : s
    ));
    alert('Enregistrement facial effectué avec succès !');
  };

  return (
    <SoftBackground>
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-8 py-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Gestion des Étudiants</h1>
            <p className="text-sm text-gray-500 mt-1">Gérer les étudiants et leurs données biométriques</p>
          </div>
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg border border-gray-200">
              <Download className="w-4 h-4" />
              Exporter
            </button>
            <button 
              onClick={() => handleOpenModal('create')}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#00B383] hover:bg-[#009970] rounded-lg"
            >
              <Plus className="w-4 h-4" />
              Ajouter un Étudiant
            </button>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="flex items-center justify-between mt-6">
          <div className="relative max-w-md flex-1">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Rechercher par nom, prénom, matricule ou email..."
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
              className="w-full pl-9 pr-4 py-2 bg-gray-50 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#00B383] border border-gray-200"
            />
          </div>
          <div className="flex items-center gap-2 ml-4">
            <select
              value={filterNiveau}
              onChange={(e) => { setFilterNiveau(e.target.value); setCurrentPage(1); }}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00B383]"
            >
              <option value="all">Tous les niveaux</option>
              {niveaux.map(n => (
                <option key={n.id} value={n.id}>{n.code}</option>
              ))}
            </select>
          </div>
        </div>
      </header>

 <div className="flex gap-x-6 justify-between items-center mt-4 w-full px-6 ">
  <div className="flex w-full rounded-lg bg-white/40 backdrop-blur-sm border border-[#EFEFEF] py-4">
    <div className="flex w-full divide-x divide-[#EFEFEF]">
     <div className="flex items-top gap-3 w-full  px-4">
      <div className="flex justify-center items-center size-8 rounded-md p-px bg-linear-to-br from-[#f4f8ff] to-blue-100 shadow-[0_3px_4px_-2px_rgba(0,0,0,0.10)]">
        <div className="flex justify-center items-center size-8 rounded-md bg-linear-to-br from-[#fcfdff0b] via-white to-[#fefeff]">
          <svg className="size-4 text-[#5C615D]" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 12c2.21 0 4-1.79 4-4S14.21 4 12 4 8 5.79 8 8s1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
          </svg>
        </div>
      </div>
      <div className="text-left">
        <div className="text-base text-[#121411] font-semibold">Total Étudiants</div>
        <div className="text-gray-600 text-sm">{loadingStats ? '...' : stats.total}</div>
      </div>
    </div>

     <div className="flex items-top gap-3 w-full  px-4">
      <div className="flex justify-center items-center size-8 rounded-md p-px bg-linear-to-br from-[#f4f8ff] to-blue-100 shadow-[0_3px_4px_-2px_rgba(0,0,0,0.10)]">
        <div className="flex justify-center items-center size-8 rounded-md bg-linear-to-br from-[#fcfdff0b] via-white to-[#fefeff]">
          <svg className="size-4 text-[#5C615D]" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 12c2.21 0 4-1.79 4-4S14.21 4 12 4 8 5.79 8 8s1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
          </svg>
        </div>
      </div>
      <div className="text-left">
        <div className="text-base text-[#121411] font-semibold">Avec reconnaissance</div>
        <div className="text-gray-600 text-sm">{loadingStats ? '...' : stats.withFace}</div>
      </div>
    </div>

     <div className="flex items-top gap-3 w-full  px-4">
      <div className="flex justify-center items-center size-8 rounded-md p-px bg-linear-to-br from-[#f4f8ff] to-blue-100 shadow-[0_3px_4px_-2px_rgba(0,0,0,0.10)]">
        <div className="flex justify-center items-center size-8 rounded-md bg-linear-to-br from-[#fcfdff0b] via-white to-[#fefeff]">
          <svg className="size-4 text-[#5C615D]" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 12c2.21 0 4-1.79 4-4S14.21 4 12 4 8 5.79 8 8s1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
          </svg>
        </div>
      </div>
      <div className="text-left">
        <div className="text-base text-[#121411] font-semibold">Sans reconnaissance</div>
        <div className="text-gray-600 text-sm">{loadingStats ? '...' : stats.withoutFace}</div>
      </div>
    </div>

     <div className="flex items-top gap-3 w-full  px-4">
      <div className="flex justify-center items-center size-8 rounded-md p-px bg-linear-to-br from-[#f4f8ff] to-blue-100 shadow-[0_3px_4px_-2px_rgba(0,0,0,0.10)]">
        <div className="flex justify-center items-center size-8 rounded-md bg-linear-to-br from-[#fcfdff0b] via-white to-[#fefeff]">
          <svg className="size-4 text-[#5C615D]" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 12c2.21 0 4-1.79 4-4S14.21 4 12 4 8 5.79 8 8s1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
          </svg>
        </div>
      </div>
      <div className="text-left">
        <div className="text-base text-[#121411] font-semibold">Actifs aujourd'hui</div>
        <div className="text-gray-600 text-sm">{loadingStats ? '...' : stats.activeToday}</div>
      </div>
    </div>
     <div className="flex items-top gap-3 w-full  px-4">
      <div className="flex justify-center items-center size-8 rounded-md p-px bg-linear-to-br from-[#f4f8ff] to-blue-100 shadow-[0_3px_4px_-2px_rgba(0,0,0,0.10)]">
        <div className="flex justify-center items-center size-8 rounded-md bg-linear-to-br from-[#fcfdff0b] via-white to-[#fefeff]">
          <svg className="size-4 text-[#5C615D]" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 12c2.21 0 4-1.79 4-4S14.21 4 12 4 8 5.79 8 8s1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
          </svg>
        </div>
      </div>
      <div className="text-left">
        <div className="text-base text-[#121411] font-semibold">Autre métrique</div>
        <div className="text-gray-600 text-sm">—</div>
      </div>
    </div>
    </div>
  </div>
    
    </div>   
      <div className="mx-8 mb-8">
        <div className="">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Liste des Étudiants</h3>
            <p className="text-sm text-gray-500 mt-1">{totalStudents} étudiants trouvés</p>
          </div>

          <div className="overflow-x-auto bg-white border rounded-b-xl overflow-y-hidden">
            <table className="w-full">
              <thead className="bg-[#F6F6F6] border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600">Matricule</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600">Étudiant</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600">Contact</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600">Date de Naissance</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600">Niveau</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600">Inscription</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600">Reconnaissance</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {loadingStudents ? (
                  <tr className="bg-white">
                    <td colSpan={8}>
                      <SkeletonRows rows={8} />
                    </td>
                  </tr>
                ) : students.length === 0 ? (
                  <tr className="bg-white">
                    <td colSpan={8}>
                      <EmptyState text="Aucun étudiant trouvé." />
                    </td>
                  </tr>
                ) : (
                  students.map((student) => (
                    <tr key={student.id_etudiant} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <span className="text-sm font-medium text-gray-900">{student.matricule}</span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#00B383] to-[#00D4A0] flex items-center justify-center text-white font-semibold">
                            {student.prenom?.[0]}{student.nom?.[0]}
                          </div>
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              {student.prenom} {student.nom}
                            </div>
                            <div className="text-xs text-gray-500">{student.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Phone className="w-4 h-4 text-gray-400" />
                          {student.telephone}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {student.date_naissance ? new Date(student.date_naissance).toLocaleDateString('fr-FR', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric'
                        }) : '-'}
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex px-2.5 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                          {student.niveau || '-'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {student.date_inscription ? new Date(student.date_inscription).toLocaleDateString('fr-FR', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric'
                        }) : '-'}
                      </td>
                      <td className="px-6 py-4">
                        {student.has_face ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
                            <Camera className="w-3 h-3" />
                            Enregistrée
                          </span>
                        ) : (
                          <button
                            onClick={() => handleRegisterFace(student.id_etudiant)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-700 hover:bg-orange-200 transition-colors"
                          >
                            <Camera className="w-3 h-3" />
                            Enregistrer
                          </button>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <button 
                            onClick={() => handleOpenModal('view', student)}
                            className="p-1.5 hover:bg-blue-50 rounded-lg transition-colors group"
                            title="Voir détails"
                          >
                            <Eye className="w-4 h-4 text-gray-400 group-hover:text-blue-600" />
                          </button>
                          <button 
                            onClick={() => handleOpenModal('edit', student)}
                            className="p-1.5 hover:bg-orange-50 rounded-lg transition-colors group"
                            title="Modifier"
                          >
                            <Edit className="w-4 h-4 text-gray-400 group-hover:text-orange-600" />
                          </button>
                          <button 
                            onClick={() => handleDelete(student.id_etudiant)}
                            className="p-1.5 hover:bg-red-50 rounded-lg transition-colors group"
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
              Affichage {Math.min(startIndex + 1, totalStudents === 0 ? 0 : startIndex + 1)} à {Math.min(startIndex + students.length, totalStudents)} sur {totalStudents} étudiants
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
                {[...Array(Math.min(5, Math.max(1, totalPages)))].map((_, i) => (
                  <button
                    key={i + 1}
                    onClick={() => setCurrentPage(i + 1)}
                    className={`px-3 py-1 rounded-lg text-sm font-medium ${
                      currentPage === i + 1
                        ? 'bg-[#00B383] text-white'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
              <button
                onClick={() => setCurrentPage(prev => Math.min(totalPages || 1, prev + 1))}
                disabled={currentPage === totalPages || totalPages === 0}
                className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Modal Create/Edit/View */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 flex items-center justify-between sticky top-0 bg-white">
              <h2 className="text-xl font-bold text-gray-900">
                {modalMode === 'create' && 'Ajouter un Étudiant'}
                {modalMode === 'edit' && 'Modifier l\'Étudiant'}
                {modalMode === 'view' && 'Détails de l\'Étudiant'}
              </h2>
              <button 
                onClick={handleCloseModal}
                className="p-2 hover:bg-gray-100 rounded-lg z-20"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6">
              <div className="space-y-6">
                {/* Photo de profil */}
                <div className="flex justify-center">
                  <div className="relative">
                    <div className="w-32 h-32 rounded-full bg-gradient-to-br from-[#00B383] to-[#00D4A0] flex items-center justify-center text-white text-4xl font-bold">
                      {formData.prenom?.[0]}{formData.nom?.[0]}
                    </div>
                    {modalMode !== 'view' && (
                      <button
                        type="button"
                        className="absolute bottom-0 right-0 p-2 bg-white rounded-full border-2 border-gray-200 hover:bg-gray-50"
                      >
                        <Camera className="w-5 h-5 text-gray-600" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Informations personnelles */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Matricule *
                    </label>
                    <input
                      type="text"
                      value={formData.matricule}
                      onChange={(e) => setFormData({...formData, matricule: e.target.value})}
                      disabled={modalMode === 'view'}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#00B383] focus:border-transparent disabled:bg-gray-50"
                      placeholder="Ex: ET001"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Niveau *
                    </label>
                    <select
                      value={formData.id_niveau}
                      onChange={(e) => setFormData({...formData, id_niveau: e.target.value})}
                      disabled={modalMode === 'view'}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#00B383] focus:border-transparent disabled:bg-gray-50"
                    >
                      <option value="">Sélectionner un niveau</option>
                      {niveaux.map(n => (
                        <option key={n.id} value={n.id}>{n.code}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Nom *
                    </label>
                    <input
                      type="text"
                      value={formData.nom}
                      onChange={(e) => setFormData({...formData, nom: e.target.value})}
                      disabled={modalMode === 'view'}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#00B383] focus:border-transparent disabled:bg-gray-50"
                      placeholder="Nom de famille"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Prénom *
                    </label>
                    <input
                      type="text"
                      value={formData.prenom}
                      onChange={(e) => setFormData({...formData, prenom: e.target.value})}
                      disabled={modalMode === 'view'}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#00B383] focus:border-transparent disabled:bg-gray-50"
                      placeholder="Prénom"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email *
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    disabled={modalMode === 'view'}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#00B383] focus:border-transparent disabled:bg-gray-50"
                    placeholder="email@ecole.mg"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Téléphone *
                    </label>
                    <input
                      type="tel"
                      value={formData.telephone}
                      onChange={(e) => setFormData({...formData, telephone: e.target.value})}
                      disabled={modalMode === 'view'}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#00B383] focus:border-transparent disabled:bg-gray-50"
                      placeholder="+261 34 00 000 00"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Date de Naissance *
                    </label>
                    <input
                      type="date"
                      value={formData.date_naissance}
                      onChange={(e) => setFormData({...formData, date_naissance: e.target.value})}
                      disabled={modalMode === 'view'}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#00B383] focus:border-transparent disabled:bg-gray-50"
                    />
                  </div>
                </div>

                {modalMode !== 'view' && (
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-[#00B383] transition-colors cursor-pointer">
                    <Camera className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                    <p className="text-sm font-medium text-gray-700 mb-1">Enregistrer la reconnaissance faciale</p>
                    <p className="text-xs text-gray-500">Cliquez pour capturer ou télécharger une photo</p>
                  </div>
                )}

                {modalMode === 'view' && selectedStudent && (
                  <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="font-medium text-gray-700">Date d'Inscription:</span>
                      <span className="text-gray-900">{selectedStudent.date_inscription}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="font-medium text-gray-700">Niveau:</span>
                      <span className="text-gray-900">{selectedStudent.niveau}</span>
                    </div>
                  </div>
                )}
              </div>
                {modalMode !== 'view' && (
                    <div className="mt-6 flex justify-end gap-3">
                        <button  
                            type="button"
                            onClick={handleCloseModal}
                            className="px-6 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
                        >
                            Annuler
                        </button>
                        <button 
                            type="submit"
                            className="px-6 py-2 text-sm font-medium text-white bg-[#00B383] rounded-lg hover:bg-[#009970]"
                        >
                            {modalMode === 'create' ? 'Ajouter' : 'Enregistrer'}
                        </button>
                    </div>
                )}
            </form>
            </div>
        </div>
        )}
    </SoftBackground>
    );
}