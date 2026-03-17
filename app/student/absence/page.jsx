'use client';
import React, { useState } from 'react';
import { Calendar, Clock, FileText, CheckCircle, XCircle, AlertTriangle, Download, Upload, Eye, User, Bell, Settings, LogOut, Home, BarChart3 } from 'lucide-react';
import CreateAbsence from './create/page';
import SoftBackground from '@/components/SoftBackground';

export default function StudentAbsenceView() {
  const [selectedAbsence, setSelectedAbsence] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [absencess, setAbsences] = useState([]);

  // Données de l'étudiant connecté
  const etudiant = {
    id_etudiant: 102,
    num_matricule: '100119',
    nom: 'Andriamampianina',
    prenom: 'Sophie',
    email: 'sophie.andria@univ.mg',
    telephone: '+261 33 98 765 43',
    niveau: {
      code_niveau: 'M1',
      description: 'Master 1ère année'
    },
    parcours: {
      code_parcours: 'GEST',
      libelle: 'Gestion',
      description: 'Parcours Gestion et Management'
    },
    photo_reference: null
  };

  // Liste des absences de l'étudiant
  const absences = [
    {
      id_absence: 1,
      date_debut_absence: '2025-03-14',
      date_fin_absence: '2025-03-14',
      justification: 'Consultation médicale d\'urgence pour des maux de tête persistants et fatigue importante.',
      est_justifie: false,
      remarque: null,
      photo_justificatif: null,
      date_creation: '2025-03-14T12:30:00',
      status: 'En attente',
      duree_jours: 1,
      cours_manques: ['Algorithmique avancée', 'Base de données', 'Gestion de projet']
    },
    {
      id_absence: 2,
      date_debut_absence: '2025-03-12',
      date_fin_absence: '2025-03-13',
      justification: 'Décès dans la famille nécessitant un déplacement urgent en province pour assister aux funérailles.',
      est_justifie: true,
      remarque: 'Justificatif validé par le service scolarité le 15/03/2025',
      photo_justificatif: 'certificat_deces_famille.pdf',
      date_creation: '2025-03-12T08:15:00',
      status: 'Justifiée',
      duree_jours: 2,
      cours_manques: ['Comptabilité analytique', 'Droit des affaires', 'Marketing stratégique', 'Anglais commercial']
    },
    {
      id_absence: 3,
      date_debut_absence: '2025-02-28',
      date_fin_absence: '2025-02-28',
      justification: 'Grippe saisonnière avec forte fièvre. Certificat médical fourni.',
      est_justifie: true,
      remarque: 'Certificat médical validé - Repos recommandé',
      photo_justificatif: 'certificat_medical_fevrier.pdf',
      date_creation: '2025-02-28T09:00:00',
      status: 'Justifiée',
      duree_jours: 1,
      cours_manques: ['Statistiques', 'Contrôle de gestion']
    },
    {
      id_absence: 4,
      date_debut_absence: '2025-02-15',
      date_fin_absence: '2025-02-16',
      justification: 'Participation à un séminaire étudiant organisé par l\'association des étudiants en gestion.',
      est_justifie: false,
      remarque: 'Absence non autorisée - Justificatif requis',
      photo_justificatif: null,
      date_creation: '2025-02-15T07:45:00',
      status: 'Non justifiée',
      duree_jours: 2,
      cours_manques: ['Finance d\'entreprise', 'Management RH', 'Économie internationale', 'Système d\'information']
    },
    {
      id_absence: 5,
      date_debut_absence: '2025-01-20',
      date_fin_absence: '2025-01-22',
      justification: 'Hospitalisation pour appendicite aiguë nécessitant une intervention chirurgicale d\'urgence.',
      est_justifie: true,
      remarque: 'Certificat d\'hospitalisation validé - Rattrapage autorisé',
      photo_justificatif: 'certificat_hospitalisation_janvier.pdf',
      date_creation: '2025-01-20T15:30:00',
      status: 'Justifiée',
      duree_jours: 3,
      cours_manques: ['Audit', 'Gestion financière', 'Droit fiscal', 'Marketing digital', 'Contrôle budgétaire', 'Anglais']
    }
  ];

  const filteredAbsences = absences.filter(absence => {
    if (filterStatus === 'all') return true;
    if (filterStatus === 'justified') return absence.est_justifie;
    if (filterStatus === 'pending') return !absence.est_justifie;
    return true;
  });

  const stats = {
    total: absences.length,
    justifiees: absences.filter(a => a.est_justifie).length,
    en_attente: absences.filter(a => !a.est_justifie).length,
    total_jours: absences.reduce((sum, a) => sum + a.duree_jours, 0)
  };

  const getStatusIcon = (absence) => {
    if (absence.est_justifie) return <CheckCircle className="w-5 h-5 text-green-500" />;
    return <XCircle className="w-5 h-5 text-orange-500" />;
  };

  const getStatusBadge = (status) => {
    const styles = {
      'Justifiée': 'bg-green-100 text-green-700 border-green-200',
      'Non justifiée': 'bg-red-100 text-red-700 border-red-200',
      'En attente': 'bg-orange-100 text-orange-700 border-orange-200'
    };
    return styles[status] || 'bg-gray-100 text-gray-700 border-gray-200';
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
  };
  
  const handleAbsenceSubmit = (newAbsence) => {
    setAbsences(prev => [...prev, newAbsence]);
    setShowCreateModal(false);
  };

  return (
    <SoftBackground>
    {/* <div className="min-h-screen bg-[#f6f6f6]"> */}
  
      {/* Header */}
      <header className="bg-white shadow-sm border-b sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
             <img src="/logo/logo.jpeg" alt="logo" className="size-8" />
              <div>
                <h1 className="text-xl font-bold text-gray-900">Portail Étudiant</h1> 
                <p className="text-xs text-gray-500">Système de gestion des absences</p>
              </div>
            </div>

            <div className="flex items-center gap-6">
              <nav className="flex items-center gap-1">
                <button className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg flex items-center gap-2">
                  <Home className="w-4 h-4" />
                  <span className="text-sm">Accueil</span>
                </button>
                <button className="px-4 py-2 bg-pr-gray text-gray-800 rounded-lg flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  <span className="text-sm font-medium">Mes Absences</span>
                </button>
                <button className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg flex items-center gap-2">
                  <BarChart3 className="w-4 h-4" />
                  <span className="text-sm">Statistiques</span>
                </button>
              </nav>

              <div className="flex items-center gap-3 pl-6 border-l">
                <button className="p-2 hover:bg-gray-100 rounded-lg relative">
                  <Bell className="w-5 h-5 text-gray-600" />
                  <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                </button>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className="text-sm font-semibold text-gray-900">{etudiant.prenom} {etudiant.nom}</div>
                    <div className="text-xs text-gray-500">{etudiant.num_matricule}</div>
                  </div>
                  <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold">
                    {etudiant.prenom[0]}{etudiant.nom[0]}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Profile Card */}
        <div className="bg-white/40 backdrop-blur-sm backdrop-filter rounded-xl shadow-sm p-6 mb-6 border">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 bg-gradient-to-br from-green-400 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-2xl">
                {etudiant.prenom[0]}{etudiant.nom[0]}
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">{etudiant.prenom} {etudiant.nom}</h2>
                <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                  <span className="flex items-center gap-1">
                    <span className="font-semibold">Matricule:</span> {etudiant.num_matricule}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <span className="font-semibold">Niveau:</span> {etudiant.niveau.code_niveau}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <span className="font-semibold">Parcours:</span> {etudiant.parcours.libelle}
                  </span>
                </div>
              </div>
            </div>

            <button
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium flex items-center gap-2 transition-colors">
              <Upload className="w-4 h-4" />
              Soumettre un justificatif
            </button>
          </div>
        

          {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-4 mb-6 mt-4">

  {/* Total absences */}
  <div className="bg-pr-gray rounded-xl p-4">
    <div className="flex items-center justify-between mb-2">
      <span className="text-gray-600 text-sm font-medium">Total absences</span>
    </div>

    <div className="flex items-center justify-between">
      <div className="text-3xl font-bold text-gray-900">{stats.total}</div>
      <div className="p-4 bg-lime-100/20 rounded-full">
        <Calendar className="size-4 text-green-500" />
      </div>
    </div>
  </div>


  {/* Justifiées */}
  <div className="bg-pr-gray rounded-xl p-4">
    <div className="flex items-center justify-between mb-2">
      <span className="text-gray-600 text-sm font-medium">Justifiées</span>
    </div>

    <div className="flex items-center justify-between">
      <div className="text-3xl font-bold text-green-600">
        {stats.justifiees}
      </div>

      <div className="p-4 bg-green-100/20 rounded-full">
        <CheckCircle className="size-4 text-green-600" />
      </div>
    </div>
  </div>


  {/* En attente */}
  <div className="bg-pr-gray rounded-xl p-4">
    <div className="flex items-center justify-between mb-2">
      <span className="text-gray-600 text-sm font-medium">En attente</span>
    </div>

    <div className="flex items-center justify-between">
      <div className="text-3xl font-bold text-gray-900">
        {stats.en_attente}
      </div>

      <div className="p-4 bg-orange-100/20 rounded-full">
        <AlertTriangle className="size-4 text-orange-500" />
      </div>
    </div>
  </div>


  {/* Taux de justification */}
  <div className="bg-pr-gray rounded-xl p-4">
    <div className="flex items-center justify-between mb-2">
      <span className="text-gray-600 text-sm font-medium">Taux de justification</span>
    </div>

    <div className="flex items-center justify-between">
      <div className="text-3xl font-bold text-gray-900">
        {Math.round((stats.justifiees / stats.total) * 100)}%
      </div>

      <div className="p-4 bg-blue-100/20 rounded-full">
        <BarChart3 className="size-4 text-blue-500" />
      </div>
    </div>
  </div>

</div>

        </div>

      

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-sm p-4 mb-6 border">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-gray-700">Filtrer par:</span>
              <div className="flex gap-2">
                <button
                  onClick={() => setFilterStatus('all')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    filterStatus === 'all' 
                      ? 'bg-green-100 text-green-700' 
                      : 'bg-pr-gray text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  Toutes ({stats.total})
                </button>
                <button
                  onClick={() => setFilterStatus('justified')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    filterStatus === 'justified' 
                      ? 'bg-green-100 text-green-700' 
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  Justifiées ({stats.justifiees})
                </button>
                <button
                  onClick={() => setFilterStatus('pending')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    filterStatus === 'pending' 
                      ? 'bg-orange-100 text-orange-700' 
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  En attente ({stats.en_attente})
                </button>
              </div>
            </div>

            <div className="text-sm text-gray-600">
              {filteredAbsences.length} résultat{filteredAbsences.length > 1 ? 's' : ''}
            </div>
          </div>
        </div>

        {/* Absences List */}
        <div className="grid grid-cols-1 gap-4">
          {filteredAbsences.map((absence) => (
            <div
              key={absence.id_absence}
              className="bg-white rounded-xl shadow-sm border hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => setSelectedAbsence(absence)}
            >
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-start gap-4 flex-1">
                    <div className="mt-1">
                      {getStatusIcon(absence)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-semibold text-gray-900">
                          Absence du {formatDate(absence.date_debut_absence)}
                          {absence.date_debut_absence !== absence.date_fin_absence && 
                            ` au ${formatDate(absence.date_fin_absence)}`
                          }
                        </h3>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusBadge(absence.status)}`}>
                          {absence.status}
                        </span>
                      </div>

                      <div className="flex items-center gap-6 text-sm text-gray-600 mb-3">
                        <span className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {absence.duree_jours} jour{absence.duree_jours > 1 ? 's' : ''}
                        </span>
                        <span className="flex items-center gap-1">
                          <FileText className="w-4 h-4" />
                          {absence.cours_manques.length} cours manqué{absence.cours_manques.length > 1 ? 's' : ''}
                        </span>
                        {absence.photo_justificatif && (
                          <span className="flex items-center gap-1 text-green-600">
                            <Download className="w-4 h-4" />
                            Justificatif fourni
                          </span>
                        )}
                      </div>

                      <p className="text-gray-700 text-sm leading-relaxed mb-3">
                        {absence.justification}
                      </p>

                      {absence.remarque && (
                        <div className={`p-3 rounded-lg text-sm ${
                          absence.est_justifie 
                            ? 'bg-green-50 border border-green-200 text-green-800' 
                            : 'bg-orange-50 border border-orange-200 text-orange-800'
                        }`}>
                          <span className="font-semibold">Remarque: </span>
                          {absence.remarque}
                        </div>
                      )}
                    </div>
                  </div>

                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedAbsence(absence);
                    }}
                    className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium flex items-center gap-2 transition-colors"
                  >
                    <Eye className="w-4 h-4" />
                    Détails
                  </button>
                </div>

                {/* Cours manqués */}
                <div className="pt-4 border-t">
                  <div className="text-xs font-semibold text-gray-500 uppercase mb-2">Cours manqués:</div>
                  <div className="flex flex-wrap gap-2">
                    {absence.cours_manques.map((cours, idx) => (
                      <span key={idx} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs">
                        {cours}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modal détails */}
      {selectedAbsence && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs backdrop-filter bg-opacity-50 flex items-center justify-center z-50 p-6" onClick={() => setSelectedAbsence(null)}>
          <div className="bg-white rounded-xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
              <h3 className="text-xl font-bold text-gray-900">Détails de l'absence</h3>
              <button 
                onClick={() => setSelectedAbsence(null)}
                className="w-8 h-8 rounded-full hover:bg-gray-100 flex items-center justify-center text-gray-500"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="flex items-center gap-3">
                {getStatusIcon(selectedAbsence)}
                <span className={`px-4 py-2 rounded-lg text-sm font-semibold border ${getStatusBadge(selectedAbsence.status)}`}>
                  {selectedAbsence.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase block mb-1">Période d'absence</label>
                  <div className="text-gray-900 font-medium">
                    {formatDate(selectedAbsence.date_debut_absence)}
                    {selectedAbsence.date_debut_absence !== selectedAbsence.date_fin_absence && 
                      ` au ${formatDate(selectedAbsence.date_fin_absence)}`
                    }
                  </div>
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase block mb-1">Durée</label>
                  <div className="text-gray-900 font-medium">{selectedAbsence.duree_jours} jour{selectedAbsence.duree_jours > 1 ? 's' : ''}</div>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase block mb-2">Motif</label>
                <p className="text-gray-700 leading-relaxed bg-gray-50 p-4 rounded-lg">
                  {selectedAbsence.justification}
                </p>
              </div>

              {selectedAbsence.remarque && (
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase block mb-2">Remarque de l'administration</label>
                  <div className={`p-4 rounded-lg ${
                    selectedAbsence.est_justifie 
                      ? 'bg-green-50 border border-green-200 text-green-800' 
                      : 'bg-orange-50 border border-orange-200 text-orange-800'
                  }`}>
                    {selectedAbsence.remarque}
                  </div>
                </div>
              )}

              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase block mb-2">Cours manqués ({selectedAbsence.cours_manques.length})</label>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <ul className="space-y-2">
                    {selectedAbsence.cours_manques.map((cours, idx) => (
                      <li key={idx} className="flex items-center gap-2 text-gray-700">
                        <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                        {cours}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {selectedAbsence.photo_justificatif && (
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase block mb-2">Justificatif</label>
                  <button className="w-full px-4 py-3 bg-green-50 hover:bg-green-100 text-green-700 rounded-lg flex items-center justify-between transition-colors">
                    <span className="flex items-center gap-2">
                      <FileText className="w-5 h-5" />
                      {selectedAbsence.photo_justificatif}
                    </span>
                    <Download className="w-5 h-5" />
                  </button>
                </div>
              )}

              {!selectedAbsence.est_justifie && (
                <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-orange-600 mt-0.5" />
                    <div>
                      <div className="font-semibold text-orange-900 mb-1">Action requise</div>
                      <p className="text-sm text-orange-800">
                        Cette absence nécessite un justificatif. Veuillez soumettre un document officiel (certificat médical, attestation, etc.) pour valider votre absence.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="sticky bottom-0 bg-gray-50 border-t px-6 py-4 flex justify-end gap-3">
              <button 
                onClick={() => setSelectedAbsence(null)}
                className="px-6 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium"
              >
                Fermer
              </button>
              {!selectedAbsence.est_justifie && (
                <button className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium flex items-center gap-2">
                  <Upload className="w-4 h-4" />
                  Soumettre un justificatif
                </button>
              )}
            </div>
          </div>

         
        </div>
      )}
       <CreateAbsence show={showCreateModal} onClose={() => setShowCreateModal(false)} onSubmit={handleAbsenceSubmit} />
    {/* </div> */}
    </SoftBackground>
  );
}