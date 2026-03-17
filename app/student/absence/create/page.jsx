'use client';
import React, { useState } from 'react';
import { X, Info, Calendar, FileText, Upload, AlertCircle } from 'lucide-react';

export default function CreateAbsence({ show, onClose, onSubmit }) {
  const [formData, setFormData] = useState({
    date_debut_absence: '',
    date_fin_absence: '',
    justification: '',
    photo_justificatif: null
  });

  const [errors, setErrors] = useState({});
  const [fileName, setFileName] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setErrors(prev => ({ ...prev, file: 'Le fichier ne doit pas dépasser 5MB' }));
        return;
      }
      
      const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'application/pdf'];
      if (!allowedTypes.includes(file.type)) {
        setErrors(prev => ({ ...prev, file: 'Type de fichier non autorisé' }));
        return;
      }

      setFormData(prev => ({ ...prev, photo_justificatif: file }));
      setFileName(file.name);
      setErrors(prev => ({ ...prev, file: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.date_debut_absence) {
      newErrors.date_debut_absence = 'La date de début est requise';
    }

    if (!formData.date_fin_absence) {
      newErrors.date_fin_absence = 'La date de fin est requise';
    }

    if (formData.date_debut_absence && formData.date_fin_absence) {
      if (new Date(formData.date_debut_absence) > new Date(formData.date_fin_absence)) {
        newErrors.date_fin_absence = 'La date de fin doit être après la date de début';
      }
    }

    if (!formData.justification || formData.justification.trim().length < 20) {
      newErrors.justification = 'La justification doit contenir au moins 20 caractères';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (validateForm()) {
      const absenceData = {
        ...formData,
        est_justifie: false,
        remarque: null
      };
      
      if (onSubmit) {
        onSubmit(absenceData);
      }
      
      console.log('Données de l\'absence:', absenceData);
    }
  };

  const calculateDuration = () => {
    if (formData.date_debut_absence && formData.date_fin_absence) {
      const start = new Date(formData.date_debut_absence);
      const end = new Date(formData.date_fin_absence);
      const diffTime = Math.abs(end - start);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
      return diffDays;
    }
    return 0;
  };

  if (!show) return null;

    return (
    <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-[4px] backdrop-filter  flex justify-end items-center p-3 z-50">
      <div className="bg-linear-to-br from-green-100 to-lime-50 p-1 rounded-lg shadow-2xl w-full max-w-xl  max-h-[95vh] overflow-y-hidden">
        <div className=" bg-white rounded-lg w-full h-full">
  {/* Header */}
        <div className="flex justify-between items-center p-4 border-b border-gray-200 sticky top-0 ">
          <div>
            <h2 className="text-lg font-semibold text-gray-800">Déclarer une absence</h2>
            <p className="text-xs text-gray-500 mt-1">Remplissez les informations ci-dessous</p>
          </div>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors p-1.5 hover:bg-slate-100 rounded-lg"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          
          {/* Alert Info */}
          {/* <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start gap-3">
            <Info className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
            <div className="text-xs text-blue-800">
              <p className="font-semibold mb-1">Information importante</p>
              <p>Votre déclaration d'absence sera soumise pour validation. Un justificatif officiel est fortement recommandé pour une validation rapide.</p>
            </div>
          </div> */}

          {/* Période d'absence */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="date_debut_absence" className="flex items-center text-sm font-medium text-gray-700 mb-2">
                <span className="text-red-500 mr-1">*</span>
                DATE DE DÉBUT
                <Calendar className="w-4 h-4 ml-2 text-gray-400" />
              </label>
              <input 
                type="date" 
                id="date_debut_absence"
                name="date_debut_absence"
                value={formData.date_debut_absence}
                onChange={handleChange}
                className={`w-full p-3 border ${errors.date_debut_absence ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm text-gray-900`}
              />
              {errors.date_debut_absence && (
                <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.date_debut_absence}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="date_fin_absence" className="flex items-center text-sm font-medium text-gray-700 mb-2">
                <span className="text-red-500 mr-1">*</span>
                DATE DE FIN
                <Calendar className="w-4 h-4 ml-2 text-gray-400" />
              </label>
              <input 
                type="date" 
                id="date_fin_absence"
                name="date_fin_absence"
                value={formData.date_fin_absence}
                onChange={handleChange}
                className={`w-full p-3 border ${errors.date_fin_absence ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm text-gray-900`}
              />
              {errors.date_fin_absence && (
                <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.date_fin_absence}
                </p>
              )}
            </div>
          </div>

          {/* Durée calculée */}
          {calculateDuration() > 0 && (
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 flex items-center justify-between">
              <span className="text-sm text-gray-600">Durée totale de l'absence:</span>
              <span className="text-lg font-semibold text-indigo-600">
                {calculateDuration()} jour{calculateDuration() > 1 ? 's' : ''}
              </span>
            </div>
          )}

          {/* Justification */}
          <div>
            <label htmlFor="justification" className="flex items-center text-sm font-medium text-gray-700 mb-2">
              <span className="text-red-500 mr-1">*</span>
              MOTIF DE L'ABSENCE
              <FileText className="w-4 h-4 ml-2 text-gray-400" />
            </label>
            <textarea
              id="justification"
              name="justification"
              value={formData.justification}
              onChange={handleChange}
              rows={5}
              placeholder="Décrivez en détail le motif de votre absence (maladie, urgence familiale, etc.)..."
              className={`w-full p-3 border ${errors.justification ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm text-gray-900 resize-none`}
            />
            <div className="flex items-center justify-between mt-1">
              {errors.justification ? (
                <p className="text-red-500 text-xs flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.justification}
                </p>
              ) : (
                <p className="text-xs text-gray-500">
                  Minimum 20 caractères ({formData.justification.length}/20)
                </p>
              )}
            </div>
          </div>

          {/* Exemples de justifications */}
          {/* <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
            <p className="text-xs font-semibold text-amber-800 mb-2">💡 EXEMPLES DE MOTIFS VALABLES:</p>
            <ul className="text-xs text-amber-700 space-y-1">
              <li>• Maladie (fièvre, grippe, infection) - Certificat médical requis</li>
              <li>• Urgence familiale (décès, accident) - Attestation requise</li>
              <li>• Consultation médicale spécialisée - Certificat médical requis</li>
              <li>• Événement officiel représentant l'université - Autorisation préalable</li>
            </ul>
          </div> */}

          {/* Upload justificatif */}
          <div>
            <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
              JUSTIFICATIF (RECOMMANDÉ)
              <Upload className="w-4 h-4 ml-2 text-gray-400" />
            </label>
            
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer">
              <input
                type="file"
                id="photo_justificatif"
                onChange={handleFileChange}
                accept=".png,.jpg,.jpeg,.pdf"
                className="hidden"
              />
              <label htmlFor="photo_justificatif" className="cursor-pointer">
                {fileName ? (
                  <div className="space-y-2">
                    <div className="w-12 h-12 mx-auto bg-green-100 rounded-full flex items-center justify-center">
                      <FileText className="w-6 h-6 text-green-600" />
                    </div>
                    <p className="text-sm text-gray-700 font-medium">{fileName}</p>
                    <p className="text-xs text-green-600">Fichier chargé avec succès</p>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        setFormData(prev => ({ ...prev, photo_justificatif: null }));
                        setFileName('');
                      }}
                      className="text-xs text-red-600 hover:text-red-700 font-medium"
                    >
                      Supprimer le fichier
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Upload className="w-10 h-10 mx-auto text-gray-400" />
                    <p className="text-sm text-gray-700">
                      Glissez-déposez votre justificatif, ou{' '}
                      <span className="text-indigo-600 font-semibold hover:text-indigo-700">Parcourir</span>
                    </p>
                    <p className="text-xs text-gray-500">
                      Formats acceptés: PNG, JPEG, JPG, PDF
                    </p>
                    <p className="text-xs text-gray-500">
                      Taille maximale: 5MB
                    </p>
                  </div>
                )}
              </label>
            </div>
            
            {errors.file && (
              <p className="text-red-500 text-xs mt-2 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" />
                {errors.file}
              </p>
            )}

            <div className="mt-3 bg-gray-50 border border-gray-200 rounded-lg p-3">
              <p className="text-xs text-gray-600">
                <span className="font-semibold">Note:</span> Un justificatif officiel (certificat médical, attestation, etc.) accélérera considérablement la validation de votre absence.
              </p>
            </div>
          </div>

          {/* Important notice */}
          {/* <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-orange-600 mt-0.5 flex-shrink-0" />
            <div className="text-xs text-orange-800">
              <p className="font-semibold mb-1">Attention</p>
              <p>
                Les absences non justifiées dans les 48 heures peuvent entraîner des sanctions académiques. 
                Assurez-vous de fournir tous les documents nécessaires le plus rapidement possible.
              </p>
            </div>
          </div> */}

        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 p-6 bg-gray-50 rounded-b-lg border-t border-gray-200">
          <button 
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors font-medium"
          >
            Annuler
          </button>
          <button 
            type="button"
            onClick={handleSubmit}
            className="px-4 py-2 bg-green-600 text-white font-medium rounded-lg shadow-md hover:bg-green-700 transition-colors flex items-center gap-2"
          >
            <FileText className="w-4 h-4" />
            Soumettre la déclaration
          </button>
        </div>
        </div>
      
      </div>
    </div>
  );
}

