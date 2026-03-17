'use client'
import { PhaseCamera, PhaseSelection } from "@/components/recognitionfunc";
import React, { useEffect, useRef, useState } from "react";

export default function TwoStepAttendance() {
  const NIVEAUX = ["L1", "L2", "L3", "M1", "M2"].map((code, i) => ({ id: i + 1, code }));
  const [levels] = useState(NIVEAUX);
  const [selectedLevel, setSelectedLevel] = useState(null);

  const [courses, setCourses] = useState([]);
  const [courseForm, setCourseForm] = useState({ matiere: "", debut: "07:00", fin: "09:00", salle: "", professeur: "" });

  const [selectedCourse, setSelectedCourse] = useState(null);
  const [students, setStudents] = useState([]);

  const [detectedStudents, setDetectedStudents] = useState([]);
  const [currentDetection, setCurrentDetection] = useState(null);
  const [cameraReady, setCameraReady] = useState(false);

  const [phase, setPhase] = useState(1);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const intervalRef = useRef(null);

  useEffect(() => {
    return () => stopCamera(true);
  }, []);

  const handleCourseFormChange = (key, value) => {
    setCourseForm(prev => ({ ...prev, [key]: value }));
  };

  const addCourse = () => {
    if (!courseForm.matiere.trim()) return alert('Donne une matière');

    const newCourse = {
      id: Date.now(),
      id_niveau: selectedLevel?.id || null,
      libelle: courseForm.matiere,
      horaire: `${courseForm.debut} - ${courseForm.fin}`,
      debut: courseForm.debut,
      fin: courseForm.fin,
      salle: courseForm.salle || 'Salle non définie',
      professeur: courseForm.professeur || 'Non renseigné'
    };

    setCourses(prev => [newCourse, ...prev]);
    setCourseForm({ matiere: "", debut: "07:00", fin: "09:00", salle: "", professeur: "" });
  };

  const selectCourse = (course) => {
    setSelectedCourse(course);

    fetch(`http://localhost:8000/api/cours/${course.id}/etudiants`)
      .then(async res => {
        if (res.ok) {
          const data = await res.json();
          setStudents(data);
        } else {
          setStudents(mockStudents());
        }
      })
      .catch(() => setStudents(mockStudents()));

    setPhase(2);
    startCamera();
  };

  const mockStudents = () => [
    { id_etudiant: 1, num_matricule: '148292', nom: 'Rakotoarisoa', prenom: 'Jean' },
    { id_etudiant: 2, num_matricule: '148293', nom: 'Andriamampianina', prenom: 'Sophie' },
    { id_etudiant: 3, num_matricule: '148294', nom: 'Razafindrakoto', prenom: 'Michel' }
  ];

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 1280, height: 720, facingMode: 'user' }, audio: false });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setCameraReady(true);
      }

      intervalRef.current = setInterval(() => {
        if (cameraReady) captureAndSend();
      }, 2000);

    } catch (err) {
      console.error('Impossible d\'accéder à la caméra', err);
      alert("Impossible d'accéder à la caméra. Vérifie les permissions.");
    }
  };

  const stopCamera = (force = false) => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
      setPhase(1);
    }

    const video = videoRef.current;
    if (video && video.srcObject) {
      video.srcObject.getTracks().forEach(t => t.stop());
      video.srcObject = null;
    }
    setCameraReady(false);

    if (!force) {
      setPhase(1);
      setSelectedCourse(null);
      setDetectedStudents([]);
      setCurrentDetection(null);
    }
  };

  const captureAndSend = async () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || !selectedCourse) return;

    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const base64Image = canvas.toDataURL('image/jpeg').split(',')[1];

    try {
      const res = await fetch('http://localhost:8000/api/recognize-face', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: base64Image, id_cours: selectedCourse.id })
      });

      if (!res.ok) return;

      const data = await res.json();
      if (data.status === 'match') handleStudentDetected(data);

    } catch (err) {
      console.warn('API non disponible, mode offline');
    }
  };

  const handleStudentDetected = (data) => {
    const etu = data.etudiant;
    const confiance = data.confiance ?? 0;

    if (detectedStudents.find(s => s.id_etudiant === etu.id_etudiant)) return;

    setCurrentDetection({ etudiant: etu, confiance, timestamp: new Date() });

    const pointage = {
      id_pointage: Date.now(),
      id_etudiant: etu.id_etudiant,
      id_camera: data.id_camera || 1,
      date_pointage: new Date().toISOString().split('T')[0],
      heure_arrivee: new Date().toTimeString().split(' ')[0],
      photo_capture: data.photo_capture || null,
      confiance
    };

    setTimeout(() => {
      setDetectedStudents(prev => [...prev, { ...etu, pointage }]);
      setCurrentDetection(null);
    }, 1000);
  };

  return (
    <div className="min-h-screen p-6 bg-gradient-to-br from-indigo-50 to-purple-50 text-gray-800">
      <div className="max-w-6xl mx-auto">
        <Header />

        {phase === 1 && <PhaseSelection
          levels={levels}
          selectedLevel={selectedLevel}
          setSelectedLevel={setSelectedLevel}
          courseForm={courseForm}
          handleCourseFormChange={handleCourseFormChange}
          addCourse={addCourse}
          courses={courses}
          selectCourse={selectCourse}
        />}

        {phase === 2 && selectedCourse && <PhaseCamera
          selectedCourse={selectedCourse}
          videoRef={videoRef}
          canvasRef={canvasRef}
          currentDetection={currentDetection}
          stopCamera={stopCamera}
          students={students}
          detectedStudents={detectedStudents}
        />}
      </div>
    </div>
  );
}

