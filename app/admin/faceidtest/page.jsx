//mandeha ty code ty
"use client";

import React, { useEffect, useRef, useState } from "react";
import * as faceapi from "face-api.js";
import { getEcho } from "@/lib/echo"; 
import { Calendar, Plus } from "lucide-react";
import { toast } from "sonner";


 const MATCH_THRESHOLD = 0.45; // Seuil de reconnaissance
const MIN_FACE_SIZE = 80;
const FRAMES_FOR_CONFIRMATION = 5;

export default function FaceIdTest() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const intervalRef = useRef(null);
  const attendanceRef = useRef(new Map());
  const sceanceIdRef = useRef(null);


const [sceanceId, setSceanceId] = useState(null);
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [status, setStatus] = useState("Initialisation…");
  const [distance, setDistance] = useState(null);
  const [matched, setMatched] = useState(null);
  const [attendance, setAttendance] = useState([]);
  const [studentListWithFaceid, setStudentListWithFaceid] = useState([]);
   const [cameraReady, setCameraReady] = useState(false);
   const [countdown, setCountdown] = useState(null);
   const countdownRef = useRef(null);

  /* =============================
     Chargement des modèles
  ============================== */
  useEffect(() => {
    const loadModels = async () => {
      const MODEL_URL = "/models";
      try {
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
          faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
        ]);
        setModelsLoaded(true);
        setStatus("Modèles chargés");
      } catch (e) {
        console.error(e);
        setStatus("Erreur chargement modèles");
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
      console.log("Sceance started event received:", e)
      sceanceIdRef.current = e.sceance.id
      setSceanceId(e.sceance.id)
      handleAutomaticStart(e.sceance)
    })
  
    channel.listen(".sceance.ended", async () => {
      await submitAllAttendance()
      stopCamera(true)
    });
  
    return () => {
      echo.leave("sceances")
    };
  }, [modelsLoaded])

  useEffect(() => {
  if (studentListWithFaceid.length === 0) return;

  attendanceRef.current.clear();

  studentListWithFaceid.forEach(student => {
    attendanceRef.current.set(student.id, {
      userId: student.id,
      nom: student.nom,
      present: false,
      distance: Infinity,
      distances: []
    });
  });

  console.log("Attendance prête → démarrage caméra");
  startCamera();

}, [studentListWithFaceid]);



//   useEffect(() => {
//   if (studentListWithFaceid.length === 0) return;

//   attendanceRef.current.clear()

//   studentListWithFaceid.forEach(student => {
//     attendanceRef.current.set(student.id, {
//       userId: student.id,
//       nom: student.nom,
//       present: false,
//       distance: Infinity,
//     });
//   });

//   console.log("Attendance initialisée:", attendanceRef.current);
// }, [studentListWithFaceid]);


  /* =============================
     Caméra
  ============================== */
  const startCamera = async () => {
     let attempts = 0;
      while (!videoRef.current && attempts < 20) {
        await new Promise(r => setTimeout(r, 100));
        attempts += 1;
      }
      if (!videoRef.current) {
        console.error('startCamera: videoRef non disponible');
        return;
      }
    setCameraReady(true);

    const stream = await navigator.mediaDevices.getUserMedia({
      video: { width: 1280, height: 720 },
      audio: false,
    });
    videoRef.current.srcObject = stream;
    await videoRef.current.play();
    setStatus("Caméra active");
      if (attendanceRef.current.size === 0) {
  console.warn("Attendance non initialisée");
  return;
}
    testFaceId();
  }

  const stopCamera = () => {
    setCameraReady(false);

    if (videoRef.current?.srcObject) {
      videoRef.current.srcObject.getTracks().forEach(t => t.stop());
    }
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setStatus("Caméra arrêtée");
  }

  const handleAutomaticStart = (sceance) => {
    // setSelectedSceance(sceance)
    // setSessionActive(true);
    // setAttendanceList([]); // Réinitialiser la liste pour chaque nouvelle séance
    // setDetectedStudents([]);
    // Récupérer la liste des étudiants de la classe via classe_id
    (async () => {
      try {
        if (sceance?.classe_id) {
          const res = await fetch(`${process.env.NEXT_PUBLIC_API}/classes/${sceance.classe_id}/etudiants`);
          if (res.ok) {
            const students = await res.json();
            console.log("Liste des étudiants avec encodage facial:", students);
            setStudentListWithFaceid(students || [])

            if (students && students.length > 0) {
              startCountdown();
            } else {
              console.warn("Aucun étudiant trouvé pour cette classe");
            }

          } else {
            console.warn('Impossible de charger la liste des étudiants, status:', res.status);
          }
        }
      } catch (err) {
        console.error('Erreur fetch roster:', err);
      }
      // lancer le compte à rebours avant d'allumer la caméra
      // startCountdown();
    })();
  };

  /* =============================
     Test reconnaissance
  ============================== */
