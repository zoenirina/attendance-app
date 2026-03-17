"use client";

import React, { useEffect, useRef, useState } from "react";
import * as faceapi from "face-api.js";
import { getEcho } from "@/lib/echo";
import { PhaseCamera, PhaseSelection } from "@/components/recognitionfunc";

export default function AutomaticAttendanceSystem() {
  // États de l'application
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [mode, setMode] = useState('attendance');
  const [phase, setPhase] = useState(1);
  const [cameraReady, setCameraReady] = useState(false);
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [detectedStudents, setDetectedStudents] = useState([]);
  const [currentDetection, setCurrentDetection] = useState(null);
  const [attendanceList, setAttendanceList] = useState([]); // Liste complète du pointage
  const [sessionActive, setSessionActive] = useState(false);
  const [rosterStudents, setRosterStudents] = useState([]); // Liste des étudiants de la classe
  const [countdown, setCountdown] = useState(null);
  const countdownRef = useRef(null)
  const recognitionBuffer = useRef({});


  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const intervalRef = useRef(null);

  // 1. Chargement des modèles au montage
  useEffect(() => {
    const loadModels = async () => {
      try {
        const MODEL_URL = '/models';
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
          faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL)
        ]);
        setModelsLoaded(true);
      } catch (error) {
        console.error('Erreur modèles face-api:', error);
      }
    };
    loadModels();
  }, []);

  useEffect(() => {
  if (!modelsLoaded) return;

  const echo = getEcho();
  if (!echo) return;

  const channel = echo.channel("sceances");

  channel.listen(".sceance.started", e => {
    handleAutomaticStart({
      classe_id: e.sceance.classe_id,
      sceance_id: e.sceance.id,
    });
  });

  channel.listen(".sceance.ended", async () => {
    await submitAllAttendance();
    stopCamera(true);
  });

  return () => {
    echo.leave("sceances");
  };
}, [modelsLoaded]);


//   // 2. Listener Automatique (Laravel Echo)
//   useEffect(() => {
//     const echo = getEcho();
//     if (!echo) return;

//     const channel = echo.channel("sceances");

//     channel.listen(".sceance.started", (e) => {
//       console.log("Evénement: Séance détectée à distance:", e);
//       // 'e' contient classe_id et sceance_id
//       handleAutomaticStart({
//         classe_id: e.sceance.classe_id,
//         sceance_id: e.sceance.id,
//       });
//     });

//     channel.listen(".sceance.ended", async () => {
//       console.log("Evénement: Fin de séance reçue");
//       await submitAllAttendance();
//       stopCamera(true);
//     });

//     return () => {
//       echo.leave("sceances");
//       if (intervalRef.current) clearInterval(intervalRef.current);
//     };
//   }, [modelsLoaded, attendanceList]);

  const handleAutomaticStart = (courseData) => {
    setSelectedCourse(courseData);
    setPhase(2);
    setMode('attendance');
    setSessionActive(true);
    setAttendanceList([]); // Réinitialiser la liste pour chaque nouvelle séance
    setDetectedStudents([]);
    // Récupérer la liste des étudiants de la classe via classe_id
    (async () => {
      try {
        if (courseData?.classe_id) {
          const res = await fetch(`${process.env.NEXT_PUBLIC_API}/classes/${courseData.classe_id}/etudiants`);
          if (res.ok) {
            const students = await res.json();
            setRosterStudents(students || []);
          } else {
            console.warn('Impossible de charger la liste des étudiants, status:', res.status);
          }
        }
      } catch (err) {
        console.error('Erreur fetch roster:', err);
      }
      // lancer le compte à rebours avant d'allumer la caméra
      startCountdown();
    })();
  };

  // Démarre un compte à rebours 3..1 puis appelle startCamera
  const startCountdown = (seconds = 3) => {
    // si caméra déjà allumée, ne rien faire
    if (cameraReady) return;
    // clear éventuel ancien timer
    if (countdownRef.current) {
      clearInterval(countdownRef.current);
      countdownRef.current = null;
    }
    let n = seconds;
    setCountdown(n);
    countdownRef.current = setInterval(() => {
      n -= 1;
      if (n <= 0) {
        clearInterval(countdownRef.current);
        countdownRef.current = null;
        setCountdown(null);
        startCamera();
        return;
      }
      setCountdown(n);
    }, 1000);
  };

  const toggleCamera = () => {
    if (cameraReady) {
      stopCamera(true);
      if (countdownRef.current) {
        clearInterval(countdownRef.current);
        countdownRef.current = null;
        setCountdown(null);
      }
    } else {
      // si session active et on veut démarrer à main, lancer le compte à rebours
      startCountdown();
    }
  };

  // 3. Gestion de la Caméra
