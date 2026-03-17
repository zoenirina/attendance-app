'use client'
import React, { useRef } from "react";

// Phase 1 : sélection niveau + cours
export function PhaseSelection({
  levels,
  selectedLevel,
  setSelectedLevel,
  courseForm,
  handleCourseFormChange,
  addCourse,
  courses,
  selectCourse
}) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Sélection du niveau */}
      <div className="bg-white rounded-xl shadow p-4">
        <h2 className="font-semibold mb-3">1. Sélectionner le niveau</h2>
        <div className="grid grid-cols-3 gap-2">
          {levels.map(l => (
            <button
              key={l.id}
              onClick={() => setSelectedLevel(l)}
              className={`p-3 rounded ${selectedLevel?.id === l.id ? 'bg-indigo-600 text-white' : 'bg-gray-100 hover:bg-gray-200'}`}
            >
              {l.code}
            </button>
          ))}
        </div>
        <div className="mt-4 text-sm text-gray-900">
          Niveau sélectionné: <strong>{selectedLevel?.code || '—'}</strong>
        </div>
      </div>

      {/* Formulaire création cours */}
      <div className="bg-white rounded-xl shadow p-4">
        <h2 className="font-semibold mb-3">2. Créer un cours (manuel)</h2>
        <input
          value={courseForm.matiere}
          onChange={e => handleCourseFormChange('matiere', e.target.value)}
          placeholder="Matière (ex: Algorithmique)"
          className="w-full p-2 border rounded mb-2"
        />
        <div className="flex gap-2">
          <input
            type="time"
            value={courseForm.debut}
            onChange={e => handleCourseFormChange('debut', e.target.value)}
            className="p-2 border rounded w-1/2"
          />
          <input
            type="time"
            value={courseForm.fin}
            onChange={e => handleCourseFormChange('fin', e.target.value)}
            className="p-2 border rounded w-1/2"
          />
        </div>
        <div className="mt-2 flex gap-2">
          <input
            placeholder="Salle"
            onChange={e => handleCourseFormChange('salle', e.target.value)}
            className="p-2 border rounded flex-1"
          />
          <input
            placeholder="Professeur"
            onChange={e => handleCourseFormChange('professeur', e.target.value)}
            className="p-2 border rounded w-44"
          />
        </div>
        <button
          onClick={addCourse}
          className="mt-3 px-4 py-2 bg-indigo-600 text-white rounded"
        >
          Ajouter le cours
        </button>
      </div>

      {/* Liste des cours */}
      <div className="bg-white rounded-xl shadow p-4">
        <h2 className="font-semibold mb-3">3. Cours disponibles</h2>
        {courses.length === 0 ? (
          <div className="text-sm text-gray-700">
            Aucun cours. Ajoute un cours ou utilise l'API pour charger des cours.
          </div>
        ) : (
          <div className="space-y-2">
            {courses.map(c => (
              <div key={c.id} className="flex items-center justify-between p-2 bg-gray-100 rounded">
                <div>
                  <div className="font-semibold">{c.libelle}</div>
                  <div className="text-xs text-gray-700">
                    {c.horaire} • Niveau: {c.id_niveau} • {c.salle} • {c.professeur}
                  </div>
                </div>
                <button
                  onClick={() => selectCourse(c)}
                  className="px-3 py-1 bg-green-500 text-white rounded"
                >
                  Sélectionner
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// Phase 2 : caméra active et pointage
export function PhaseCamera({
  selectedCourse,
  videoRef,
  canvasRef,
  currentDetection,
  stopCamera,
  students,
  detectedStudents,
  roasterStudents
}) {
  const tauxPresence = students?.length ? Math.round((detectedStudents?.length / students?.length) * 100) : 0;

  return (
    <div className="mt-6 grid grid-cols-3 gap-6">
      {/* Caméra */}
      <div className="col-span-2 bg-white rounded-xl shadow overflow-hidden">
        <div className="bg-gray-900 text-white p-4 flex items-center justify-between">
          <div>
            <div className="text-sm">LIVE • {selectedCourse?.libelle}</div>
            <div className="text-xs">{selectedCourse?.horaire} • {selectedCourse?.salle} • Prof: {selectedCourse?.professeur}</div>
          </div>
          <div className="text-xs">{new Date().toLocaleTimeString()}</div>
        </div>

        <div className="relative bg-black">
          <video ref={videoRef} className="w-full h-[500px] object-cover" autoPlay muted playsInline />
          <canvas ref={canvasRef} className="absolute top-0 left-0 w-full h-full" style={{ pointerEvents: 'none' }} />

          {currentDetection && (
            <div className="absolute top-4 left-4 right-4 bg-green-500/95 text-white p-4 rounded-lg shadow animate-pulse">
              <div className="font-bold text-lg">{currentDetection.etudiant.prenom} {currentDetection.etudiant.nom}</div>
              <div className="text-sm">
                Matricule: {currentDetection.etudiant.num_matricule || '—'} • Confiance: {(currentDetection.confiance*100).toFixed(1)}%
              </div>
            </div>
          )}
        </div>

        <div className="p-4 border-t">
          <button onClick={stopCamera} className="px-4 py-2 bg-red-600 text-white rounded">
            Arrêter la session
          </button>
        </div>
      </div>

      {/* Statistiques et liste étudiants */}
      <div className="space-y-4">
        <div className="bg-white rounded-xl shadow p-4">
          <h3 className="font-semibold">Statistiques</h3>
          <div className="mt-3">
            <div className="flex justify-between text-sm"><span>Présents</span><strong>{detectedStudents?.length}</strong></div>
            <div className="flex justify-between text-sm"><span>Absents</span><strong>{ students?.length ? students?.length - detectedStudents?.length : 0}</strong></div>
            <div className="flex justify-between text-sm"><span>Total inscrits</span><strong>{students?.length}</strong></div>
            <div className="mt-3 text-sm">Taux: <strong>{tauxPresence}%</strong></div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow p-4 max-h-[480px] overflow-y-auto">
          <h3 className="font-semibold mb-3">Étudiants détectés ({detectedStudents?.length})</h3>
          <div className="space-y-2">
            {detectedStudents?.map(s => (
              <div key={s.id_etudiant} className="p-2 border rounded flex items-center justify-between bg-green-50">
                <div>
                  <div className="font-semibold">{s.prenom} {s.nom}</div>
                  <div className="text-xs text-gray-900">{s.num_matricule} • {s.pointage?.heure_arrivee}</div>
                </div>
                <div className="text-green-600 font-bold">Présent</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