const testFaceId = async () => {
  if (!modelsLoaded) return;
  if (intervalRef.current) return;

  setStatus("Analyse du visage…");

  const options = new faceapi.TinyFaceDetectorOptions({
    inputSize: 416,
    scoreThreshold: 0.6,
  });

  intervalRef.current = setInterval(async () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (!video || !canvas) return;
    if (!video.videoWidth || !video.videoHeight) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const detections = await faceapi
      .detectAllFaces(video, options)
      .withFaceLandmarks()
      .withFaceDescriptors();

    // aucun visage
    if (!detections || detections.length === 0) {
      setMatched(false);
      setStatus("Aucun visage détecté");
      return;
    }

    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const resized = faceapi.resizeResults(detections, {
      width: video.videoWidth,
      height: video.videoHeight,
    });

    faceapi.draw.drawDetections(canvas, resized);
    faceapi.draw.drawFaceLandmarks(canvas, resized);

    // POUR CHAQUE VISAGE DÉTECTÉ
for (const detection of detections) {
  const box = detection.detection.box;
  if (box.width < MIN_FACE_SIZE || box.height < MIN_FACE_SIZE) continue;

  const liveDescriptor = detection.descriptor; // NE PAS normaliser

  for (const [userId, student] of attendanceRef.current) {
    if (student.present) continue;

    const storedStudent = studentListWithFaceid.find(s => s.id === userId);
    if (!storedStudent?.encodage_facial) continue;

    const storedDescriptors = parseDescriptors(storedStudent.encodage_facial);
    if (storedDescriptors.length === 0) continue;

    let minDistance = Infinity;

    for (const storedDesc of storedDescriptors) {
      const d = faceapi.euclideanDistance(
        liveDescriptor,
        new Float32Array(storedDesc)
      );
      if (d < minDistance) minDistance = d;
    }

    // BUFFER multi-frames
    const current = attendanceRef.current.get(userId);

if (!current.distances) {
  current.distances = [];
}

current.distances.push(minDistance);

if (current.distances.length > FRAMES_FOR_CONFIRMATION) {
  current.distances.shift();
}

const avgDistance =
  current.distances.reduce((a, b) => a + b, 0) /
  current.distances.length;

// console.log(`Test ${current.nom} → ${avgDistance.toFixed(3)}`);

if (avgDistance < MATCH_THRESHOLD) {
  attendanceRef.current.set(userId, {
    ...current,
    present: true,
    distance: avgDistance,
  });

  console.log(` Présent confirmé : ${current.nom}`);
}
  }
}


    // SYNC UI
    const attendanceList = Array.from(attendanceRef.current.values());
    setAttendance(attendanceList);

    const anyPresent = attendanceList.some(s => s.present);

    setMatched(anyPresent);
    setStatus(
      anyPresent
        ? "Présence détectée ✅"
        : "Aucune présence détectée ❌"
    );

    // tous présents
    if (attendanceList.length > 0 && attendanceList.every(s => s.present)) {
      stopCamera();
      setStatus("Tous les étudiants sont présents ✅");
      submitAllAttendance();
    }
  }, 700);
}

const parseDescriptors = (encodage) => {
  if (!encodage) return [];

  let parsed = encodage;

  if (typeof encodage === "string") {
    parsed = JSON.parse(encodage);
  }

  // un seul descriptor
  if (parsed.length === 128) {
    return [parsed.map(Number)];
  }

  // plusieurs descriptors
  return parsed.map(desc => desc.map(Number));
}

const submitAllAttendance = async () => {
  const attendanceList = Array.from(attendanceRef.current.values());

  // Transformation vers le format attendu par Laravel
  const students = attendanceList.map(item => ({
    id: item.userId, 
    present : item.present,
    confiance: 
      item.distance === null || item.distance === Infinity 
        ? 0 
        : item.distance
  }));

  console.log("Soumission de la présence:", "seance_id :",sceanceIdRef.current, 
    // "attendanceList:", attendanceList, 
    "Liste des étudiants à envoyer:", students);

  try {
    await fetch(`${process.env.NEXT_PUBLIC_API}/pointage`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ 
        students: students, 
        sceance_id: sceanceIdRef.current 
      }),
    });
    toast.success("Présence soumise avec succès");
  } catch (error) {
    console.error("Erreur lors de la soumission de la présence:", error);
    toast.error("Erreur lors de la soumission de la présence");
  }
}


// const parseDescriptors = (encodage) => {
//   if (!encodage) return [];
//   if (Array.isArray(encodage)) return encodage;

