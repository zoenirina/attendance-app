'use client';

import { PhaseCamera, PhaseSelection } from "@/components/recognitionfunc";
import React, { useEffect, useRef, useState } from "react";
import * as faceapi from "face-api.js";
import SceanceListener from "@/utils/SceanceListener";
// import { echo } from "@/lib/echo";
// import { getEcho } from "@/lib/echo";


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

  const [modelsLoaded, setModelsLoaded] = useState(false);

  const [mode, setMode] = useState('attendance'); // 'attendance' or 'enrollment'
  const [phase, setPhase] = useState(1);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const intervalRef = useRef(null);

  // Chargement des modèles face-api.js
  useEffect(() => {
    const loadModels = async () => {
      try {
        await faceapi.nets.tinyFaceDetector.loadFromUri('/models');
        await faceapi.nets.faceLandmark68Net.loadFromUri('/models');
        await faceapi.nets.faceRecognitionNet.loadFromUri('/models');
        setModelsLoaded(true);
      } catch (error) {
        console.error('Erreur lors du chargement des modèles:', error);
      }
    };
    loadModels();
  }, []);

  // Écoute des événements Echo
  useEffect(() => {
    // const echo = getEcho();
    // const channel = echo.channel("sceance-channel")

    // channel.listen(".sceance.started", (data) => {
    //   console.log("🟢 Séance démarrée", data);
    //   // Exemple: activer le mode attendance, setSelectedCourse, etc.
    // });

    // channel.listen(".sceance.ended", (data) => {
    //   console.log("🔴 Séance terminée", data);
    //   stopCamera(true);
    // });

    // return () => {
      stopCamera(true);
    //   echo.leave("sceance-channel");
    // };
  }, []);

  // Fonctions formulaire cours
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
    setPhase(2);
    startCamera();
  };

  const mockStudents = () => [
    { id_etudiant: 1, num_matricule: '148292', nom: 'Rakotoarisoa', prenom: 'Jean' },
    { id_etudiant: 2, num_matricule: '148293', nom: 'Andriamampianina', prenom: 'Sophie' },
    { id_etudiant: 3, num_matricule: '148294', nom: 'Razafindrakoto', prenom: 'Michel' }
  ];

  // Camera
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 1280, height: 720, facingMode: 'user' }, audio: false });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setCameraReady(true);
      }

      if (mode === 'attendance') {
        intervalRef.current = setInterval(() => {
          if (cameraReady) captureAndSend();
        }, 2000);
      }
    } catch (err) {
      console.error('Impossible d\'accéder à la caméra', err);
      alert("Impossible d'accéder à la caméra. Vérifie les permissions.");
    }
  };

  const stopCamera = (force = false) => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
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

  // Reconnaissance faciale
  const captureAndSend = async () => {
    const video = videoRef.current;
    if (!video || !modelsLoaded) return;

    try {
      const detection = await faceapi.detectSingleFace(video, new faceapi.TinyFaceDetectorOptions())
        .withFaceLandmarks()
        .withFaceDescriptor();

      if (!detection) return;

      if (mode === 'attendance' && selectedCourse) {
        const currentDescriptor = detection.descriptor;
        const res = await fetch(`http://localhost:8000/api/cours/${selectedCourse.id}/descriptors`);
        if (!res.ok) return;

        const descriptors = await res.json();
        let minDistance = Infinity;
        let matchedUser = null;

        descriptors.forEach(d => {
          const dist = faceapi.euclideanDistance(currentDescriptor, new Float32Array(d.descriptor));
          if (dist < minDistance) {
            minDistance = dist;
            matchedUser = d.user_id;
          }
        });

        if (minDistance < 0.6 && matchedUser) {
          const attendanceRes = await fetch('http://localhost:8000/api/attendance', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              user_id: matchedUser,
              confidence: 1 - minDistance,
              id_cours: selectedCourse.id
            })
          });

          if (attendanceRes.ok) {
            const data = await attendanceRes.json();
            handleStudentDetected(data);
          }
        }
      }
    } catch (err) {
      console.warn('Erreur lors de la reconnaissance:', err);
    }
  };

  const captureForEnrollment = () => {
    if (cameraReady) captureAndSend();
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

  // JSX rendu
  return (
    <div className="min-h-screen p-6 bg-gradient-to-br from-indigo-50 to-purple-50 text-gray-800">
      <div className="max-w-6xl mx-auto">
        <SceanceListener></SceanceListener>
        <Header mode={mode} setMode={setMode} modelsLoaded={modelsLoaded} />

        {mode === 'attendance' && phase === 1 && <PhaseSelection
          levels={levels}
          selectedLevel={selectedLevel}
          setSelectedLevel={setSelectedLevel}
          courseForm={courseForm}
          handleCourseFormChange={handleCourseFormChange}
          addCourse={addCourse}
          courses={courses}
          selectCourse={selectCourse}
        />}

        {mode === 'attendance' && phase === 2 && selectedCourse && <PhaseCamera
          selectedCourse={selectedCourse}
          videoRef={videoRef}
          canvasRef={canvasRef}
          currentDetection={currentDetection}
          stopCamera={stopCamera}
          students={students}
          detectedStudents={detectedStudents}
        />}

        {mode === 'enrollment' && (
          <div className="bg-white rounded-xl shadow p-6">
            <h2 className="text-xl font-bold mb-4">Enrôlement des visages</h2>
            <div className="relative">
              <video ref={videoRef} className="w-full max-w-md mx-auto border rounded" autoPlay muted />
              <canvas ref={canvasRef} className="hidden" />
            </div>
            <div className="mt-4 flex gap-4 justify-center">
              <button onClick={startCamera} className="px-4 py-2 bg-green-500 text-white rounded">Démarrer Caméra</button>
              <button onClick={captureForEnrollment} className="px-4 py-2 bg-blue-500 text-white rounded" disabled={!cameraReady}>Capturer Visage</button>
              <button onClick={() => stopCamera()} className="px-4 py-2 bg-red-500 text-white rounded">Arrêter</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}


// 'use client'
// import { PhaseCamera, PhaseSelection } from "@/components/recognitionfunc";
// import React, { useEffect, useRef, useState } from "react";
// import * as faceapi from 'face-api.js';
// import { echo } from "@/lib/echo";

// export default function TwoStepAttendance() {
//   const NIVEAUX = ["L1", "L2", "L3", "M1", "M2"].map((code, i) => ({ id: i + 1, code }));
//   const [levels] = useState(NIVEAUX);
//   const [selectedLevel, setSelectedLevel] = useState(null);

//   const [courses, setCourses] = useState([]);
//   const [courseForm, setCourseForm] = useState({ matiere: "", debut: "07:00", fin: "09:00", salle: "", professeur: "" });

//   const [selectedCourse, setSelectedCourse] = useState(null);
//   const [students, setStudents] = useState([]);

//   const [detectedStudents, setDetectedStudents] = useState([]);
//   const [currentDetection, setCurrentDetection] = useState(null);
//   const [cameraReady, setCameraReady] = useState(false);

//   const [modelsLoaded, setModelsLoaded] = useState(false);

//   const [mode, setMode] = useState('attendance'); // 'attendance' or 'enrollment'

//   const [phase, setPhase] = useState(1);

//   const videoRef = useRef(null);
//   const canvasRef = useRef(null);
//   const intervalRef = useRef(null);

//   useEffect(() => {
//     const loadModels = async () => {
//       try {
//         await faceapi.nets.tinyFaceDetector.loadFromUri('/models');
//         await faceapi.nets.faceLandmark68Net.loadFromUri('/models');
//         await faceapi.nets.faceRecognitionNet.loadFromUri('/models');
//         setModelsLoaded(true);
//       } catch (error) {
//         console.error('Erreur lors du chargement des modèles:', error);
//       }
//     };
//     loadModels();

//     // Écouter les événements de broadcasting pour les séances
//     const channel = echo.channel("sceance-channel");
//     channel
//       .listen(".sceance.started", (data) => {
//         console.log("🟢 Séance démarrée pour pointage", data);
//         // Ici, vous pouvez récupérer les détails de la séance et activer le mode pointage
//         // Par exemple, fetch la séance et définir selectedCourse, setMode('attendance')
//       })
//       .listen(".sceance.ended", (data) => {
//         console.log("🔴 Séance terminée", data);
//         // Désactiver le mode pointage ou notifier
//       });

//     return () => {
//       stopCamera(true);
//       echo.leave("sceance-channel");
//     };
//   }, []);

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
//     setCourseForm({ matiere: "", debut: "07:00", fin: "09:00", salle: "", professeur: "" });
//   };

//   const selectCourse = (course) => {
//     setSelectedCourse(course);

//     // fetch(`http://localhost:8000/api/cours/${course.id}/etudiants`)
//     //   .then(async res => {
//     //     if (res.ok) {
//     //       const data = await res.json();
//     //       setStudents(data);
//     //     } else {
//     //       setStudents(mockStudents());
//     //     }
//     //   })
//     //   .catch(() => setStudents(mockStudents()));

//     setPhase(2);
//     startCamera();
//   };

//   const mockStudents = () => [
//     { id_etudiant: 1, num_matricule: '148292', nom: 'Rakotoarisoa', prenom: 'Jean' },
//     { id_etudiant: 2, num_matricule: '148293', nom: 'Andriamampianina', prenom: 'Sophie' },
//     { id_etudiant: 3, num_matricule: '148294', nom: 'Razafindrakoto', prenom: 'Michel' }
//   ];

//   const startCamera = async () => {
//     try {
//       const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 1280, height: 720, facingMode: 'user' }, audio: false });
//       if (videoRef.current) {
//         videoRef.current.srcObject = stream;
//         await videoRef.current.play();
//         setCameraReady(true);
//       }

//       if (mode === 'attendance') {
//         intervalRef.current = setInterval(() => {
//           if (cameraReady) captureAndSend();
//         }, 2000);
//       }

//     } catch (err) {
//       console.error('Impossible d\'accéder à la caméra', err);
//       alert("Impossible d'accéder à la caméra. Vérifie les permissions.");
//     }
//   };

//   const stopCamera = (force = false) => {
//     if (intervalRef.current) {
//       clearInterval(intervalRef.current);
//       intervalRef.current = null;
//       setPhase(1);
//     }

//     const video = videoRef.current;
//     if (video && video.srcObject) {
//       video.srcObject.getTracks().forEach(t => t.stop());
//       video.srcObject = null;
//     }
//     setCameraReady(false);

//     if (!force) {
//       setPhase(1);
//       setSelectedCourse(null);
//       setDetectedStudents([]);
//       setCurrentDetection(null);
//     }
//   };

//   const captureAndSend = async () => {
//     const video = videoRef.current;
//     if (!video || !modelsLoaded) return;

//     try {
//       const detection = await faceapi
//         .detectSingleFace(video, new faceapi.TinyFaceDetectorOptions())
//         .withFaceLandmarks()
//         .withFaceDescriptor();

//       if (!detection) return;

//       if (mode === 'enrollment') {
//         // Enrôlement
//         const userId = prompt('Entrez l\'ID utilisateur:'); // Simple prompt, à améliorer
//         if (userId) {
//           await fetch('http://localhost:8000/api/face/register', {
//             method: 'POST',
//             headers: { 'Content-Type': 'application/json' },
//             body: JSON.stringify({
//               user_id: parseInt(userId),
//               descriptor: Array.from(detection.descriptor)
//             })
//           });
//           alert('Visage enregistré!');
//         }
//       } else if (mode === 'attendance' && selectedCourse) {
//         // Pointage
//         const currentDescriptor = detection.descriptor;

//         // Récupérer les descripteurs des étudiants du cours
//         const res = await fetch(`http://localhost:8000/api/cours/${selectedCourse.id}/descriptors`);
//         if (!res.ok) return;

//         const descriptors = await res.json();

//         // Comparer localement
//         let minDistance = Infinity;
//         let matchedUser = null;

//         descriptors.forEach(d => {
//           const dist = faceapi.euclideanDistance(currentDescriptor, new Float32Array(d.descriptor));
//           if (dist < minDistance) {
//             minDistance = dist;
//             matchedUser = d.user_id;
//           }
//         });

//         if (minDistance < 0.6 && matchedUser) {
//           // Reconnu, envoyer le pointage
//           const attendanceRes = await fetch('http://localhost:8000/api/attendance', {
//             method: 'POST',
//             headers: { 'Content-Type': 'application/json' },
//             body: JSON.stringify({
//               user_id: matchedUser,
//               confidence: 1 - minDistance,
//               id_cours: selectedCourse.id
//             })
//           });

//           if (attendanceRes.ok) {
//             const data = await attendanceRes.json();
//             handleStudentDetected(data);
//           }
//         }
//       }
//     } catch (err) {
//       console.warn('Erreur lors de la reconnaissance:', err);
//     }
//   };

//   const captureForEnrollment = () => {
//     if (cameraReady) captureAndSend();
//   };

//   const handleStudentDetected = (data) => {
//     const etu = data.etudiant;
//     const confiance = data.confiance ?? 0;

//     if (detectedStudents.find(s => s.id_etudiant === etu.id_etudiant)) return;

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
//     }, 1000);
//     }

//   return (
//     <div className="min-h-screen p-6 bg-gradient-to-br from-indigo-50 to-purple-50 text-gray-800">
//       <div className="max-w-6xl mx-auto">
//         <Header mode= {mode} setMode={setMode} modelsLoaded={modelsLoaded}/>

//         {mode === 'attendance' && phase === 1 && <PhaseSelection
//           levels={levels}
//           selectedLevel={selectedLevel}
//           setSelectedLevel={setSelectedLevel}
//           courseForm={courseForm}
//           handleCourseFormChange={handleCourseFormChange}
//           addCourse={addCourse}
//           courses={courses}
//           selectCourse={selectCourse}
//         />}

//         {mode === 'attendance' && phase === 2 && selectedCourse && <PhaseCamera
//           selectedCourse={selectedCourse}
//           videoRef={videoRef}
//           canvasRef={canvasRef}
//           currentDetection={currentDetection}
//           stopCamera={stopCamera}
//           students={students}
//           detectedStudents={detectedStudents}
//         />}

//         {mode === 'enrollment' && (
//           <div className="bg-white rounded-xl shadow p-6">
//             <h2 className="text-xl font-bold mb-4">Enrôlement des visages</h2>
//             <div className="relative">
//               <video ref={videoRef} className="w-full max-w-md mx-auto border rounded" autoPlay muted />
//               <canvas ref={canvasRef} className="hidden" />
//             </div>
//             <div className="mt-4 flex gap-4 justify-center">
//               <button onClick={startCamera} className="px-4 py-2 bg-green-500 text-white rounded">Démarrer Caméra</button>
//               <button onClick={captureForEnrollment} className="px-4 py-2 bg-blue-500 text-white rounded" disabled={!cameraReady}>Capturer Visage</button>
//               <button onClick={() => stopCamera()} className="px-4 py-2 bg-red-500 text-white rounded">Arrêter</button>
//             </div>
//           </div>
//         )}
//       </div>
//     </div>
//   )
// }


// --- Sous-composants pour clarity ---
const Header = ({mode, setMode, modelsLoaded}) => (

  <div className="bg-white rounded-xl shadow p-6 mb-6">
    <div className="flex items-center justify-between mb-4">
      <div>
        <h1 className="text-2xl font-bold">Système de reconnaissance faciale</h1>
        <p className="text-sm text-gray-900">Mode: {mode === 'attendance' ? 'Pointage' : 'Enrôlement'}</p>
      </div>
      <div className="text-sm text-gray-700">Date: {new Date().toLocaleDateString()}</div>
    </div>
    <div className="flex gap-4">
      <button
        onClick={() => setMode('enrollment')}
        className={`px-4 py-2 rounded ${mode === 'enrollment' ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}
      >
        Mode Enrôlement
      </button>
      <button
        onClick={() => setMode('attendance')}
        className={`px-4 py-2 rounded ${mode === 'attendance' ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}
      >
        Mode Pointage
      </button>
    </div>
    {!modelsLoaded && <p className="text-yellow-600 mt-2">Chargement des modèles...</p>}
  </div>
);
