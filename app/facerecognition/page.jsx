"use client"

import React, { useState, useRef, useEffect } from "react";
import * as faceapi from "face-api.js";
import { Camera, XCircle, CheckCircle } from "lucide-react";

const FaceScan = () => {
  const [isScanning, setIsScanning] = useState(false);
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");
  const [scanProgress, setScanProgress] = useState(0);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const detectIntervalRef = useRef(null);

  const [users, setUsers] = useState([]);

  useEffect(() => {
    const loadModels = async () => {
      const MODEL_URL = "/models";
      await Promise.all([
        faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
        faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
        faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
      ]);
      console.log("✅ MODELS LOADED");
    };
    loadModels();
  }, []);

  useEffect(() => {
    const savedDescriptor = window.localStorage.getItem("myFaceDescriptor");

    setUsers(
      [
        {
          id: 1,
          name: "Alice Dupont",
          role: "Étudiant",
          descriptor: new Float32Array(128).map(() => Math.random()),
        },
        savedDescriptor
          ? {
              id: 2,
              name: "Viviane",
              role: "Professeur",
              descriptor: new Float32Array(JSON.parse(savedDescriptor)),
            }
          : null,
      ].filter(Boolean)
    );
  }, []);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
      });

      if (!videoRef.current) return;

      videoRef.current.srcObject = stream;
      await videoRef.current.play();

      setStatus("scanning");
      setMessage("Analyse en cours...");
      startScanAnimation();
      startFaceDetection();
    } catch (error) {
      console.error(error);
      setStatus("error");
      setMessage("Impossible d'accéder à la caméra");
    }
  };

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      videoRef.current.srcObject.getTracks().forEach(t => t.stop());
      videoRef.current.srcObject = null;
    }

    cancelAnimationFrame(animRef.current);

    if (detectIntervalRef.current) {
      clearInterval(detectIntervalRef.current);
      detectIntervalRef.current = null;
    }

    setIsScanning(false);
    setScanProgress(0);
    setStatus("idle");
    setMessage("");
  };

  const startScanAnimation = () => {
    let progress = 0;

    const animate = () => {
      progress++;
      setScanProgress(progress);

      if (progress < 100 && status !== "success") {
        animRef.current = requestAnimationFrame(animate);
      }
    };
    animate();
  };

  // -------------------------
  //     DÉTECTION FACIALE
  // -------------------------
  const startFaceDetection = () => {
    detectIntervalRef.current = setInterval(async () => {
      if (!videoRef.current) return;

      const detection = await faceapi
        .detectSingleFace(
          videoRef.current,
          new faceapi.TinyFaceDetectorOptions()
        )
        .withFaceLandmarks()
        .withFaceDescriptor();

      if (!detection) {
        setStatus("scanning");
        setMessage("Aucun visage détecté...");
        return;
      }

      // Dessin sur canvas
      const canvas = canvasRef.current;
      const displaySize = {
        width: videoRef.current.videoWidth,
        height: videoRef.current.videoHeight,
      };

      faceapi.matchDimensions(canvas, displaySize);

      const resized = faceapi.resizeResults(detection, displaySize);

      canvas.getContext("2d").clearRect(0, 0, canvas.width, canvas.height);
      faceapi.draw.drawDetections(canvas, resized);
      faceapi.draw.drawFaceLandmarks(canvas, resized);

      // Comparer visage
      const bestUser = findBestMatch(detection.descriptor);

      if (bestUser) {
        setStatus("success");
        setMessage(`Bonjour ${bestUser.name} (${bestUser.role})`);
        clearInterval(detectIntervalRef.current);
      } else {
        setStatus("error");
        setMessage("Visage non reconnu ❌");
      }
    }, 500);
  };

  const findBestMatch = descriptor => {
    let minDist = Infinity;
    let bestUser = null;

    for (const user of users) {
      const dist = faceapi.euclideanDistance(descriptor, user.descriptor);
      if (dist < 0.55 && dist < minDist) {
        minDist = dist;
        bestUser = user;
      }
    }
    return bestUser;
  };

  // Toggle Scan
  const toggleScan = () => {
    if (isScanning) {
      stopCamera();
    } else {
      setIsScanning(true);
      startCamera();
    }
  };

  // -------------------------
  // UI / RETURN
  // -------------------------
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-black p-4">
      <h1 className="text-white text-2xl font-semibold mb-4">Vérification faciale</h1>

      <div className="relative w-full max-w-md aspect-[9/16] bg-gray-900 rounded-3xl overflow-hidden shadow-2xl">
        
        {/* Video */}
        <video ref={videoRef} className="w-full h-full object-cover" muted playsInline />

        {/* FaceAPI Canvas */}
        <canvas ref={canvasRef} className="absolute top-0 left-0 w-full h-full" />

        {/* Frame + Scan UI */}
        {isScanning && (
          <div className="absolute inset-0 flex items-center justify-center">
            {/* Cadre FaceID */}
            <div className="w-72 h-96 relative">
              {/* Corners */}
              <svg className="absolute inset-0 w-full h-full">
                <path d="M 20 60 L 20 20 L 60 20" stroke="#3b82f6" strokeWidth="3" fill="none" />
                <path d="M 228 20 L 268 20 L 268 60" stroke="#3b82f6" strokeWidth="3" fill="none" />
                <path d="M 20 324 L 20 364 L 60 364" stroke="#3b82f6" strokeWidth="3" fill="none" />
                <path d="M 228 364 L 268 364 L 268 324" stroke="#3b82f6" strokeWidth="3" fill="none" />
              </svg>

              {/* Ligne qui descend */}
              <div
                className="absolute left-0 right-0 h-1 bg-blue-400"
                style={{ top: `${scanProgress}%` }}
              ></div>
            </div>

            {/* Cercle de progression */}
            <div className="absolute bottom-16 left-1/2 -translate-x-1/2">
              <div className="relative w-24 h-24">
                <svg className="w-full h-full -rotate-90">
                  <circle cx="48" cy="48" r="44" stroke="gray" strokeWidth="3" fill="none" />
                  <circle
                    cx="48"
                    cy="48"
                    r="44"
                    stroke="#3b82f6"
                    strokeWidth="4"
                    fill="none"
                    strokeDasharray={`${2 * Math.PI * 44}`}
                    strokeDashoffset={`${2 * Math.PI * 44 * (1 - scanProgress / 100)}`}
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center text-white text-xl font-bold">
                  {scanProgress}%
                </div>
              </div>
            </div>

            {/* Success */}
            {status === "success" && (
              <div className="absolute top-8 bg-green-600/90 px-6 py-3 rounded-full flex items-center gap-2 text-white">
                <CheckCircle size={20} />
                Vérifié
              </div>
            )}
          </div>
        )}

        {/* Placeholder avant scan */}
        {!isScanning && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60">
            <Camera size={64} className="text-white/40 mb-4" />
            <p className="text-white/70">Positionnez votre visage</p>
          </div>
        )}
      </div>

      {/* Bouton */}
      <button
        onClick={toggleScan}
        className={`mt-6 w-full max-w-md py-4 rounded-2xl text-white font-semibold text-lg flex items-center justify-center gap-3 ${
          isScanning ? "bg-red-600" : "bg-blue-600"
        }`}
      >
        {isScanning ? <XCircle size={24} /> : <Camera size={24} />}
        {isScanning ? "Arrêter le scan" : "Démarrer le scan"}
      </button>

      {/* Message */}
      {message && (
        <p
          className={`mt-4 text-center p-3 rounded-xl ${
            status === "success"
              ? "text-green-400 bg-green-500/20"
              : status === "error"
              ? "text-red-400 bg-red-500/20"
              : "text-blue-400 bg-blue-500/20"
          }`}
        >
          {message}
        </p>
      )}
    </div>
  );
};

