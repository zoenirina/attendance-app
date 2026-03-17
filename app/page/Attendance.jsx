import React, { useState } from 'react';
import { Camera, Clock, Users, CheckCircle, AlertCircle, LogOut, Plus } from 'lucide-react';

export default function Attendance() {
  const [userType, setUserType] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const [detectedPerson, setDetectedPerson] = useState(null);
  const [attendanceList, setAttendanceList] = useState([
    { id: 1, name: 'Ahmed Hassan', email: 'ahmed@school.com', time: '08:45', status: 'present', type: 'student', photo: '👨‍🎓' },
    { id: 2, name: 'Fatima Mohammed', email: 'fatima@school.com', time: '08:52', status: 'present', type: 'student', photo: '👩‍🎓' },
    { id: 3, name: 'Karim Ibrahim', email: 'karim@school.com', time: '09:15', status: 'late', type: 'student', photo: '👨‍🎓' },
    { id: 4, name: 'Leila Rachid', email: 'leila@school.com', time: '-', status: 'absent', type: 'student', photo: '👩‍🎓' },
  ]);
  const [professors, setProfessors] = useState([
    { id: 101, name: 'Dr. Ahmed Mansour', email: 'a.mansour@school.com', time: '08:30', status: 'present', type: 'professor', photo: '👨‍🏫' }
  ]);

  const handleLogin = (type) => {
    setUserType(type);
    setDetectedPerson(null);
  };

  const handleStartScanning = () => {
    setIsScanning(true);
    setTimeout(() => {
      setDetectedPerson({
        name: 'Amina Belaid',
        confidence: 98.5,
        type: userType
      });
      setIsScanning(false);
    }, 2000);
  };

  const handleConfirmAttendance = () => {
    if (detectedPerson) {
      const newRecord = {
        id: Math.max(...attendanceList.map(a => a.id), ...professors.map(p => p.id)) + 1,
        name: detectedPerson.name,
        email: `${detectedPerson.name.toLowerCase().replace(' ', '.')}@school.com`,
        time: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
        status: 'present',
        type: detectedPerson.type,
        photo: detectedPerson.type === 'professor' ? '👨‍🏫' : '👨‍🎓'
      };

      if (detectedPerson.type === 'professor') {
        setProfessors([...professors, newRecord]);
      } else {
        setAttendanceList([...attendanceList, newRecord]);
      }

      setDetectedPerson(null);
      setTimeout(() => setIsScanning(false), 1000);
    }
  };

  const handleLogout = () => {
    setUserType(null);
    setDetectedPerson(null);
    setIsScanning(false);
  };

  if (!userType) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-600 to-purple-700 flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-8 text-center">
              <Camera className="w-16 h-16 mx-auto text-white mb-4" />
              <h1 className="text-3xl font-bold text-white">Pointage</h1>
              <p className="text-blue-100 mt-2">Reconnaissance Faciale</p>
            </div>

            <div className="p-8 space-y-4">
              <p className="text-center text-gray-600 mb-6">Sélectionnez votre rôle</p>
              
              <button
                onClick={() => handleLogin('student')}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-all transform hover:scale-105 active:scale-95 flex items-center justify-center gap-2"
              >
                <Users className="w-5 h-5" />
                Étudiant
              </button>

              <button
                onClick={() => handleLogin('professor')}
                className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 px-6 rounded-lg transition-all transform hover:scale-105 active:scale-95 flex items-center justify-center gap-2"
              >
                <Users className="w-5 h-5" />
                Professeur
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 text-white">
      {/* Header */}
      <header className="bg-gradient-to-r from-blue-600 to-purple-600 shadow-lg">
        <div className="max-w-6xl mx-auto px-4 py-6 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Camera className="w-8 h-8" />
            <div>
              <h1 className="text-2xl font-bold">Système de Pointage</h1>
              <p className="text-blue-100 text-sm">{userType === 'professor' ? 'Professeur' : 'Étudiant'}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded-lg flex items-center gap-2 transition-all"
          >
            <LogOut className="w-5 h-5" />
            Déconnexion
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-4 py-8">
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          {/* Scanner Section */}
          <div className="md:col-span-2">
            <div className="bg-gray-800 rounded-xl shadow-xl overflow-hidden border border-gray-700">
              <div className="bg-gradient-to-r from-blue-500 to-purple-500 px-6 py-4">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <Camera className="w-5 h-5" />
                  Scanner Facial
                </h2>
              </div>

              <div className="p-8">
                {/* Camera Preview */}
                <div className="bg-gradient-to-br from-gray-700 to-gray-900 rounded-lg aspect-video mb-6 flex items-center justify-center border-2 border-dashed border-gray-600 relative overflow-hidden">
                  {isScanning ? (
                    <div className="text-center">
                      <div className="inline-block relative w-24 h-24 mb-4">
                        <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-blue-500 border-r-purple-500 animate-spin"></div>
                      </div>
                      <p className="text-gray-300">Scan en cours...</p>
                    </div>
                  ) : detectedPerson ? (
                    <div className="text-center">
                      <div className="text-6xl mb-4">{detectedPerson.type === 'professor' ? '👨‍🏫' : '👨‍🎓'}</div>
                      <p className="text-lg font-semibold text-green-400 mb-2">{detectedPerson.name}</p>
                      <p className="text-sm text-gray-400">Confiance: {detectedPerson.confidence}%</p>
                    </div>
                  ) : (
                    <div className="text-center">
                      <Camera className="w-16 h-16 text-gray-500 mx-auto mb-2" />
                      <p className="text-gray-400">En attente de scan</p>
                    </div>
                  )}
                </div>

                {/* Status Messages */}
                {detectedPerson && (
                  <div className="bg-green-900 border border-green-500 rounded-lg p-4 mb-6 flex items-start gap-3">
                    <CheckCircle className="w-6 h-6 text-green-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-green-300">Personne détectée</p>
                      <p className="text-sm text-green-200">{detectedPerson.name} identifié(e)</p>
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex gap-4">
                  <button
                    onClick={handleStartScanning}
                    disabled={isScanning}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:opacity-50 text-white font-semibold py-3 px-6 rounded-lg transition-all transform hover:scale-105 active:scale-95 flex items-center justify-center gap-2"
                  >
                    <Camera className="w-5 h-5" />
                    {isScanning ? 'Scan en cours...' : 'Démarrer le scan'}
                  </button>

                  {detectedPerson && (
                    <button
                      onClick={handleConfirmAttendance}
                      className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-lg transition-all transform hover:scale-105 active:scale-95 flex items-center justify-center gap-2"
                    >
                      <CheckCircle className="w-5 h-5" />
                      Confirmer
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Stats Section */}
          <div className="space-y-6">
            <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl p-6 shadow-xl">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Présents</h3>
                <Clock className="w-6 h-6 text-blue-200" />
              </div>
              <p className="text-4xl font-bold">{attendanceList.filter(a => a.status === 'present').length + professors.filter(p => p.status === 'present').length}</p>
              <p className="text-blue-200 text-sm mt-2">Aujourd'hui</p>
            </div>

            <div className="bg-gradient-to-br from-purple-600 to-purple-700 rounded-xl p-6 shadow-xl">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Total attendus</h3>
                <Users className="w-6 h-6 text-purple-200" />
              </div>
              <p className="text-4xl font-bold">{attendanceList.length + professors.length}</p>
              <p className="text-purple-200 text-sm mt-2">Étudiants & Professeurs</p>
            </div>

            <div className="bg-gradient-to-br from-orange-600 to-orange-700 rounded-xl p-6 shadow-xl">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Absents</h3>
                <AlertCircle className="w-6 h-6 text-orange-200" />
              </div>
              <p className="text-4xl font-bold">{attendanceList.filter(a => a.status === 'absent').length}</p>
              <p className="text-orange-200 text-sm mt-2">À confirmer</p>
            </div>
          </div>
        </div>

        {/* Attendance List */}
        <div className="bg-gray-800 rounded-xl shadow-xl overflow-hidden border border-gray-700">
          <div className="bg-gradient-to-r from-blue-500 to-purple-500 px-6 py-4">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Users className="w-5 h-5" />
              Liste des présences - {userType === 'professor' ? 'Professeurs' : 'Étudiants'}
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-700 border-b border-gray-600">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold">Nom</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold">Email</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold">Heure</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold">Statut</th>
                </tr>
              </thead>
              <tbody>
                {(userType === 'professor' ? professors : attendanceList).map((person, idx) => (
                  <tr key={idx} className="border-b border-gray-700 hover:bg-gray-700 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{person.photo}</span>
                        <span className="font-medium">{person.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-300">{person.email}</td>
                    <td className="px-6 py-4 text-gray-300">{person.time}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${
                        person.status === 'present' 
                          ? 'bg-green-900 text-green-300'
                          : person.status === 'late'
                          ? 'bg-yellow-900 text-yellow-300'
                          : 'bg-red-900 text-red-300'
                      }`}>
                        {person.status === 'present' ? '✓ Présent' : person.status === 'late' ? '⏱ Retard' : '✗ Absent'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}