// 'use client';
// import React from 'react'

// export default function CreateAbsence() {
//   return (
//     <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex justify-center items-center p-4 z-50">
//     <div className="bg-white rounded-lg shadow-2xl w-full max-w-xl mx-auto">
        
//         <div className="flex justify-between items-center p-6 border-b border-gray-200">
//             <h2 className="text-xl font-semibold text-gray-800">Add Assignment</h2>
//             <button className="text-gray-400 hover:text-gray-600 transition-colors">
//                 <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
//             </button>
//         </div>

//         <div className="p-6 space-y-6">
//             <p className="text-sm text-gray-600 mb-4">Please add assignment contents below.</p>

//             <div>
//                 <label for="assignment-name" className="flex items-center text-sm font-medium text-gray-700 mb-1">
//                     * ASSIGNMENT NAME
//                     <svg className="w-4 h-4 ml-1 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
//                 </label>
//                 <input type="text" id="assignment-name" placeholder="Introduce about Product Design" className="w-full p-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 text-sm text-gray-900" />
//             </div>
            
//             <div>
//                 <label className="text-sm font-medium text-gray-700 mb-1 block">* ADD DESCRIPTION</label>
//                 <div className="border border-gray-300 rounded-lg p-3 space-y-3">
//                     <div className="text-sm text-gray-800">
//                         <p className="font-bold text-gray-900 mb-1">Product Design</p>
//                         <p>
//                             Product Design is a multidisciplinary process of creating functional, appealing, and user-centered products that meet specific needs and solve real-world problems. It <span className="bg-blue-100 p-0.5 rounded-sm">involves understanding user behavior, researching market demands</span>, and blending creative engineering...
//                         </p>
//                     </div>