export default FaceScan;


// import React, { useState, useRef, useEffect } from 'react';
// import { Camera, XCircle, CheckCircle } from 'lucide-react';

// const FaceScanSimulator = () => {
//   const [isScanning, setIsScanning] = useState(false);
//   const [scanProgress, setScanProgress] = useState(0);
//   const [status, setStatus] = useState('idle');
//   const [message, setMessage] = useState('');
//   const videoRef = useRef(null);
//   const canvasRef = useRef(null);
//   const animationRef = useRef(null);

//   useEffect(() => {
//     if (isScanning && videoRef.current) {
//       startCamera();
//     }
//     return () => {
//       stopCamera();
//     };
//   }, [isScanning]);

//   const startCamera = async () => {
//     try {
//       const stream = await navigator.mediaDevices.getUserMedia({ 
//         video: { facingMode: 'user' } 
//       });
      
//       if (videoRef.current) {
//         videoRef.current.srcObject = stream;
//         videoRef.current.play();
//         startScanAnimation();
//       }
//     } catch (error) {
//       console.error('Erreur caméra:', error);
//       setStatus('error');
//       setMessage('Impossible d\'accéder à la caméra');
//     }
//   };

//   const stopCamera = () => {
//     if (videoRef.current && videoRef.current.srcObject) {
//       const tracks = videoRef.current.srcObject.getTracks();
//       tracks.forEach(track => track.stop());
//       videoRef.current.srcObject = null;
//     }
//     if (animationRef.current) {
//       cancelAnimationFrame(animationRef.current);
//     }
//     setScanProgress(0);
//     setStatus('idle');
//     setMessage('');
//   };