//   const startCamera = async () => {
//   const stream = await navigator.mediaDevices.getUserMedia({
//     video: { width: 1280, height: 720 },
//     audio: false,
//   });

//   videoRef.current.srcObject = stream;

//   videoRef.current.onloadedmetadata = () => {
//     videoRef.current.play();
//     setCameraReady(true);
//     launchDetectionLoop();
//   };
// };

  const startCamera = async () => {
//     try {
      // attendre que le node video soit monté
      let attempts = 0;
      while (!videoRef.current && attempts < 20) {
        await new Promise(r => setTimeout(r, 100));
        attempts += 1;
      }
      if (!videoRef.current) {
        console.error('startCamera: videoRef non disponible');
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { width: 1280, height: 720 }, 
        audio: false 
      });
      // protéger contre null
      if (!videoRef.current) {
        // improbable mais on vérifie
        stream.getTracks().forEach(t => t.stop());
        console.error('startCamera: videoRef est devenu null après getUserMedia');
        return;
      }
      videoRef.current.srcObject = stream;
      try {
        await videoRef.current.play();
      } catch (e) {
        console.warn('video.play() rejeté:', e);
      }
      setCameraReady(true);
      // Lancer la boucle de détection
      launchDetectionLoop();
//     } catch (err) {
//       console.error("Erreur Caméra:", err);
//     }
  };

const stopCamera = (resetAll = false) => {
  if (intervalRef.current) {
    clearInterval(intervalRef.current);
    intervalRef.current = null;
  }

  if (videoRef.current?.srcObject) {
    videoRef.current.srcObject.getTracks().forEach(t => t.stop());
  }

  setCameraReady(false);
  setSessionActive(false);

  if (resetAll) {
    setPhase(1);
    setSelectedCourse(null);
    setAttendanceList([]);
    setDetectedStudents([]);
  }
};


  // 4. Boucle de détection et comparaison
  const launchDetectionLoop = () => {
  if (intervalRef.current) return;

  const options = new faceapi.TinyFaceDetectorOptions({
    inputSize: 416,
    scoreThreshold: 0.4,
  });

  intervalRef.current = setInterval(async () => {
    if (!videoRef.current || !modelsLoaded) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (!video.videoWidth || !video.videoHeight) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const detections = await faceapi
      .detectAllFaces(video, options)
      .withFaceLandmarks()
      .withFaceDescriptors();

    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const resized = faceapi.resizeResults(detections, {
      width: video.videoWidth,
      height: video.videoHeight,
    });

    faceapi.draw.drawDetections(canvas, resized);
    faceapi.draw.drawFaceLandmarks(canvas, resized);

    console.log("Visages détectés :", detections.length);

    if (detections.length > 0) {
      processRecognition(detections[0].descriptor);
    }
  }, 700);
};

//   const launchDetectionLoop = () => {
//     const options = new faceapi.TinyFaceDetectorOptions({ inputSize: 224, scoreThreshold: 0.25 });
//     intervalRef.current = setInterval(async () => {
//       if (!videoRef.current || !modelsLoaded) return;
//       try {
//         // ajuster la taille du canvas pour correspondre à la vidéo
//         if (canvasRef.current && videoRef.current.videoWidth && videoRef.current.videoHeight) {
//           canvasRef.current.width = videoRef.current.videoWidth;
//           canvasRef.current.height = videoRef.current.videoHeight;
//         }

//         const detections = await faceapi.detectAllFaces(videoRef.current, options).withFaceLandmarks().withFaceDescriptors();
//         console.debug('detections count:', detections.length);