//                     <div className="flex items-center justify-between border-t border-gray-200 pt-3">
//                         <div className="flex space-x-2 text-gray-500">
//                             <button className="p-1 rounded hover:bg-gray-100 active:bg-gray-200 transition-colors font-bold text-base">B</button>
//                             <button className="p-1 rounded hover:bg-gray-100 active:bg-gray-200 transition-colors italic text-base">I</button>
//                             <button className="p-1 rounded hover:bg-gray-100 active:bg-gray-200 transition-colors underline text-base">A</button>
//                             <button className="p-1 rounded hover:bg-gray-100 active:bg-gray-200 transition-colors">
//                                 <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
//                             </button>
//                             <button className="p-1 rounded hover:bg-gray-100 active:bg-gray-200 transition-colors">
//                                 <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path></svg>
//                             </button>
//                         </div>
//                         <button className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded-full hover:bg-gray-200 transition-colors font-medium">
//                             &gt;
//                         </button>
//                     </div>
//                 </div>
//             </div>

//             <div className="flex justify-between items-end border-b border-gray-200 pb-4">
//                 <label className="flex items-center text-sm font-medium text-gray-700">
//                     TIME DURATION
//                     <svg className="w-4 h-4 ml-1 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
//                 </label>
//                 <div className="flex items-center text-gray-500 cursor-pointer hover:text-gray-700 transition-colors">
//                     <span className="mr-2 text-sm">Set time duration</span>
//                     <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h.01M16 14h.01M21 12a9 9 0 01-18 0 9 9 0 0118 0zm-7 0a2 2 0 00-2-2h-1m0 0a2 2 0 00-2 2v2m0 0h6m0-4h-6"></path></svg>
//                 </div>
//             </div>

//             <div className="flex space-x-4">
//                 <div className="flex-1">
//                     <label className="flex items-center text-sm font-medium text-gray-700 mb-1">
//                         * TOTAL MARKS
//                     </label>
//                     <input type="text" placeholder="Set total marks" className="w-full p-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 text-sm text-gray-900" />
//                 </div>
//                 <div className="flex-1">
//                     <label className="flex items-center text-sm font-medium text-gray-700 mb-1">
//                         * MINIMUM PASS MARKS
//                     </label>
//                     <input type="text" placeholder="Set pass marks" className="w-full p-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 text-sm text-gray-900" />
//                 </div>
//             </div>

//             <div>
//                 <label className="text-sm font-medium text-gray-700 mb-2 block">ATTACHMENT FILE</label>
//                 <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center bg-gray-50">
//                     <svg className="w-8 h-8 mx-auto text-gray-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"></path></svg>
                    
//                     <p className="text-sm text-gray-700">
//                         Drag and drop a image, or <a href="#" className="text-blue-600 font-semibold hover:text-blue-700">Browse</a>
//                     </p>
//                     <p className="text-xs text-gray-500 mt-2">
//                         Allowed file types: PNG, JPEG, JPG, GIF, PLAIN, HTML, DOCX, PDF
//                     </p>
//                     <p className="text-xs text-gray-500">
//                         Maximum file size 1GB
//                     </p>
//                 </div>
//             </div>
//         </div>

//         <div className="flex justify-end p-4 bg-gray-50 rounded-b-lg border-t border-gray-200">
//             <button className="px-4 py-2 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors mr-3">
//                 Cancel
//             </button>
//             <button className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 transition-colors">
//                 Save Assignment
//             </button>
//         </div>
//     </div>
// </div>
//   )
// }