//   const startScanAnimation = () => {
//     setStatus('scanning');
//     setMessage('Analyse en cours...');
//     let progress = 0;
    
//     const animate = () => {
//       progress += 1;
//       setScanProgress(progress);
      
//       if (progress < 100) {
//         animationRef.current = requestAnimationFrame(animate);
//       } else {
//         setStatus('success');
//         setMessage('Identification réussie !');
//         setTimeout(() => {
//           setScanProgress(0);
//           setStatus('scanning');
//           setMessage('Analyse en cours...');
//           progress = 0;
//           animate();
//         }, 2000);
//       }
//     };
    
//     animate();
//   };

//   const handleToggleScan = () => {
//     if (isScanning) {
//       stopCamera();
//       setIsScanning(false);
//     } else {
//       setIsScanning(true);
//     }
//   };

//   return (
//     <div className="flex flex-col items-center justify-center min-h-screen bg-black p-4">
//       {/* Header */}
//       <div className="w-full max-w-md mb-4">
//         <h1 className="text-white text-2xl font-semibold">Vérification</h1>
//       </div>

//       {/* Video Container */}
//       <div className="relative w-full max-w-md aspect-[9/16] bg-gray-900 rounded-3xl overflow-hidden shadow-2xl">
//         {/* Video Feed */}
//         <video
//           ref={videoRef}
//           className="w-full h-full object-cover"
//           playsInline
//           muted
//         />

//         {/* Overlay Canvas */}
//         {isScanning && (
//           <div className="absolute inset-0 flex items-center justify-center">
//             {/* Face Detection Frame */}
//             <div className="relative w-72 h-96">
//               {/* Corner brackets */}
//               <svg className="absolute inset-0 w-full h-full" viewBox="0 0 288 384">
//                 {/* Top-left corner */}
//                 <path
//                   d="M 20 60 L 20 20 L 60 20"
//                   stroke={status === 'success' ? '#10b981' : '#3b82f6'}
//                   strokeWidth="3"
//                   fill="none"
//                   strokeLinecap="round"
//                 />
//                 {/* Top-right corner */}
//                 <path
//                   d="M 228 20 L 268 20 L 268 60"
//                   stroke={status === 'success' ? '#10b981' : '#3b82f6'}
//                   strokeWidth="3"
//                   fill="none"
//                   strokeLinecap="round"
//                 />
//                 {/* Bottom-left corner */}
//                 <path
//                   d="M 20 324 L 20 364 L 60 364"
//                   stroke={status === 'success' ? '#10b981' : '#3b82f6'}
//                   strokeWidth="3"
//                   fill="none"
//                   strokeLinecap="round"
//                 />
//                 {/* Bottom-right corner */}
//                 <path
//                   d="M 228 364 L 268 364 L 268 324"
//                   stroke={status === 'success' ? '#10b981' : '#3b82f6'}
//                   strokeWidth="3"
//                   fill="none"
//                   strokeLinecap="round"
//                 />
//               </svg>