//         if (canvasRef.current) {
//           const dims = faceapi.matchDimensions(canvasRef.current, videoRef.current, true);
//           const resized = faceapi.resizeResults(detections, dims);
//           const ctx = canvasRef.current.getContext('2d');
//           if (ctx) ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
//           faceapi.draw.drawDetections(canvasRef.current, resized);
//           faceapi.draw.drawFaceLandmarks(canvasRef.current, resized);
//         }

//         if (detections.length > 0 && selectedCourse) {
//           // utiliser le premier visage détecté pour la reconnaissance
//           processRecognition(detections[0].descriptor);
//           console.log('Visage détecté');
//         } else {
//           console.log('Aucun visage détecté');
//         }
//       } catch (err) {
//         console.error('Erreur during detection loop:', err);
//       }
//     }, 500); // Analyse toutes les 0.5s pour debug
//   };

const processRecognition = async (currentDescriptor) => {
  if (!rosterStudents || rosterStudents.length === 0) return

  let bestMatch = {
    distance: Number.POSITIVE_INFINITY,
    userId: null,
  };

  for (const student of rosterStudents) {
    if (!student.encodage_facial) continue

    let encodings;
    try {
      encodings =
        typeof student.encodage_facial === "string"
          ? JSON.parse(student.encodage_facial)
          : student.encodage_facial;
    } catch {
      continue;
    }

    // Normaliser → tableau de tableaux
    const descriptorsArray = Array.isArray(encodings[0])
      ? encodings
      : [encodings];

    for (const desc of descriptorsArray) {
      if (!Array.isArray(desc) || desc.length !== 128) continue

      const storedDescriptor = new Float32Array(desc);
      const distance = faceapi.euclideanDistance(
        currentDescriptor,
        storedDescriptor
      );

      if (distance < bestMatch.distance) {
        bestMatch = { distance, userId: student.id };
      }
    }
  }

    console.log(
    "Distance →",
    bestMatch.distance,
    "Étudiant →",
    bestMatch.userId
    )

  if (bestMatch.userId && bestMatch.distance < 0.6) {
    sendAttendance(bestMatch.userId, bestMatch.distance);
  }
};


//   const processRecognition = async (currentDescriptor) => {
//     try {
//       if (rosterStudents && rosterStudents.length > 0) {
//         let bestMatch = { distance: 1, userId: null };

//         rosterStudents.forEach(student => {
//           try {
//             if (!student.encodage_facial) return;
//             const enc = typeof student.encodage_facial === 'string' ? JSON.parse(student.encodage_facial) : student.encodage_facial;
//             if (!enc) return;
//             // gérer si enc est un tableau de nombres ou un tableau de tableaux (plusieurs encodages)
//             const descriptors = Array.isArray(enc[0]) ? enc : [enc];
//             descriptors.forEach(descArr => {
//               try {
//                 const stored = new Float32Array(descArr);
//                 const dist = faceapi.euclideanDistance(currentDescriptor, stored);
//                 if (dist < bestMatch.distance) {
//                   bestMatch = { distance: dist, userId: student.id };
//                 }
//               } catch (e) {
//               }
//             });
//           } catch (err) {
//           }
//         });

//         if (bestMatch.userId && bestMatch.distance < 0.55) {
//           sendAttendance(bestMatch.userId, bestMatch.distance);
//         }
//       } else {
//         // Fallback: si pas de roster, tenter l'ancien endpoint si present
//         if (selectedCourse?.id) {
//           const res = await fetch(`${process.env.NEXT_PUBLIC_API}/etudiants/${selectedCourse.id}/descriptors`);
//           if (res.ok) {
//             const registeredDescriptors = await res.json();
//             let bestMatch = { distance: 1, userId: null };
//             registeredDescriptors.forEach(d => {
//               const dist = faceapi.euclideanDistance(currentDescriptor, new Float32Array(d.descriptor));
//               if (dist < bestMatch.distance) {
//                 bestMatch = { distance: dist, userId: d.user_id };
//               }
//             });
//             if (bestMatch.distance < 0.55) {
//               sendAttendance(bestMatch.userId, bestMatch.distance);
//             }
//           }
//         }
//       }
//     } catch (err) {
//       console.error("Erreur reconnaissance:", err);
//     }
//   };



