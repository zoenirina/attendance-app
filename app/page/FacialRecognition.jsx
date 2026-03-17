import React, { useState, useRef, useEffect } from 'react';
import { Camera, UserCheck, Clock, CheckCircle, XCircle, Users } from 'lucide-react';

const FacialRecognition = () => {
  const [isScanning, setIsScanning] = useState(false);
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [status, setStatus] = useState('idle'); // idle, scanning, success, error
  const [message, setMessage] = useState('');
  const [registeredUsers] = useState([
    { id: 1, name: 'Jean Dupont', department: 'IT' },
    { id: 2, name: 'Marie Martin', department: 'RH' },
    { id: 3, name: 'Pierre Durand', department: 'Finance' },
  ]);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: 'user' }
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
      }
      
      setIsScanning(true);
      setStatus('scanning');
      setMessage('Positionnez votre visage dans le cadre...');
      
      // Simulation de la reconnaissance faciale après 3 secondes
      setTimeout(() => {
        simulateFacialRecognition();
      }, 3000);
      
    } catch (error) {
      setStatus('error');
      setMessage('Erreur: Impossible d\'accéder à la caméra');
      console.error('Camera error:', error);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsScanning(false);
  };

  const simulateFacialRecognition = () => {
    // Simulation de la reconnaissance faciale
    // Dans un vrai système, vous utiliseriez face-api.js ou TensorFlow.js
    const randomUser = registeredUsers[Math.floor(Math.random() * registeredUsers.length)];
    const recognized = Math.random() > 0.2; // 80% de succès
    
    if (recognized) {
      setCurrentUser(randomUser);
      setStatus('success');
      setMessage(`Bienvenue ${randomUser.name}!`);
      
      // Capturer l'image
      captureImage();
      
      // Enregistrer le pointage
      const newRecord = {
        id: Date.now(),
        userId: randomUser.id,
        name: randomUser.name,
        department: randomUser.department,
        timestamp: new Date().toLocaleString('fr-FR'),
        type: attendanceRecords.filter(r => r.userId === randomUser.id).length % 2 === 0 ? 'Entrée' : 'Sortie'
      };
      
      setAttendanceRecords(prev => [newRecord, ...prev]);
      
      setTimeout(() => {
        stopCamera();
        setStatus('idle');
        setCurrentUser(null);
      }, 3000);
      
    } else {
      setStatus('error');
      setMessage('Visage non reconnu. Veuillez réessayer.');
      setTimeout(() => {
        stopCamera();
        setStatus('idle');
      }, 3000);
    }
  };

  const captureImage = () => {
    if (videoRef.current && canvasRef.current) {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      const context = canvas.getContext('2d');
      
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      context.drawImage(video, 0, 0);
    }
  };

  const getStatusColor = () => {
    switch (status) {
      case 'scanning': return 'border-blue-500 bg-blue-50';
      case 'success': return 'border-green-500 bg-green-50';
      case 'error': return 'border-red-500 bg-red-50';
      default: return 'border-gray-300 bg-gray-50';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2 flex items-center justify-center gap-3">
            <UserCheck className="w-10 h-10 text-indigo-600" />
            Système de Pointage Biométrique
          </h1>
          <p className="text-gray-600">Reconnaissance faciale en temps réel</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Section Caméra */}
          <div className="bg-white rounded-2xl shadow-xl p-6">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <Camera className="w-6 h-6 text-indigo-600" />
              Scanner votre visage
            </h2>

            <div className={`relative rounded-xl overflow-hidden border-4 ${getStatusColor()} transition-all duration-300`}>
              {!isScanning ? (
                <div className="aspect-video bg-gray-100 flex items-center justify-center">
                  <div className="text-center">
                    <Camera className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500 mb-4">Caméra désactivée</p>
                    <button
                      onClick={startCamera}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-lg font-semibold transition-colors shadow-lg"
                    >
                      Démarrer le scan
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover"
                  />
                  
                  {/* Overlay de scan */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-64 h-64 border-4 border-white rounded-full animate-pulse"></div>
                  </div>

                  {/* Bouton d'arrêt */}
                  <button
                    onClick={stopCamera}
                    className="absolute top-4 right-4 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg font-semibold transition-colors shadow-lg"
                  >
                    Arrêter
                  </button>
                </>
              )}
            </div>

            <canvas ref={canvasRef} className="hidden" />

            {/* Message de statut */}
            {message && (
              <div className={`mt-4 p-4 rounded-lg flex items-center gap-3 ${
                status === 'success' ? 'bg-green-100 text-green-800' :
                status === 'error' ? 'bg-red-100 text-red-800' :
                'bg-blue-100 text-blue-800'
              }`}>
                {status === 'success' && <CheckCircle className="w-6 h-6" />}
                {status === 'error' && <XCircle className="w-6 h-6" />}
                {status === 'scanning' && <Clock className="w-6 h-6 animate-spin" />}
                <span className="font-medium">{message}</span>
              </div>
            )}

            {/* Informations utilisateur reconnu */}
            {currentUser && status === 'success' && (
              <div className="mt-4 p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border-2 border-green-300">
                <h3 className="font-semibold text-lg text-gray-800 mb-2">Utilisateur identifié</h3>
                <p className="text-gray-700"><strong>Nom:</strong> {currentUser.name}</p>
                <p className="text-gray-700"><strong>Département:</strong> {currentUser.department}</p>
              </div>
            )}
          </div>

          {/* Section Historique */}
          <div className="bg-white rounded-2xl shadow-xl p-6">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <Users className="w-6 h-6 text-indigo-600" />
              Historique des pointages
            </h2>

            <div className="space-y-3 max-h-96 overflow-y-auto">
              {attendanceRecords.length === 0 ? (
                <div className="text-center py-12 text-gray-400">
                  <Clock className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>Aucun pointage enregistré</p>
                </div>
              ) : (
                attendanceRecords.map((record) => (
                  <div
                    key={record.id}
                    className={`p-4 rounded-lg border-l-4 ${
                      record.type === 'Entrée' 
                        ? 'bg-green-50 border-green-500' 
                        : 'bg-orange-50 border-orange-500'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-semibold text-gray-800">{record.name}</h3>
                        <p className="text-sm text-gray-600">{record.department}</p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        record.type === 'Entrée'
                          ? 'bg-green-200 text-green-800'
                          : 'bg-orange-200 text-orange-800'
                      }`}>
                        {record.type}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mt-2 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {record.timestamp}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Statistiques */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-xl shadow-lg p-6 text-center">
            <div className="text-3xl font-bold text-indigo-600 mb-2">
              {registeredUsers.length}
            </div>
            <div className="text-gray-600">Utilisateurs enregistrés</div>
          </div>
          <div className="bg-white rounded-xl shadow-lg p-6 text-center">
            <div className="text-3xl font-bold text-green-600 mb-2">
              {attendanceRecords.filter(r => r.type === 'Entrée').length}
            </div>
            <div className="text-gray-600">Entrées aujourd'hui</div>
          </div>
          <div className="bg-white rounded-xl shadow-lg p-6 text-center">
            <div className="text-3xl font-bold text-orange-600 mb-2">
              {attendanceRecords.filter(r => r.type === 'Sortie').length}
            </div>
            <div className="text-gray-600">Sorties aujourd'hui</div>
          </div>
        </div>

        {/* Note technique */}
        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-sm text-blue-800">
            <strong>Note:</strong> Cette démo simule la reconnaissance faciale. Pour une implémentation réelle, 
            intégrez des bibliothèques comme <strong>face-api.js</strong> ou <strong>TensorFlow.js</strong> avec 
            des modèles de détection faciale pré-entraînés.
          </p>
        </div>
      </div>
    </div>
  );
};

export default FacialRecognition;