//               {/* Scanning line */}
//               {status === 'scanning' && (
//                 <div 
//                   className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-blue-400 to-transparent transition-all duration-100"
//                   style={{ 
//                     top: `${(scanProgress % 100)}%`,
//                     boxShadow: '0 0 20px rgba(59, 130, 246, 0.8)'
//                   }}
//                 />
//               )}

//               {/* Facial landmarks dots */}
//               {isScanning && (
//                 <div className="absolute inset-0 flex items-center justify-center">
//                   {/* Eyes */}
//                   <div className="absolute" style={{ top: '35%', left: '35%' }}>
//                     <div className="w-2 h-2 bg-blue-400 rounded-full shadow-lg shadow-blue-400/50" />
//                   </div>
//                   <div className="absolute" style={{ top: '35%', right: '35%' }}>
//                     <div className="w-2 h-2 bg-blue-400 rounded-full shadow-lg shadow-blue-400/50" />
//                   </div>
//                   {/* Nose */}
//                   <div className="absolute" style={{ top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }}>
//                     <div className="w-2 h-2 bg-blue-400 rounded-full shadow-lg shadow-blue-400/50" />
//                   </div>
//                   {/* Mouth corners */}
//                   <div className="absolute" style={{ top: '65%', left: '40%' }}>
//                     <div className="w-2 h-2 bg-blue-400 rounded-full shadow-lg shadow-blue-400/50" />
//                   </div>
//                   <div className="absolute" style={{ top: '65%', right: '40%' }}>
//                     <div className="w-2 h-2 bg-blue-400 rounded-full shadow-lg shadow-blue-400/50" />
//                   </div>
//                 </div>
//               )}

//               {/* Horizontal reference line */}
//               {isScanning && (
//                 <div className="absolute left-0 right-0" style={{ top: '50%' }}>
//                   <div className="h-0.5 bg-blue-400/50" />
//                 </div>
//               )}
//             </div>

//             {/* Progress Circle at bottom */}
//             <div className="absolute bottom-16 left-1/2 transform -translate-x-1/2">
//               <div className="relative w-24 h-24">
//                 <svg className="w-full h-full transform -rotate-90">
//                   <circle
//                     cx="48"
//                     cy="48"
//                     r="44"
//                     stroke="rgba(255, 255, 255, 0.1)"
//                     strokeWidth="4"
//                     fill="none"
//                   />
//                   <circle
//                     cx="48"
//                     cy="48"
//                     r="44"
//                     stroke={status === 'success' ? '#10b981' : '#3b82f6'}
//                     strokeWidth="4"
//                     fill="none"
//                     strokeDasharray={`${2 * Math.PI * 44}`}
//                     strokeDashoffset={`${2 * Math.PI * 44 * (1 - scanProgress / 100)}`}
//                     strokeLinecap="round"
//                     className="transition-all duration-100"
//                   />
//                 </svg>
//                 <div className="absolute inset-0 flex items-center justify-center">
//                   <span className="text-white text-2xl font-bold">
//                     {scanProgress}%
//                   </span>
//                 </div>
//               </div>
//             </div>

//             {/* Status message */}
//             {status === 'success' && (
//               <div className="absolute top-8 left-1/2 transform -translate-x-1/2 bg-green-500/90 px-6 py-3 rounded-full flex items-center gap-2">
//                 <CheckCircle size={20} className="text-white" />
//                 <span className="text-white font-medium">Vérifié</span>
//               </div>
//             )}
//           </div>
//         )}

//         {/* Placeholder when not scanning */}
//         {!isScanning && (
//           <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-800/50 backdrop-blur-sm">
//             <Camera size={64} className="text-white/50 mb-4" />
//             <p className="text-white/70 text-lg">Positionnez votre visage</p>
//           </div>
//         )}
//       </div>