// Ajouter localement l'étudiant au pointage (évite les posts répétés)


const sendAttendance = (userId, distance) => {
  if (!sessionActive) return;

  const now = Date.now();

  if (!recognitionBuffer.current[userId]) {
    recognitionBuffer.current[userId] = [];
  }

  recognitionBuffer.current[userId].push({ distance, time: now });

  recognitionBuffer.current[userId] =
    recognitionBuffer.current[userId].filter(d => now - d.time < 2000);

  const avgDistance =
    recognitionBuffer.current[userId].reduce((s, d) => s + d.distance, 0) /
    recognitionBuffer.current[userId].length;

  // BLOQUER ICI
  if (avgDistance > 0.6) return;

  if (attendanceList.find(a => a.user_id === userId)) return;

  const newAttendance = {
    user_id: userId,
    sceance_id: selectedCourse?.sceance_id,
    confidence: 1 - avgDistance
  };

  setAttendanceList(prev => [...prev, newAttendance]);

  if (!detectedStudents.find(s => s.user_id === userId)) {
    setCurrentDetection({ user_id: userId, confidence: 1 - avgDistance });
    setDetectedStudents(prev => [...prev, { user_id: userId }]);
    setTimeout(() => setCurrentDetection(null), 2000);
  }

  console.log(`✓ Étudiant reconnu: ${userId} confiance ${(1 - avgDistance).toFixed(2)}`);
};


  // Soumettre tous les pointages à la fin de la séance
  const submitAllAttendance = async () => {
    if (attendanceList.length === 0) {
      console.log("Aucun étudiant à pointer");
      return;
    }

    try {
      console.log(`Envoi du pointage pour ${attendanceList.length} étudiants...`, attendanceList," Etudiants :", rosterStudents);
      const res = await fetch(`${process.env.NEXT_PUBLIC_API}/attendance/batch`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sceance_id: selectedCourse?.sceance_id,
          classe_id: selectedCourse?.classe_id,
          students: attendanceList
        })
      });

      if (res.ok) {
        const data = await res.json();
        console.log("Pointage envoyé avec succès", data);
        setAttendanceList([]);
      } else {
        console.error("Erreur lors de l'envoi du pointage", res.status);
      }
    } catch (err) {
      console.error("Erreur réseau lors de l'envoi du pointage:", err);
    }
  };

  return (
    <div className="p-6">
      <div className="mb-4 flex items-center gap-3">
        <button
          onClick={toggleCamera}
          className="px-3 py-2 bg-indigo-600 text-white rounded"
        >
          {cameraReady ? 'Éteindre caméra' : 'Allumer caméra'}
        </button>
        {countdown !== null && (
          <div className="text-lg font-bold">Démarrage dans : {String(countdown)}</div>
        )}
        {sessionActive && (
          <div className="text-sm text-gray-600">Séance active</div>
        )}
      </div>
      {/* <Header mode={mode} setMode={setMode} modelsLoaded={modelsLoaded} /> */}
      
      {/* Affichage conditionnel selon la phase */}
      {phase === 1 ? (
        <div className="text-center p-10 border-2 border-dashed rounded-xl">
            <p className="animate-pulse text-indigo-600">En attente du signal de démarrage d'une séance...</p>
        </div>
      ) : (
        // <PhaseCamera
        //   selectedCourse={selectedCourse}
        //   videoRef={videoRef}
        //   currentDetection={currentDetection}
        //   stopCamera={() => stopCamera(true)}
        //   detectedStudents={detectedStudents}
        //   students={rosterStudents}
        // />

         <div className="mt-6 grid grid-cols-1 gap-6">
      {/* Caméra */}
      <div className="col-span-2 bg-white rounded-xl shadow overflow-hidden max-w-[850px] w-[850px] mx-auto">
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
            <div className="flex justify-between text-sm"><span>Absents</span><strong>{ rosterStudents?.length ? rosterStudents?.length - detectedStudents?.length : 0}</strong></div>
            <div className="flex justify-between text-sm"><span>Total inscrits</span><strong>{rosterStudents?.length}</strong></div>
            {/* <div className="mt-3 text-sm">Taux: <strong>{tauxPresence}%</strong></div> */}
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
      )}
    </div>
  );
}