//   try {
//     const parsed = JSON.parse(encodage);
//     if (parsed.length === 128) return [parsed];
//     return parsed;
//   } catch {
//     return [];
//   }
// }


// const normalize = (v) => {
//   const norm = Math.sqrt(v.reduce((s, x) => s + x * x, 0));
//   return v.map(x => x / norm);
// }

  //  const testFaceId = async () => {
//   if (!modelsLoaded) return;
//   if (intervalRef.current) return;

//   setStatus("Analyse du visage…");

//   const options = new faceapi.TinyFaceDetectorOptions({
//     inputSize: 512,
//     scoreThreshold: 0.6,
//   });

//   intervalRef.current = setInterval(async () => {
//     const video = videoRef.current;
//     const canvas = canvasRef.current;

//     if (!video || !canvas) return;
//     if (!video.videoWidth || !video.videoHeight) return;

//     canvas.width = video.videoWidth;
//     canvas.height = video.videoHeight;

//     const detections = await faceapi
//       .detectAllFaces(video, options)
//       .withFaceLandmarks()
//       .withFaceDescriptors();

//     // Aucun visage
//     if (!detections || detections.length === 0) {
//       setMatched(false);
//       setStatus("Aucun visage détecté");
//       return;
//     }

//      const ctx = canvas.getContext("2d");
//         ctx.clearRect(0, 0, canvas.width, canvas.height);
    
//         const resized = faceapi.resizeResults(detections, {
//           width: video.videoWidth,
//           height: video.videoHeight,
//         });
    
//         faceapi.draw.drawDetections(canvas, resized);
//         faceapi.draw.drawFaceLandmarks(canvas, resized);

//     // 🧠 POUR CHAQUE VISAGE DÉTECTÉ
//     for (const detection of detections) {
//       const descriptor = detection.descriptor;
//       const box = detection.detection.box;

//       // ignorer visage trop petit
//       if (box.width < 80 || box.height < 80) continue;

//       // comparer UNIQUEMENT les absents
//       for (const [userId, student] of attendanceRef.current) {
//         if (student.present) continue;

//         let minDistance = Infinity;

//         const storedStudent = studentListWithFaceid.find(
//           s => s.id === userId
//         );

//         if (!storedStudent) continue;

//         const storedDescriptors = parseDescriptors(
//           storedStudent.encodage_facial
//         )

//         const liveDescriptor = normalize(Array.from(descriptor));

//         for (const storedDesc of storedDescriptors) {
//           const d = faceapi.euclideanDistance(
//             new Float32Array(liveDescriptor),
//             new Float32Array(normalize(storedDesc))
//           );
//           if (d < minDistance) minDistance = d;
//         }


//         // for (const storedDesc of storedDescriptors) {
//         //   const d = faceapi.euclideanDistance(
//         //     descriptor,
//         //     new Float32Array(storedDesc)
//         //   );
//         //   if (d < minDistance) minDistance = d;
//         // }


//         // for (const storedDesc of storedStudent.encodage_facial) {
//         //   const d = faceapi.euclideanDistance(
//         //     descriptor,
//         //     new Float32Array(storedDesc)
//         //   );
//         //   if (d < minDistance) minDistance = d;
//         // }

//         if (minDistance <= MATCH_THRESHOLD) {
//           attendanceRef.current.set(userId, {
//             ...student,
//             present: true,
//             distance: minDistance,
//           });

//           console.log(`Présent confirmé : ${student.nom}`);
//         }
//       }
//     }

//     // 🔄 SYNCHRO UI (OBLIGATOIRE)
//     const attendanceList = Array.from(
//       attendanceRef.current.values()
//     );

//     setAttendance(attendanceList);

//     const anyPresent = attendanceList.some(s => s.present);

//     setMatched(anyPresent);
//     setStatus(
//       anyPresent
//         ? "Présence détectée ✅"
//         : "Aucune présence détectée ❌"
//     );