// --- Sous-composants pour clarity ---
const Header = () => (
  <div className="bg-white rounded-xl shadow p-6 mb-6 flex items-center justify-between">
    <div>
      <h1 className="text-2xl font-bold">Système de pointage par vidéosurveillance</h1>
      <p className="text-sm text-gray-900">Choisis un niveau, crée ou sélectionne un cours, puis active la caméra.</p>
    </div>
    <div className="text-sm text-gray-700">Date: {new Date().toLocaleDateString()}</div>
  </div>
);


// 'use client'
// import React, { useEffect, useRef, useState } from "react";

// export default function TwoStepAttendance() {
//   // Niveaux fixes L1..M2
//   const NIVEAUX = ["L1", "L2", "L3", "M1", "M2"].map((code, i) => ({ id: i + 1, code }));

//   const [levels] = useState(NIVEAUX);
//   const [selectedLevel, setSelectedLevel] = useState(null);

//   // Courses can be loaded from server or created locally
//   const [courses, setCourses] = useState([]);
//   const [courseForm, setCourseForm] = useState({ matiere: "", debut: "07:00", fin: "09:00" });

//   const [selectedCourse, setSelectedCourse] = useState(null);

//   // Students will normally come from an API for the selected course
//   const [students, setStudents] = useState([]);

//   // Attendance state
//   const [detectedStudents, setDetectedStudents] = useState([]);
//   const [currentDetection, setCurrentDetection] = useState(null);

//   // UI phases: 1 = selection & création, 2 = session active
//   const [phase, setPhase] = useState(1);

//   const videoRef = useRef(null);
//   const canvasRef = useRef(null);
//   const intervalRef = useRef(null);

//   useEffect(() => {
//     // Exemple : charger courses existants depuis l'API si besoin
//     // fetch('http://localhost:8000/api/cours').then(...)
//     // Ici on initialise avec rien
//     return () => stopCamera(true);
//   }, []);

//   // --- Gestion des cours (ajout local) ---
//   const handleCourseFormChange = (key, value) => {
//     setCourseForm(prev => ({ ...prev, [key]: value }));
//   };

//   const addCourse = () => {
//     if (!courseForm.matiere.trim()) return alert('Donne une matière');

