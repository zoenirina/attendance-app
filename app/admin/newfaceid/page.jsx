"use client";

import React, { useEffect, useRef, useState } from "react";
import * as faceapi from "face-api.js";
import { toast } from "sonner";
import { useSearchParams } from "next/navigation";

const REQUIRED_CAPTURES = 5;
const MIN_CONFIDENCE = 0.5;

export default function NewFaceIdPage() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const intervalRef = useRef(null);

   const searchParams = useSearchParams();
  const studentMatricule = searchParams.get("studentMatricule") || "";

  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [captured, setCaptured] = useState([]);
  const [status, setStatus] = useState("");
  const [matricule, setMatricule] = useState("");
  const [cameraOn, setCameraOn] = useState(false);

  /* ===================== MODELS ===================== */
  useEffect(() => {
    setMatricule(studentMatricule || "");
    const loadModels = async () => {
      const MODEL_URL = "/models";
      await Promise.all([
        faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
        faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
        faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
      ]);
      setModelsLoaded(true);
      setStatus("Modèles chargés");
    };
    loadModels();
  }, []);

  /* ===================== CAMERA ===================== */
  const startCamera = async () => {
    if (!modelsLoaded) return;

    const stream = await navigator.mediaDevices.getUserMedia({
      video: { width: 1280, height: 720 },
      audio: false,
    });

    videoRef.current.srcObject = stream;
    await videoRef.current.play();
    setCameraOn(true);
    startAutoCapture();
  };

  const stopCamera = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    if (videoRef.current?.srcObject) {
      videoRef.current.srcObject.getTracks().forEach(t => t.stop());
    }

    setCameraOn(false);
  };

  /* ===================== AUTO CAPTURE ===================== */
  const startAutoCapture = () => {
    if (intervalRef.current) return;

    setStatus("Capture automatique en cours...");

    intervalRef.current = setInterval(async () => {
      if (!videoRef.current || captured.length >= REQUIRED_CAPTURES) return;

      const detection = await faceapi
        .detectSingleFace(
          videoRef.current,
          new faceapi.TinyFaceDetectorOptions({ scoreThreshold: 0.4 })
        )
        .withFaceLandmarks()
        .withFaceDescriptor()

      if (!detection) return

      if (detection.detection.score < MIN_CONFIDENCE) return;

      const descriptor = Array.from(detection.descriptor);

      setCaptured(prev => {
        if (prev.length >= REQUIRED_CAPTURES) return prev;
        return [...prev, descriptor];
      });

      drawFace(detection);

      if (captured.length + 1 >= REQUIRED_CAPTURES) {
        setStatus("Encodages terminés ✔");
        stopCamera();
      }
    }, 800);
  };

  /* ===================== DRAW ===================== */
  const drawFace = (detection) => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!canvasRef.current || !videoRef.current) return;

    const dims = faceapi.matchDimensions(canvasRef.current, videoRef.current, true);
    const resized = faceapi.resizeResults(detection, dims);

    const ctx = canvasRef.current.getContext("2d");
    ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);

    faceapi.draw.drawDetections(canvasRef.current, resized);
    faceapi.draw.drawFaceLandmarks(canvasRef.current, resized);
  };

  /* ===================== SUBMIT ===================== */
  const submitEncodings = async () => {
    if (!matricule || captured.length < REQUIRED_CAPTURES) {
      setStatus("Matricule ou encodages insuffisants");
      return;
    }

    setStatus("Enregistrement en cours...");

    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API}/etudiants/${matricule}/encode`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          encodage_facial: captured,
        }),
      }
    );

    if (res.ok) {
      setStatus("Visage enregistré avec succès");
      setCaptured([]);
      setMatricule("");
      toast.success("Encodage facial enregistré");
    } else {
      setStatus("Erreur serveur");
      toast.error("Erreur lors de l'enregistrement de l'encodage facial");
    }
  };

  /* ===================== UI ===================== */
  return (
    <>
        <header className="bg-white border-b border-gray-200 px-8 py-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Enregistrement facial étudiant</h1>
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
         <div className="flex gap-3 mb-4">
        <button onClick={startCamera} className="bg-green-600 text-white px-4 py-2 rounded">
          Démarrer
        </button>
        <button onClick={submitEncodings} className="bg-indigo-600 text-white px-4 py-2 rounded">
          Enregistrer
        </button>
      </div>
        </div>
        </div>
      </header>

        <div className="p-6 max-w-xl mx-auto">
      
      {/* <h1 className="text-2xl font-bold mb-4">
        Enregistrement facial étudiant
      </h1> */}

      <input
        placeholder="Numéro matricule"
        value={matricule}
        onChange={e => setMatricule(e.target.value)}
        className="border p-2 w-full mb-4"
      />

      

      <div className="relative bg-black mb-3 w-[850px] h-[500px]">
        <video ref={videoRef} className="w-full h-[500px] object-cover" />
        <canvas ref={canvasRef} className="absolute top-0 left-0 w-full h-full" />
      </div>

      <p className="text-sm">
        Statut : {status}<br />
        Encodages : {captured.length} / {REQUIRED_CAPTURES}
      </p>
    </div>
    </>
  
  );
}

// "use client";

// import React, { useEffect, useRef, useState } from "react";
// import * as faceapi from "face-api.js";

// export default function NewFaceIdPage() {
//   const videoRef = useRef(null);
//   const canvasRef = useRef(null);
//   const [modelsLoaded, setModelsLoaded] = useState(false);
//   const [capturing, setCapturing] = useState(false);
//   const [status, setStatus] = useState("");
//   const [descriptor, setDescriptor] = useState(null);
//   const [matricule, setMatricule] = useState("");

//   useEffect(() => {
//     const load = async () => {
//       try {
//         const MODEL_URL = '/models';
//         await Promise.all([
//           faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
//           faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
//           faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL)
//         ]);
//         setModelsLoaded(true);
//       } catch (err) {
//         console.error('Erreur chargement modèles:', err);
//         setStatus('Erreur chargement modèles');
//       }
//     };
//     load();
//   }, []);

//   const startCamera = async () => {
//     try {
//         console.log('Demande accès caméra...');
//       const stream = await navigator.mediaDevices.getUserMedia({ 
//         video: { width: 1280, height: 720 }, 
//         audio: false 
//     });
//       if (videoRef.current) {
//         videoRef.current.srcObject = stream;
//         await videoRef.current.play();
//       }
//     } catch (err) {
//       console.error('Erreur accès caméra', err);
//       setStatus('Impossible d\'accéder à la caméra');
//     }
//   };

//   const stopCamera = () => {
//     if (videoRef.current && videoRef.current.srcObject) {
//       const tracks = videoRef.current.srcObject.getTracks();
//       tracks.forEach(t => t.stop());
//       videoRef.current.srcObject = null;
//     }
//   };

//   const captureAndEncode = async () => {
//     if (!modelsLoaded) {
//       setStatus('Modèles non chargés');
//       return;
//     }
//     setCapturing(true);
//     setStatus('Capture en cours...');

//     try {
//       // detect single face with descriptor
//       const detection = await faceapi
//         .detectSingleFace(videoRef.current, new faceapi.TinyFaceDetectorOptions())
//         .withFaceLandmarks()
//         .withFaceDescriptor();

//       if (!detection) {
//         setStatus('Aucun visage détecté');
//         setCapturing(false);
//         return;
//       }

//       const desc = Array.from(detection.descriptor);
//       setDescriptor(desc);

//       // draw snapshot on canvas for preview
//       if (canvasRef.current) {
//         const dims = faceapi.matchDimensions(canvasRef.current, videoRef.current, true);
//         faceapi.draw.drawDetections(canvasRef.current, faceapi.resizeResults(detection, dims));
//       }

//       setStatus('Visage encodé, prêt à envoyer');
//     } catch (err) {
//       console.error('Erreur capture:', err);
//       setStatus('Erreur lors de la capture');
//     } finally {
//       setCapturing(false);
//     }
//   };

//   const submitDescriptor = async () => {
//     if (!descriptor || !matricule) {
//       setStatus('ID étudiant ou encodage manquant');
//       return;
//     }

//     try {
//       setStatus('Envoi en cours...')
//       console.log('Envoi pour l\'étudiant ' + matricule, '\n Descriptor:', descriptor);
//       const res = await fetch(`${process.env.NEXT_PUBLIC_API}/etudiants/${matricule}/encode`, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ encodage_facial: descriptor })
//       });

//       if (res.ok) {
//         setStatus('Encodage facial enregistré');
//         setDescriptor(null);
//       } else {
//         setStatus('Erreur serveur: ' + res.status);
//       }
//     } catch (err) {
//       console.error('Erreur envoi:', err);
//       setStatus('Erreur réseau');
//     }
//   };

//   return (
//     <div className="p-6 relative z-99">
//       <h1 className="text-2xl font-bold mb-4">Enregistrement visage étudiant</h1>

//       <div className="mb-4">
//         <label className="block mb-1">Identifiant étudiant (ID)</label>
//         <input value={matricule} onChange={e => setMatricule(e.target.value)} className="border p-2" />
//       </div>

//       <div className="mb-4 flex gap-4">
//         <button onClick={startCamera} className="px-3 py-2 bg-green-600 text-white rounded cursor-pointer">Démarrer caméra</button>
//         <button onClick={captureAndEncode} disabled={!modelsLoaded} className="px-3 py-2 bg-blue-600 text-white rounded cursor-pointer">Capturer & encoder</button>
//         <button onClick={submitDescriptor} className="px-3 py-2 bg-indigo-600 text-white rounded cursor-pointer">Enregistrer encodage</button>
//         <button onClick={stopCamera} className="px-3 py-2 bg-red-600 text-white rounded cursor-pointer">Arrêter caméra</button>
//       </div>

//       <div className="mb-4">
//         <div className="w-96 h-64 bg-black overflow-hidden relative">
//           <video ref={videoRef} className="w-full h-full object-cover block" playsInline muted />
//           <canvas ref={canvasRef} className="absolute inset-0 w-full h-full left-0 top-0 pointer-events-none" />
//         </div>
//       </div>

//       <div className="mb-4">
//         <div>Statut: {status}</div>
//         {descriptor && <div>Descriptor size: {descriptor.length}</div>}
//       </div>

//     </div>
//   );
// }