//       {/* Controls */}
//       <div className="mt-6 w-full max-w-md">
//         <button
//           onClick={handleToggleScan}
//           className={`w-full py-4 rounded-2xl font-semibold text-lg flex items-center justify-center gap-3 transition-all ${
//             isScanning
//               ? 'bg-red-600 hover:bg-red-700 text-white'
//               : 'bg-blue-600 hover:bg-blue-700 text-white'
//           }`}
//         >
//           {isScanning ? (
//             <>
//               <XCircle size={24} />
//               Arrêter le scan
//             </>
//           ) : (
//             <>
//               <Camera size={24} />
//               Démarrer le scan
//             </>
//           )}
//         </button>

//         {/* Status Message */}
//         {message && (
//           <div className={`mt-4 p-4 rounded-xl text-center ${
//             status === 'success' ? 'bg-green-500/20 text-green-400' :
//             status === 'error' ? 'bg-red-500/20 text-red-400' :
//             'bg-blue-500/20 text-blue-400'
//           }`}>
//             <p className="font-medium">{message}</p>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default FaceScanSimulator;


// "use client";

// import React, { useState, useRef, useEffect } from "react";
// import * as faceapi from "face-api.js";
// import { Camera, UserCheck, Clock, CheckCircle, XCircle } from "lucide-react";

// const Page = () => {
//   const [isScanning, setIsScanning] = useState(false);
//   const [status, setStatus] = useState("idle"); // idle, scanning, success, error
//   const [message, setMessage] = useState("");
//   const [faceDetected, setFaceDetected] = useState(false);

//   const videoRef = useRef(null);
//   const canvasRef = useRef(null);

//   // Charger les modèles FaceAPI
//   useEffect(() => {
//     const loadModels = async () => {
//       const MODEL_URL = "/models";
//       try {
//         await Promise.all([
//           faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
//           faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
//           faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
//         ]);
//         console.log("✅ Modèles chargés !");
//       } catch (error) {
//         console.error("Erreur de chargement des modèles :", error);
//       }
//     };

//     loadModels();
//   }, []);

//   // Nettoyage à la fermeture
//   useEffect(() => {
//     return () => stopCamera();
//   }, []);

//   // 👉 Ce useEffect attend que isScanning soit activé ET que videoRef soit prêt
//   useEffect(() => {
//     const enableCamera = async () => {
//       if (!isScanning || !videoRef.current) return;

//       try {
//         const stream = await navigator.mediaDevices.getUserMedia({ video: true });
//         videoRef.current.srcObject = stream;
//         setStatus("scanning");
//         setMessage("Scan en cours... Positionnez votre visage devant la caméra.");

//         videoRef.current.onloadedmetadata = () => {
//           videoRef.current.play();
//           detectFace();
//         };
//       } catch (error) {
//         console.error("Erreur caméra :", error);
//         setStatus("error");
//         setMessage("Impossible d'accéder à la caméra");
//       }
//     };

//     enableCamera();
//   }, [isScanning]);

//   const startCamera = () => {
//     setIsScanning(true); // C’est tout : la logique caméra se déclenche via le useEffect
//   };

//   const stopCamera = () => {
//     const stream = videoRef.current?.srcObject;
//     if (stream) {
//       stream.getTracks().forEach((track) => track.stop());
//     }
//     if (videoRef.current) {
//       videoRef.current.srcObject = null;
//     }
//     setIsScanning(false);
//     setFaceDetected(false);
//   };

//   const detectFace = async () => {
//     const video = videoRef.current;
//     if (!video) return;

//     const interval = setInterval(async () => {
//       if (!isScanning || !video) {
//         clearInterval(interval);
//         return;
//       }

//       const detection = await faceapi
//         .detectSingleFace(video, new faceapi.TinyFaceDetectorOptions())
//         .withFaceLandmarks();

//       const canvas = canvasRef.current;
//       const displaySize = { width: video.videoWidth, height: video.videoHeight };
//       faceapi.matchDimensions(canvas, displaySize);

//       const context = canvas.getContext("2d");
//       context.clearRect(0, 0, canvas.width, canvas.height);