//     const newCourse = {
//       id: Date.now(),
//       id_niveau: selectedLevel?.id || null,
//       libelle: courseForm.matiere,
//       horaire: `${courseForm.debut} - ${courseForm.fin}`,
//       debut: courseForm.debut,
//       fin: courseForm.fin,
//       salle: courseForm.salle || 'Salle non définie',
//       professeur: courseForm.professeur || 'Non renseigné'
//     };

//     setCourses(prev => [newCourse, ...prev]);
//     setCourseForm({ matiere: "", debut: "07:00", fin: "09:00" });
//   };

//   const selectCourse = (course) => {
//     setSelectedCourse(course);

//     // Charger étudiants depuis l'API (ou mock local)
//     // Exemple API : /api/cours/:id/etudiants
//     fetch(`http://localhost:8000/api/cours/${course.id}/etudiants`).then(async res => {
//       if (res.ok) {
//         const data = await res.json();
//         setStudents(data);
//       } else {
//         // fallback mock si l'api n'est pas dispo
//         setStudents([
//           { id_etudiant: 1, num_matricule: '148292', nom: 'Rakotoarisoa', prenom: 'Jean' },
//           { id_etudiant: 2, num_matricule: '148293', nom: 'Andriamampianina', prenom: 'Sophie' },
//           { id_etudiant: 3, num_matricule: '148294', nom: 'Razafindrakoto', prenom: 'Michel' }
//         ]);
//       }
//     }).catch(() => {
//       setStudents([
//         { id_etudiant: 1, num_matricule: '148292', nom: 'Rakotoarisoa', prenom: 'Jean' },
//         { id_etudiant: 2, num_matricule: '148293', nom: 'Andriamampianina', prenom: 'Sophie' },
//         { id_etudiant: 3, num_matricule: '148294', nom: 'Razafindrakoto', prenom: 'Michel' }
//       ]);
//     });

//     setPhase(2);
//     startCamera();
//   };

//   // --- Caméra et détection ---
//   const startCamera = async () => {
//     try {
//       const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 1280, height: 720, facingMode: 'user' }, audio: false });
//       if (videoRef.current) {
//         videoRef.current.srcObject = stream;
//         await videoRef.current.play();
//       }

//       // start interval only after video ready
//       intervalRef.current = setInterval(() => captureAndSend(), 2000);
//     } catch (err) {
//       console.error('Impossible d\'accéder à la caméra', err);
//       alert("Impossible d'accéder à la caméra. Vérifie les permissions.");
//     }
//   };

//   const stopCamera = (force = false) => {
//     if (intervalRef.current) {
//       clearInterval(intervalRef.current);
//       intervalRef.current = null;
//     }

//     const video = videoRef.current;
//     if (video && video.srcObject) {
//       video.srcObject.getTracks().forEach(t => t.stop());
//       video.srcObject = null;
//     }

//     if (!force) {
//       setPhase(1);
//       setSelectedCourse(null);
//       setDetectedStudents([]);
//       setCurrentDetection(null);
//     }
//   };

//   const captureAndSend = async () => {
//     const video = videoRef.current;
//     const canvas = canvasRef.current;
//     if (!video || !canvas) return;
//     if (!selectedCourse) return;

//     const ctx = canvas.getContext('2d');
//     canvas.width = video.videoWidth || 640;
//     canvas.height = video.videoHeight || 480;
//     ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

//     const base64Image = canvas.toDataURL('image/jpeg').split(',')[1];

//     try {
//       const res = await fetch('http://localhost:8000/api/recognize-face', {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ image: base64Image, id_cours: selectedCourse.id })
//       });

//       const data = await res.json();
//       if (data.status === 'match') {
//         handleStudentDetected(data);
//       }
//     } catch (err) {
//       // console.warn('API non disponible, mode offline');
//       // En mode offline on pourrait exécuter une détection locale (non implémentée ici)
//     }
//   };

//   const handleStudentDetected = (data) => {
//     const etu = data.etudiant;
//     const confiance = data.confiance ?? 0;

//     const already = detectedStudents.find(s => s.id_etudiant === etu.id_etudiant);
//     if (already) return;