//     // Tous présents → arrêt caméra
//     if (attendanceList.every(s => s.present)) {
//       stopCamera();
//       setStatus("Tous les étudiants sont présents ✅");
//       submitAllAttendance();
//     }
//   }, 700);
// }



  // const drawFace = (detection) => {
  //   const video = videoRef.current;
  //   const canvas = canvasRef.current;
  //   if (!canvasRef.current || !videoRef.current) return;

  //   const dims = faceapi.matchDimensions(canvasRef.current, videoRef.current, true);
  //   const resized = faceapi.resizeResults(detection, dims);

  //   const ctx = canvasRef.current.getContext("2d");
  //   ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);

  //   faceapi.draw.drawDetections(canvasRef.current, resized);
  //   faceapi.draw.drawFaceLandmarks(canvasRef.current, resized);
  // };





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
        // startCamera();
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


   return (
    <>
       <header className="bg-white border-b border-gray-200 px-8 py-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Caméra</h1>
            <p className="text-sm text-gray-500 mt-1">Reconnaissance faciale</p>
          </div>
          {/* <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg border border-gray-200">
              <Calendar className="w-4 h-4" />
              Aujourd'hui
            </button>
            {/* <button onClick={() => { }} className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg border border-gray-200">
              <Download className="w-4 h-4" />
              Exporter
            </button> 
            <button
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#00B383] hover:bg-[#009970] rounded-lg"
            >
              <Plus className="w-4 h-4" />
              Déclarer une Absence
            </button>
          </div> */}

            <div className="flex gap-3 mb-4">
          <button
            onClick={toggleCamera}
            className="px-3 py-2 bg-indigo-600 text-white rounded"
          >
            {cameraReady ? 'Éteindre caméra' : 'Allumer caméra'}
          </button>
          {countdown !== null && (
            <div className="text-lg font-bold">Démarrage dans : {String(countdown)}</div>
          )}
          <button onClick={() => {
              stopCamera()
              submitAllAttendance()
          }} className="bg-red-600 text-white px-3 py-2 rounded">
            Arrêter
          </button>
        </div>
        </div>
      </header>

        <div className="p-6 max-w-3xl mx-auto">
   


      

        <div className="relative w-[850px] h-[500px] bg-black mb-4">
          <video ref={videoRef} className="w-full h-full object-cover" />
          <canvas ref={canvasRef} className="absolute top-0 left-0 w-full h-full" style={{ pointerEvents: 'none' }} />
        </div>

        <div className="space-y-2">
          <div><strong>Statut :</strong> {status}</div>

          {distance !== null && (
            <div>
              <strong>Distance (premier étudiant) :</strong>{" "}
              <span className={distance < MATCH_THRESHOLD ? "text-green-600" : "text-red-600"}>
                {distance.toFixed(4)}
              </span>
            </div>
          )}

          {matched !== null && (
            <div className="text-xl font-bold">
              {matched ? "✅ VISAGE RECONNU" : "❌ VISAGE NON RECONNU"}
            </div>
          )}

          {attendance.length > 0 && (
            <div className="mt-4">
              <h2 className="text-lg font-semibold mb-2">Liste des étudiants :</h2>
              <ul className="space-y-1">
                {attendance.map(student => (
                  <li key={student.userId} className="flex justify-between items-center">
                    <span>{student.nom}</span>
                  <span
                    className={`
                      inline-flex items-center px-3 py-1 text-xs font-bold rounded-full
                      ${
                        student.present
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }
                    `}
                  >
                    {student.present ? "Présent" : "Absent"}
                  </span>

                    <span className="text-sm text-gray-500">({student.distance.toFixed(4)})</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
    </div>
    </>
  
  );
}




//     for (const detection of detections) {
//       const box = detection.detection.box;
//       if (box.width < MIN_FACE_SIZE || box.height < MIN_FACE_SIZE) continue;

//       // const liveDescriptor = normalize(Array.from(detection.descriptor));
// const liveDescriptor = detection.descriptor;

//       for (const [userId, student] of attendanceRef.current) {
//         if (student.present) continue;

//         const storedStudent = studentListWithFaceid.find(
//           s => s.id === userId
//         );

//         if (!storedStudent?.encodage_facial) continue;

//         const storedDescriptors = parseDescriptors(
//           storedStudent.encodage_facial
//         );

//         let minDistance = Infinity;

//         for (const storedDesc of storedDescriptors) {
//           const d = faceapi.euclideanDistance(
//             liveDescriptor,
//             new Float32Array(storedDesc)
//           );

//           if (d < minDistance) minDistance = d;
//         }

//         // buffer multi-frames
//         // if (!student.distances) student.distances = [];
//         // student.distances.push(minDistance);

//         // if (student.distances.length > FRAMES_FOR_CONFIRMATION) {
//         //   student.distances.shift();
//         // }

//         // const avgDistance =
//         //   student.distances.reduce((a, b) => a + b, 0) /
//         //   student.distances.length;

//         // console.log(
//         //   "Test",
//         //   student.nom,
//         //   "distance:",
//         //   avgDistance.toFixed(3)
//         // );

//         if (minDistance < MATCH_THRESHOLD) {
//           attendanceRef.current.set(userId, {
//             ...student,
//             present: true,
//             distance: minDistance,
//           });

//           console.log(
//             `✅ Présent confirmé : ${student.nom} (${minDistance.toFixed(3)})`
//           );
//         }
//       }
//     }