//       if (detection) {
//         setFaceDetected(true);
//         setStatus("success");
//         setMessage("Visage détecté ✅");

//         const resizedDetections = faceapi.resizeResults(detection, displaySize);
//         faceapi.draw.drawDetections(canvas, resizedDetections);
//         faceapi.draw.drawFaceLandmarks(canvas, resizedDetections);
//       } else {
//         setFaceDetected(false);
//         setStatus("scanning");
//         setMessage("Aucun visage détecté...");
//       }
//     }, 300);
//   };

//   const getStatusColor = () => {
//     switch (status) {
//       case "scanning":
//         return "border-blue-500 bg-blue-50";
//       case "success":
//         return "border-green-500 bg-green-50";
//       case "error":
//         return "border-red-500 bg-red-50";
//       default:
//         return "border-gray-300 bg-gray-50";
//     }
//   };

//   return (
//     <div className="flex flex-col items-center justify-center h-screen bg-gray-100">
//       <h1 className="text-2xl font-bold mb-6">Détection Faciale</h1>

//       {!isScanning ? (
//         <button
//           onClick={startCamera}
//           className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-lg font-semibold transition-colors shadow-lg flex items-center gap-2"
//         >
//           <Camera size={20} /> Démarrer la caméra
//         </button>
//       ) : (
//         <button
//           onClick={stopCamera}
//           className="bg-red-600 hover:bg-red-700 text-white px-8 py-3 rounded-lg font-semibold transition-colors shadow-lg flex items-center gap-2"
//         >
//           <XCircle size={20} /> Arrêter
//         </button>
//       )}

//       <div className={`mt-6 p-4 rounded-lg border ${getStatusColor()} w-80 text-center`}>
//         <p className="text-sm">{message}</p>
//       </div>

//       <div className="relative mt-6">
//         <video ref={videoRef} width="800" height="500" className="rounded-lg shadow-md" />
//         <canvas
//           ref={canvasRef}
//           width="400"
//           height="300"
//           className="absolute top-0 left-0 rounded-lg"
//         />
//       </div>
//     </div>
//   );
// };

// export default Page;


// 'use client';

// import React, { useState, useRef, useEffect } from "react";
// import * as faceapi from "face-api.js";
// import { Camera, UserCheck, Clock, CheckCircle, XCircle } from "lucide-react";

// const page = () => {
//   const [isScanning, setIsScanning] = useState(false);
//   const [status, setStatus] = useState("idle"); // idle, scanning, success, error
//   const [message, setMessage] = useState("");
//   const [faceDetected, setFaceDetected] = useState(false);

//   const videoRef = useRef(null);
//   const canvasRef = useRef(null);

//   useEffect(() => {
//     startCamera();
//     return () => {
//       // Nettoyer le flux à la fermeture du composant
//       if (videoRef.current && videoRef.current.srcObject) {
//         const tracks = videoRef.current.srcObject.getTracks();
//         tracks.forEach((track) => track.stop());
//       }
//     };
//   }, []);

// //   useEffect(() => {
// //     loadModels();
// //     return () => stopCamera();
// //   }, []);

//   // Charger les modèles FaceAPI
//   const loadModels = async () => {
//     const MODEL_URL = "/models"; // 📁 Tu dois créer un dossier "public/models" avec les fichiers téléchargés
//     try {
//       await Promise.all([
//         faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
//         faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
//         faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
//       ]);
//       console.log("✅ Modèles chargés !");
//     } catch (error) {
//       console.error("Erreur de chargement des modèles :", error);
//     }
//   };

//   const startCamera = async () => {
//     try {
//       const stream = await navigator.mediaDevices.getUserMedia({ video: true });
//       videoRef.current.srcObject = stream;
//       setIsScanning(true);
//       setStatus("scanning");
//       setMessage("Scan en cours... Positionnez votre visage devant la caméra.");

//       // Lancer la détection
//       detectFace();
//     } catch (error) {
//       setStatus("error");
//       setMessage("Impossible d'accéder à la caméra");
//       console.error("Camera error:", error);
//     }
//   };

