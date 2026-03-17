'use client';
import { useState } from 'react';
import { User, Mail, Camera, GraduationCap, Check } from 'lucide-react';

export default function SignupStepper() {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    verificationCode: '',
    faceVerified: false,
    matricule: '',
    niveau: ''
  });

  const steps = [
    { number: 1, icon: User, title: 'Vos détails', desc: 'Fournir un email et mot de passe' },
    { number: 2, icon: Mail, title: 'Vérifier votre email', desc: 'Entrer votre code de vérification' },
    { number: 3, icon: Camera, title: 'Reconnaissance faciale', desc: 'Vérification biométrique' },
    { number: 4, icon: GraduationCap, title: 'Détails étudiant', desc: 'Numéro matricule et niveau' }
  ];

  const handleNext = () => {
    if (currentStep < 4) setCurrentStep(currentStep + 1);
  };

  const handleBack = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const renderStepContent = () => {
    switch(currentStep) {
      case 1:
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email*
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Entrer votre email"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Mot de passe*
              </label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Choisir un mot de passe"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
              />
            </div>
            <div className="text-center text-gray-500 text-sm my-4">OU</div>
            <button className="w-full flex items-center justify-center gap-3 px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition">
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              <span className="text-gray-700 font-medium">S'inscrire avec Google</span>
            </button>
            <button className="w-full flex items-center justify-center gap-3 px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition">
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" fill="#000"/>
              </svg>
              <span className="text-gray-700 font-medium">S'inscrire avec Apple ID</span>
            </button>
          </div>
        );
      
      case 2:
        return (
          <div className="space-y-4">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Mail className="w-8 h-8 text-green-600" />
              </div>
              <p className="text-gray-600">
                Nous avons envoyé un code de vérification à<br />
                <span className="font-semibold">{formData.email || 'votre email'}</span>
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Code de vérification*
              </label>
              <input
                type="text"
                name="verificationCode"
                value={formData.verificationCode}
                onChange={handleChange}
                placeholder="Entrer le code à 6 chiffres"
                maxLength="6"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none text-center text-2xl tracking-widest"
              />
            </div>
            <button className="text-green-600 hover:text-green-700 text-sm font-medium w-full text-center">
              Renvoyer le code
            </button>
          </div>
        );
      
      case 3:
        return (
          <div className="space-y-4">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Camera className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Vérification faciale</h3>
              <p className="text-gray-600">
                Positionnez votre visage dans le cadre pour la vérification biométrique
              </p>
            </div>
            <div className="relative bg-gray-100 rounded-lg overflow-hidden" style={{ aspectRatio: '4/3' }}>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-48 h-64 border-4 border-dashed border-green-500 rounded-full flex items-center justify-center">
                  {formData.faceVerified ? (
                    <div className="text-center">
                      <Check className="w-16 h-16 text-green-500 mx-auto mb-2" />
                      <p className="text-green-600 font-medium">Vérifié</p>
                    </div>
                  ) : (
                    <Camera className="w-16 h-16 text-gray-400" />
                  )}
                </div>
              </div>
            </div>
            <button
              onClick={() => setFormData({ ...formData, faceVerified: true })}
              className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium"
            >
              {formData.faceVerified ? 'Vérification réussie' : 'Démarrer la vérification'}
            </button>
          </div>
        );
      
      case 4:
        return (
          <div className="space-y-4">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <GraduationCap className="w-8 h-8 text-purple-600" />
              </div>
              <p className="text-gray-600">
                Veuillez fournir vos informations académiques
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Numéro matricule*
              </label>
              <input
                type="text"
                name="matricule"
                value={formData.matricule}
                onChange={handleChange}
                placeholder="Ex: 20231234"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Niveau / Groupe*
              </label>
              <select
                name="niveau"
                value={formData.niveau}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
              >
                <option value="">Sélectionner votre niveau</option>
                <option value="L1">Licence 1</option>
                <option value="L2">Licence 2</option>
                <option value="L3">Licence 3</option>
                <option value="M1">Master 1</option>
                <option value="M2">Master 2</option>
              </select>
            </div>
          </div>
        );
      
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <div className="w-80 bg-white p-8 border-r border-gray-200">
        <div className="flex items-center gap-2 mb-12">
          <div className="flex gap-1">
            <div className="w-2 h-6 bg-black"></div>
            <div className="w-2 h-6 bg-black"></div>
            <div className="w-2 h-6 bg-black"></div>
          </div>
          <span className="text-xl font-bold">Untitled UI</span>
        </div>

        <div className="space-y-8">
          {steps.map((step) => {
            const Icon = step.icon;
            const isActive = currentStep === step.number;
            const isCompleted = currentStep > step.number;
            
            return (
              <div key={step.number} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    isCompleted ? 'bg-green-600' : isActive ? 'bg-black' : 'bg-gray-200'
                  }`}>
                    {isCompleted ? (
                      <Check className="w-5 h-5 text-white" />
                    ) : (
                      <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-gray-400'}`} />
                    )}
                  </div>
                  {step.number < 4 && (
                    <div className={`w-0.5 h-16 ${isCompleted ? 'bg-green-600' : 'bg-gray-200'}`}></div>
                  )}
                </div>
                <div className="flex-1 pb-4">
                  <h3 className={`font-semibold ${isActive ? 'text-black' : 'text-gray-500'}`}>
                    {step.title}
                  </h3>
                  <p className="text-sm text-gray-500">{step.desc}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-12 pt-8 border-t border-gray-200">
          <button className="flex items-center gap-2 text-gray-600 hover:text-black transition">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            <span>Retour à l'accueil</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="flex gap-1 mb-8">
            <div className="w-2 h-6 bg-black"></div>
            <div className="w-2 h-6 bg-black"></div>
            <div className="w-2 h-6 bg-black"></div>
          </div>

          <h1 className="text-3xl font-bold mb-2">Créer un compte gratuit</h1>
          <p className="text-gray-600 mb-8">
            {steps[currentStep - 1].desc}
          </p>

          {renderStepContent()}

          {/* Progress Indicator */}
          <div className="flex gap-2 mt-6 mb-6">
            {[1, 2, 3, 4].map((step) => (
              <div
                key={step}
                className={`h-1 flex-1 rounded ${
                  step === currentStep ? 'bg-green-600' : step < currentStep ? 'bg-green-600' : 'bg-gray-200'
                }`}
              ></div>
            ))}
          </div>

          <button
            onClick={handleNext}
            disabled={currentStep === 4}
            className="w-full px-4 py-3 bg-green-700 text-white rounded-lg hover:bg-green-800 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {currentStep === 4 ? 'Terminer' : 'Continuer'}
          </button>

          {currentStep > 1 && (
            <button
              onClick={handleBack}
              className="w-full mt-3 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-medium"
            >
              Retour
            </button>
          )}

          <div className="mt-6 text-center">
            <span className="text-gray-600">Vous avez déjà un compte ? </span>
            <button className="text-green-700 font-medium hover:underline">
              Se connecter
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}