//     setCurrentDetection({ etudiant: etu, confiance, timestamp: new Date() });

//     const pointage = {
//       id_pointage: Date.now(),
//       id_etudiant: etu.id_etudiant,
//       id_camera: data.id_camera || 1,
//       date_pointage: new Date().toISOString().split('T')[0],
//       heure_arrivee: new Date().toTimeString().split(' ')[0],
//       photo_capture: data.photo_capture || null,
//       confiance
//     };

//     setTimeout(() => {
//       setDetectedStudents(prev => [...prev, { ...etu, pointage }]);
//       setCurrentDetection(null);
//     }, 1100);

//     // Optionnel : enregistrer le pointage sur le backend si l'API ne l'a pas déjà fait
//     // fetch('/api/pointages', {method: 'POST', body: JSON.stringify(pointage)})
//   };

//   // UI helpers
//   const formatHour = (h) => h;

//   return (
//     <div className="min-h-screen p-6 bg-gradient-to-br from-indigo-50 to-purple-50 text-gray-800">
//       <div className="max-w-6xl mx-auto">
//         <div className="bg-white rounded-xl shadow p-6 mb-6 flex items-center justify-between">
//           <div>
//             <h1 className="text-2xl font-bold">Système de pointage par vidéosurveillance</h1>
//             <p className="text-sm text-gray-900">Choisis un niveau, crée ou sélectionne un cours, puis active la caméra.</p>
//           </div>
//           <div className="text-sm text-gray-700">Date: {new Date().toLocaleDateString()}</div>
//         </div>

//         {/* Sélection du niveau + ajout de cours */}
//         {phase === 1 && (
//           <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
//             <div className="bg-white rounded-xl shadow p-4">
//               <h2 className="font-semibold mb-3">1. Sélectionner le niveau</h2>
//               <div className="grid grid-cols-3 gap-2">
//                 {levels.map(l => (
//                   <button
//                     key={l.id}
//                     onClick={() => setSelectedLevel(l)}
//                     className={`p-3 rounded ${selectedLevel?.id === l.id ? 'bg-indigo-600 text-white' : 'bg-gray-100 hover:bg-gray-200'}`}
//                   >
//                     {l.code}
//                   </button>
//                 ))}
//               </div>

//               <div className="mt-4 text-sm text-gray-900">Niveau sélectionné: <strong>{selectedLevel?.code || '—'}</strong></div>
//             </div>

//             <div className="bg-white rounded-xl shadow p-4">
//               <h2 className="font-semibold mb-3">2. Créer un cours (manuel)</h2>
//               <input
//                 value={courseForm.matiere}
//                 onChange={e => handleCourseFormChange('matiere', e.target.value)}
//                 placeholder="Matière (ex: Algorithmique)"
//                 className="w-full p-2 border rounded mb-2"
//               />

//               <div className="flex gap-2">
//                 <input type="time" value={courseForm.debut} onChange={e => handleCourseFormChange('debut', e.target.value)} className="p-2 border rounded w-1/2" />
//                 <input type="time" value={courseForm.fin} onChange={e => handleCourseFormChange('fin', e.target.value)} className="p-2 border rounded w-1/2" />
//               </div>

//               <div className="mt-2 flex gap-2">
//                 <input placeholder="Salle" onChange={e => handleCourseFormChange('salle', e.target.value)} className="p-2 border rounded flex-1" />
//                 <input placeholder="Professeur" onChange={e => handleCourseFormChange('professeur', e.target.value)} className="p-2 border rounded w-44" />
//               </div>

//               <button onClick={addCourse} className="mt-3 px-4 py-2 bg-indigo-600 text-white rounded">Ajouter le cours</button>
//             </div>

//             <div className="bg-white rounded-xl shadow p-4">
//               <h2 className="font-semibold mb-3">3. Cours disponibles</h2>