//   const stopCamera = () => {
//     const stream = videoRef.current?.srcObject;
//     if (stream) {
//       stream.getTracks().forEach((track) => track.stop());
//     }
//     videoRef.current.srcObject = null;
//     setIsScanning(false);
//     setFaceDetected(false);
//   };

//   const detectFace = async () => {
//     const video = videoRef.current;

//     const interval = setInterval(async () => {
//       if (!video || !isScanning) {
//         clearInterval(interval);
//         return;
//       }

//       const detection = await faceapi
//         .detectSingleFace(video, new faceapi.TinyFaceDetectorOptions())
//         .withFaceLandmarks();

//       const canvas = canvasRef.current;
//       const displaySize = { width: video.videoWidth, height: video.videoHeight };
//       faceapi.matchDimensions(canvas, displaySize);

//       const context = canvas.getContext("2d");
//       context.clearRect(0, 0, canvas.width, canvas.height);

//       if (detection) {
//         setFaceDetected(true);
//         setStatus("success");
//         setMessage("Visage détecté ✅");

//         const resizedDetections = faceapi.resizeResults(detection, displaySize);
//         faceapi.draw.drawDetections(canvas, resizedDetections);
//         faceapi.draw.drawFaceLandmarks(canvas, resizedDetections);
//       } else {
//         setFaceDetected(false);
//         setStatus("scanning");
//         setMessage("Aucun visage détecté...");
//       }
//     }, 300);
//   };

//   const getStatusColor = () => {
//     switch (status) {
//       case "scanning":
//         return "border-blue-500 bg-blue-50";
//       case "success":
//         return "border-green-500 bg-green-50";
//       case "error":
//         return "border-red-500 bg-red-50";
//       default:
//         return "border-gray-300 bg-gray-50";
//     }
//   };

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
//       <div className="max-w-5xl mx-auto text-center">
//         <h1 className="text-4xl font-bold text-gray-800 mb-2 flex items-center justify-center gap-3">
//           <UserCheck className="w-10 h-10 text-indigo-600" />
//           Reconnaissance faciale (Démo)
//         </h1>

//         <p className="text-gray-600 mb-6">
//           Test de détection de visage en temps réel avec <strong>face-api.js</strong>
//         </p>

//         <div
//           className={`relative rounded-xl overflow-hidden border-4 ${getStatusColor()} transition-all duration-300 w-full max-w-xl mx-auto`}
//         >
//           {!isScanning ? (
//             <div className="aspect-video bg-gray-100 flex items-center justify-center">
//               <div className="text-center">
//                 <Camera className="w-16 h-16 text-gray-400 mx-auto mb-4" />
//                 <button
//                   onClick={startCamera}
//                   className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-lg font-semibold transition-colors shadow-lg"
//                 >
//                   Démarrer la caméra
//                 </button>
//               </div>
//             </div>
//           ) : (
//             <>
//               <video
//                 ref={videoRef}
//                 autoPlay
//                 muted
//                 playsInline
//                 className="w-full h-full object-cover"
//               />
//               <canvas
//                 ref={canvasRef}
//                 className="absolute top-0 left-0 w-full h-full"
//               ></canvas>

//               <button
//                 onClick={stopCamera}
//                 className="absolute top-4 right-4 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg font-semibold transition-colors shadow-lg"
//               >
//                 Arrêter
//               </button>
//             </>
//           )}
//         </div>

//         {message && (
//           <div
//             className={`mt-4 p-4 rounded-lg flex items-center justify-center gap-3 ${
//               status === "success"
//                 ? "bg-green-100 text-green-800"
//                 : status === "error"
//                 ? "bg-red-100 text-red-800"
//                 : "bg-blue-100 text-blue-800"
//             }`}
//           >
//             {status === "success" && <CheckCircle className="w-6 h-6" />}
//             {status === "error" && <XCircle className="w-6 h-6" />}
//             {status === "scanning" && <Clock className="w-6 h-6 animate-spin" />}
//             <span className="font-medium">{message}</span>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default page;