//               {courses.length === 0 ? (
//                 <div className="text-sm text-gray-700">Aucun cours. Ajoute un cours ou utilise l'API pour charger des cours.</div>
//               ) : (
//                 <div className="space-y-2">
//                   {courses.map(c => (
//                     <div key={c.id} className="flex items-center justify-between p-2 bg-pr-gray rounded">
//                       <div>
//                         <div className="font-semibold">{c.libelle}</div>
//                         <div className="text-xs text-gray-700">{c.horaire} • {c.id_niveau} • {c.salle} • {c.professeur}</div>
//                       </div>
//                       <div className="flex gap-2">
//                         <button onClick={() => selectCourse(c)} className="px-3 py-1 bg-green-500 text-white rounded">Sélectionner</button>
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//               )}

//             </div>
//           </div>
//         )}

//         {/* Phase de session (caméra active) */}
//         {phase === 2 && selectedCourse && (
//           <div className="mt-6 grid grid-cols-3 gap-6">
//             <div className="col-span-2 bg-white rounded-xl shadow overflow-hidden">
//               <div className="bg-gray-900 text-white p-4 flex items-center justify-between">
//                 <div>
//                   <div className="text-sm">LIVE • {selectedCourse.libelle}</div>
//                   <div className="text-xs">{selectedCourse.horaire} • {selectedCourse.salle} • Prof: {selectedCourse.professeur}</div>
//                 </div>
//                 <div className="text-xs">{new Date().toLocaleTimeString()}</div>
//               </div>

//               <div className="relative bg-black">
//                 <video ref={videoRef} className="w-full h-[500px] object-cover" autoPlay muted playsInline />
//                 <canvas ref={canvasRef} className="absolute top-0 left-0 w-full h-full" style={{pointerEvents: 'none'}} />

//                 {currentDetection && (
//                   <div className="absolute top-4 left-4 right-4 bg-green-500/95 text-white p-4 rounded-lg shadow animate-pulse">
//                     <div className="font-bold text-lg">{currentDetection.etudiant.prenom} {currentDetection.etudiant.nom}</div>
//                     <div className="text-sm">Matricule: {currentDetection.etudiant.num_matricule || '—'} • Confiance: {(currentDetection.confiance*100).toFixed(1)}%</div>
//                   </div>
//                 )}
//               </div>

//               <div className="p-4 border-t">
//                 <button onClick={() => { stopCamera(); }} className="px-4 py-2 bg-red-600 text-white rounded">Arrêter la session</button>
//               </div>
//             </div>

//             <div className="space-y-4">
//               <div className="bg-white rounded-xl shadow p-4">
//                 <h3 className="font-semibold">Statistiques</h3>
//                 <div className="mt-3">
//                   <div className="flex justify-between text-sm"><span>Présents</span><strong>{detectedStudents.length}</strong></div>
//                   <div className="flex justify-between text-sm"><span>Absents</span><strong>{(students.length || 0) - detectedStudents.length}</strong></div>
//                   <div className="flex justify-between text-sm"><span>Total inscrits</span><strong>{students.length || detectedStudents.length}</strong></div>

//                   <div className="mt-3 text-sm">Taux: <strong>{students.length ? Math.round((detectedStudents.length / students.length) * 100) : 0}%</strong></div>
//                 </div>
//               </div>
 
//               <div className="bg-white rounded-xl shadow p-4 max-h-[480px] overflow-y-auto">
//                 <h3 className="font-semibold mb-3">Étudiants détectés ({detectedStudents.length})</h3>
//                 <div className="space-y-2">
//                   {detectedStudents.map(s => (
//                     <div key={s.id_etudiant} className="p-2 border rounded flex items-center justify-between bg-green-50">
//                       <div>
//                         <div className="font-semibold">{s.prenom} {s.nom}</div>
//                         <div className="text-xs text-gray-900">{s.num_matricule} • {s.pointage?.heure_arrivee}</div>
//                       </div>
//                       <div className="text-green-600 font-bold">Présent</div>
//                     </div>
//                   ))}
//                 </div>
//               </div>
//             </div>
//           </div>
//         )}

//       </div>
//     </div>
//   );
// }

