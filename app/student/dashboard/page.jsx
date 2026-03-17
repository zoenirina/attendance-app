'use client';
import React, { useEffect, useState } from "react"
import { 
  ArrowUpRight, 
  Plus, 
  Check, 
  X, 
  MessageCircle,
  ChevronDown,
  Calendar
} from "lucide-react";
import { toast } from "sonner";

// StatCard identique à ton code
const StatCard = ({ title, value, badgeLabel, description }) => (
  <div className="bg-white/80 backdrop-blur-md p-6 rounded-3xl border border-white shadow-sm flex flex-col justify-between h-full">
    <div className="flex justify-between items-start">
      <h3 className="text-gray-500 font-medium text-lg">{title}</h3>
      <div className="p-2 border border-gray-200 rounded-full">
        <ArrowUpRight className="w-5 h-5 text-gray-800" />
      </div>
    </div>
    <div className="mt-4 flex items-baseline gap-3">
      <span className="text-5xl font-bold text-gray-900">{value}</span>
      <span className="bg-lime-200 text-lime-800 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
        {badgeLabel}
      </span>
    </div>
    <p className="mt-4 text-sm text-gray-400 leading-relaxed">{description}</p>
  </div>
);

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [calendar, setCalendar] = useState([]);
  const [attendanceHistory, setAttendanceHistory] = useState([]);
  const [schedule, setSchedule] = useState([]);
  const studentId = 1; // Mettre l'ID de l'étudiant connecté

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API}/etudiants/${studentId}/stats`);
        const data = await res.json();
console.log("Données du dashboard :", data);
        if (data.success) {
          setStats(data.stats)
          setCalendar(data.calendar)
          setAttendanceHistory(data.history)
          setSchedule(data.schedule)
        }
      } catch (error) {
        console.error("Erreur lors de la récupération du dashboard", error)
        toast.error("Impossible de charger le tableau de bord")
      }
    };

    fetchDashboard();
  }, [])

  const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth();

    // 1er jour du mois (0 = dimanche, 1 = lundi…)
    const firstDayOfMonth = new Date(year, month, 1).getDay();

    // Adapter pour que LUNDI = 0
    const startOffset = (firstDayOfMonth + 6) % 7;

    // Nombre de jours du mois
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    // Map rapide pour accès par date
    const calendarMap = {};
    calendar.forEach(d => {
    calendarMap[d.date] = d;
    })

    const formatDateHeure = (dateString, timeString) => {
    const date = new Date(dateString);

    const formattedDate = date.toLocaleDateString("fr-FR", {
        weekday: "long",
        day: "2-digit",
        month: "long",
        year: "numeric",
    });

    // Capitaliser le jour
    const capitalizedDate =
        formattedDate.charAt(0).toUpperCase() + formattedDate.slice(1);

    // Extraire hh:mm depuis 14:24:04
    const heure = timeString?.slice(0, 5);

    return `${capitalizedDate} • ${heure}`;
    };

    const AttendanceHistory = ({ history }) => (
    
  <div className="">
    {/* <h3 className="text-2xl font-semibold mb-6">
      Historique de pointage
    </h3> */}
     <div className="flex justify-between items-center mb-6">
            <h3 className="text-2xl font-semibold">Historique de pointage</h3>
            <button className="p-2 border border-gray-200 rounded-full hover:bg-gray-50 transition">
              <Plus className="w-6 h-6" />
            </button>
          </div>

    <div className="space-y-6">
      {history.map((item, idx) => (
        <div key={idx} className="flex justify-between items-center">
          <div>
            <p className="font-semibold text-lg">{item.matiere}</p>
            <p className="text-sm text-gray-400">
              {/* {new Date(item.date).toLocaleDateString("fr-FR")} • {item.debut_sceance} */}
              {formatDateHeure(item.date, item.debut_sceance)}
            </p>
          </div>

          <span
            className={`px-4 py-1 rounded-full text-sm font-semibold ${
              item.status === "present"
                ? "bg-lime-100 text-lime-700"
                : "bg-red-100 text-red-600"
            }`}
          >
            {item.status === "present" ? "Présent" : "Absent"}
          </span>
        </div>
      ))}
    </div>
  </div>
);

  if (!stats) return <p>Chargement...</p>; // loader simple

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 p-8 font-sans text-gray-900 dahsboard-student">
<header className="relative overflow-hidden bg-gradient-to-br from-[#02044a] via-[#1f214d] to-[#02044a] text-white mx-6 rounded-xl min-h-[260px]">
  
  {/* CONTENU */}
  <div className="relative z-10 max-w-[1400px] mx-auto px-6 py-6">
    
    {/* TOP BAR */}
    <div className="flex items-center justify-between mb-10">
      
      {/* LOGO */}
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 bg-[#2f80ED] rounded-full flex items-center justify-center">
          <img
            src="/logo/logo.jpeg"
            alt="logo"
            className="w-8 h-8 rounded-full object-cover"
          />
        </div>

        <div className="leading-tight">
          <div className="text-lg font-bold tracking-widest text-white/90">
            Système
          </div>
          <div className="uppercase text-[10px] text-gray-300 tracking-[0.25em]">
            de pointage
          </div>
        </div>
      </div>

      {/* NAV */}
      <nav className="hidden md:flex items-center gap-8">
        <a className="text-white font-medium cursor-pointer">Tableau de bord</a>
        <a className="text-gray-400 hover:text-white transition cursor-pointer">
          Pointage
        </a>
      </nav>

      {/* USER */}
      <img
        src="/user1.jpg"
        className="w-10 h-10 rounded-full border border-white/30 object-cover"
        alt="user"
      />
    </div>

    {/* TITRE */}
    <div className="flex flex-col md:items-center md:justify-between gap-4">
      <h1 className="text-4xl font-bold">
        Bonjour,{" "}
        <span className="text-[#2f80ED]">Alex!</span>
      </h1>

      <div className="flex items-center gap-3 text-gray-300">
        <Calendar className="w-5 h-5" />
        <span>
          {new Date().toLocaleDateString("fr-FR", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </span>
      </div>
    </div>
  </div>

  {/* IMAGE DÉCORATIVE EN BAS */}
  <img
    src="/back01.png"
    alt="background"
    className="absolute -bottom-20 -right-20 w-[520px] opacity-20 pointer-events-none select-none"
  />
</header>


      {/* --- STATS --- */}
      <div className="max-w-7xl mx-auto grid grid-cols-12 gap-6 mt-8">
        <div className="col-span-6 ">
             {/* <div className="col-span-12 lg:col-span-6 flex flex-row gap-6">
          <StatCard
            title="GPA"
            value={stats.gpa}
            badgeLabel={stats.gpaBadge}
            description="Votre performance a augmenté de 2% par rapport au dernier semestre"
          />
          <StatCard
            title="Taux de ponctualité"
            value={stats.punctualityRate}
            badgeLabel={stats.punctualityBadge}
            description="Vos scores ont augmenté de 12% par rapport au dernier semestre"
          />
        </div> */}

        <div className="grid grid-cols-2 gap-6 mb-6">
  <StatCard
    title="Séances totales"
    value={stats.total_sceances}
    description="Nombre total de séances enregistrées"
  />
  <StatCard
    title="Présences"
    value={stats.presences}
    description="Séances où vous étiez présent"
  />
  <StatCard
    title="Absences"
    value={stats.absences}
    description="Séances manquées"
    color="red"
  />
  <StatCard
    title="Taux de présence"
    value={stats.taux_presence}
    suffix="%"
    description="Votre assiduité globale"
  />
</div>

         {/* --- TASKS --- */}
        <div className="col-span-12 lg:col-span-6 bg-white/80 backdrop-blur-md p-8 rounded-3xl border border-white shadow-sm flex flex-col">
          {/* <div className="flex justify-between items-center mb-6">
            <h3 className="text-2xl font-semibold">Mes tâches</h3>
            <button className="p-2 border border-gray-200 rounded-full hover:bg-gray-50 transition">
              <Plus className="w-6 h-6" />
            </button>
          </div> */}

          {/* <div className="space-y-8 flex-grow"> */}
          <AttendanceHistory history={attendanceHistory} />
          {/* </div> */}
        </div>
        </div>
       
        <div className="col-span-6">
            {/* --- CALENDAR --- */}
                <div className="col-span-12 lg:col-span-6 mb-6 bg-white/80 backdrop-blur-md p-6 rounded-3xl border border-white shadow-sm">
                <div className="flex justify-between items-center mb-8">
                    <h3 className="text-2xl font-semibold">Présence en classe</h3>
                </div>

                <div className="grid grid-cols-7 gap-y-4 text-center">
                {["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"].map(d => (
                    <div key={d} className="text-gray-400 text-sm font-medium">
                    {d}
                    </div>
                ))}

                {Array.from({ length: startOffset }).map((_, i) => (
                    <div key={`empty-${i}`} />
                ))}

                {Array.from({ length: daysInMonth }).map((_, i) => {
                    const dayNumber = i + 1;
                    const dateObj = new Date(year, month, dayNumber);
                    const isoDate = dateObj.toISOString().split("T")[0];

                    const data = calendarMap[isoDate];
                    const isSunday = dateObj.getDay() === 0;

                    return (
                    <div key={isoDate} className="flex justify-center">
                        <div
                        className={`
                            w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium
                            transition
                            ${
                            isSunday
                                ? "bg-gray-100 text-gray-300 cursor-not-allowed"
                                : data?.status === "present"
                                ? "bg-[#A1F1AB] text-white"
                                : data?.status === "absent"
                                ? "bg-[#F84B82] text-white"
                                : "bg-gray-200 text-gray-500"
                            }
                        `}
                        title={
                            data?.sceance
                            ? `${data.sceance.matiere} • ${data.sceance.debut_sceance}`
                            : isSunday
                            ? "Dimanche (désactivé)"
                            : "Aucune séance"
                        }
                        >
                        {dayNumber}
                        </div>
                    </div>
                    );
                })}
                </div>


        {/* <div className="grid grid-cols-7 gap-y-4 text-center">
        {["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"].map(d => (
            <div key={d} className="text-gray-400 text-sm">{d}</div>
        ))}

        {calendar.map((day, i) => {
            const jsDay = new Date(day.date).getDay(); // 0 = dimanche
            const isSunday = jsDay === 0;

            return (
            <div key={i} className="flex justify-center">
                <div
                title={
                    day.sceance
                    ? `${day.sceance.matiere} • ${day.sceance.debut_sceance}`
                    : ""
                }
                className={`w-10 h-10 rounded-full flex items-center justify-center
                    ${isSunday && "bg-gray-100 text-gray-300 cursor-not-allowed"}
                    ${
                    !isSunday && day.status === "absent"
                        ? "bg-red-500 text-white"
                        : !isSunday && day.status === "present"
                        ? "bg-lime-400 text-black"
                        : "bg-gray-100"
                    }`}
                >
                {new Date(day.date).getDate()}
                </div>
            </div>
            );
        })}
        </div> */}

                </div>

            

                {/* --- SCHEDULE --- */}
                <div className="col-span-12 lg:col-span-6 bg-white/80 backdrop-blur-md p-8 rounded-3xl border border-white shadow-sm">
                <h3 className="text-2xl font-semibold mb-4">Mon emploi du temps</h3>
                <table className="w-full">
                    <thead>
                    <tr className="text-left text-gray-400 text-sm border-b border-gray-100">
                        <th className="pb-4 font-normal">Heure</th>
                        <th className="pb-4 font-normal">Cours</th>
                        <th className="pb-4 font-normal">Professeur</th>
                        <th className="pb-4 font-normal">Lieu</th>
                    </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                    {schedule.map((row, idx) => (
                        <tr key={idx} className="group hover:bg-white/50 transition">
                        <td className="py-5 font-medium">{row.debut_sceance}</td>
                        <td className="py-5 font-semibold uppercase">{row.matiere}</td>
                        <td className="py-5 text-gray-600">{row.professeur}</td>
                        <td className="py-5 text-gray-500 text-sm">{row.salle}</td>
                        </tr>
                    ))}
                    </tbody>
                </table>
                </div>
        </div>
       
      </div>
    </div>
  );
};



const StatCard2 = ({ title, value, suffix, description, color = "lime" }) => (
  <div className="bg-white/80 backdrop-blur-md p-6 rounded-3xl border shadow-sm">
    <h3 className="text-gray-500 text-lg font-medium">{title}</h3>

    <div className="mt-4 flex items-end gap-2">
      <span className="text-5xl font-bold text-gray-900">{value}</span>
      {suffix && (
        <span className={`text-${color}-600 text-xl font-semibold`}>
          {suffix}
        </span>
      )}
    </div>

    <p className="mt-3 text-sm text-gray-400">{description}</p>
  </div>
);



export default Dashboard;


// import React from 'react';
// import { 
//   ArrowUpRight, 
//   Plus, 
//   Check, 
//   X, 
//   MessageCircle,
//   ChevronDown,
//   Calendar
// } from 'lucide-react';

// // Composant pour les petites cartes de statistiques (GPA / On-time rate)
// const StatCard = ({ title, value, badgeLabel, description }) => (
//   <div className="bg-white/80 backdrop-blur-md p-6 rounded-3xl border border-white shadow-sm flex flex-col justify-between h-full">
//     <div className="flex justify-between items-start">
//       <h3 className="text-gray-500 font-medium text-lg">{title}</h3>
//       <div className="p-2 border border-gray-200 rounded-full">
//         <ArrowUpRight className="w-5 h-5 text-gray-800" />
//       </div>
//     </div>
//     <div className="mt-4 flex items-baseline gap-3">
//       <span className="text-5xl font-bold text-gray-900">{value}</span>
//       <span className="bg-lime-200 text-lime-800 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
//         {badgeLabel}
//       </span>
//     </div>
//     <p className="mt-4 text-sm text-gray-400 leading-relaxed">{description}</p>
//   </div>
// );

// const Dashboard = () => {
//   return (
//     <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 p-8 font-sans text-gray-900">
//          <header className="bg-gradient-to-br from-[#02044a] via-[#1f214d] to-[#02044a] text-white mx-6 rounded-xl min-h-[240px]" >
//               <div className="max-w-[1400px] mx-auto px-6 py-4">
//                 <div className="flex items-center justify-between mb-8">
//                   {/* Logo */}
//                   <div className="flex items-center gap-3">
//                     <div className="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center">
//                       <div className="w-6 h-6 border-2 border-white rounded-full"></div>
//                     </div>
//                     <span className="text-xl font-semibold">Inntegrate</span>
//                   </div>
      
//                   {/* Navigation */}
//                   <nav className="flex items-center gap-8">
//                     <a href="#" className="text-white font-medium">Dashboard</a>
//                     <a href="#" className="text-gray-400 hover:text-white transition-colors">Guests</a>
//                     <a href="#" className="text-gray-400 hover:text-white transition-colors">Reservations</a>
//                     <a href="#" className="text-gray-400 hover:text-white transition-colors">Rooms</a>
//                     <a href="#" className="text-gray-400 hover:text-white transition-colors">Restaurant</a>
//                   </nav>
      
//                   {/* User Actions */}
//                   {/* <div className="flex items-center gap-4">
//                     <button className="w-10 h-10 bg-gray-800 hover:bg-gray-700 rounded-full flex items-center justify-center transition-colors">
//                       <Search className="w-5 h-5" />
//                     </button>
//                     <button className="w-10 h-10 bg-gray-800 hover:bg-gray-700 rounded-full flex items-center justify-center transition-colors">
//                       <Mail className="w-5 h-5" />
//                     </button>
//                     <button className="w-10 h-10 bg-gray-800 hover:bg-gray-700 rounded-full flex items-center justify-center transition-colors">
//                       <Bell className="w-5 h-5" />
//                     </button>
//                     <div className="w-10 h-10 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center">
//                       <User className="w-6 h-6 text-white" />
//                     </div>
//                   </div> */}
//                 </div>
      
//                 {/* Welcome Section */}
//                 <div className="flex items-center justify-between">
//                   <h1 className="text-4xl font-bold">Good morning, Alex!</h1>
//                   <div className="flex items-center gap-3">
//                     <Calendar className="w-5 h-5 text-gray-400" />
//                     <span className="text-gray-300">January 9, 2024</span>
//                     <button className="ml-4 px-6 py-2.5 bg-[#2f80ED] hover:bg-[#1c5bbf] rounded-lg font-medium flex items-center gap-2 transition-colors">
//                       + New reservation
//                     </button>
//                   </div>
//                 </div>
//               </div>
//             </header>
//       <div className="max-w-7xl mx-auto grid grid-cols-12 gap-6">
        
//         {/* --- SECTION HAUTE : STATS & ATTENDANCE --- */}
//         <div className="col-span-12 lg:col-span-6 flex flex-row gap-6">
//           <StatCard 
//             title="GPA" 
//             value="4.7" 
//             badgeLabel="Élevé" 
//             description="Votre performance a augmenté de 2% par rapport au dernier semestre"
//           />
//           <StatCard 
//             title="Taux de ponctualité" 
//             value="96%" 
//             badgeLabel="Élevé" 
//             description="Vos scores ont augmenté de 12% par rapport au dernier semestre"
//           />
//         </div>

//         {/* --- PRÉSENCE EN CLASSE --- */}
//         <div className="col-span-12 lg:col-span-6 bg-white/80 backdrop-blur-md p-6 rounded-3xl border border-white shadow-sm">
//           <div className="flex justify-between items-center mb-8">
//             <h3 className="text-2xl font-semibold">Présence en classe</h3>
//             <button className="flex items-center gap-2 bg-black text-white px-4 py-2 rounded-full text-sm">
//               Mois <ChevronDown className="w-4 h-4" />
//             </button>
//           </div>
          
//           <div className="grid grid-cols-7 gap-y-4 text-center">
//             {['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map(day => (
//               <div key={day} className="text-gray-400 text-sm mb-2">{day}</div>
//             ))}
//             {/* Simulation de calendrier (juste un extrait) */}
//             {[...Array(28)].map((_, i) => {
//               const isWeekend = (i + 1) % 7 === 6 || (i + 1) % 7 === 0;
//               const isAbsent = i === 7; // Exemple d'absence le 2ème lundi
//               return (
//                 <div key={i} className="flex justify-center p-2">
//                   <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
//                     isWeekend ? 'bg-gray-100 text-gray-400' : 
//                     isAbsent ? 'bg-orange-500 text-white' : 'bg-lime-300 text-black'
//                   }`}>
//                     {isWeekend ? <X className="w-5 h-5" /> : isAbsent ? <X className="w-5 h-5" /> : <Check className="w-5 h-5" />}
//                   </div>
//                 </div>
//               );
//             })}
//           </div>
//         </div>

//         {/* --- MES TÂCHES --- */}
//         <div className="col-span-12 lg:col-span-6 bg-white/80 backdrop-blur-md p-8 rounded-3xl border border-white shadow-sm flex flex-col">
//           <div className="flex justify-between items-center mb-6">
//             <h3 className="text-2xl font-semibold">Mes tâches</h3>
//             <button className="p-2 border border-gray-200 rounded-full hover:bg-gray-50 transition">
//               <Plus className="w-6 h-6" />
//             </button>
//           </div>
          
//           <div className="flex gap-2 mb-8">
//             <button className="bg-black text-white px-4 py-2 rounded-full text-sm">Toutes</button>
//             <button className="bg-gray-100 text-gray-600 px-4 py-2 rounded-full text-sm">À faire</button>
//             <button className="bg-gray-100 text-gray-600 px-4 py-2 rounded-full text-sm">En cours</button>
//             <button className="bg-gray-100 text-gray-600 px-4 py-2 rounded-full text-sm">Fait</button>
//           </div>

//           <div className="space-y-8 flex-grow">
//             {/* Tâche 1 */}
//             <div className="relative">
//               <div className="flex justify-between items-start mb-2">
//                 <div>
//                   <h4 className="font-semibold text-lg leading-tight">Expérience virtuelle sur les réactions chimiques</h4>
//                   <p className="text-gray-400 text-sm mt-1">Chimie • 8 Juin</p>
//                 </div>
//                 <span className="bg-blue-100 text-blue-500 px-4 py-1 rounded-full text-sm font-medium">À faire</span>
//               </div>
//               <div className="flex items-center gap-1 text-gray-400 text-sm"><MessageCircle className="w-4 h-4" /> 7 commentaires</div>
//             </div>

//             {/* Tâche 2 avec barre de progression */}
//             <div>
//               <div className="flex justify-between items-start mb-2">
//                 <div>
//                   <h4 className="font-semibold text-lg">Tâche de correspondance en biologie</h4>
//                   <p className="text-gray-400 text-sm mt-1">Biologie • 3 Juin</p>
//                 </div>
//                 <span className="bg-orange-100 text-orange-500 px-4 py-1 rounded-full text-sm font-medium">En cours</span>
//               </div>
//               <div className="h-8 w-full bg-gray-100 rounded-full overflow-hidden flex mt-2">
//                 <div className="w-[40%] bg-orange-500 h-full"></div>
//                 <div className="w-[60%] bg-gray-200 h-full opacity-50" style={{backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 10px, white 10px, white 20px)'}}></div>
//               </div>
//             </div>

//             {/* Tâche 3 */}
//             <div>
//               <div className="flex justify-between items-start mb-2">
//                 <div>
//                   <h4 className="font-semibold text-lg">Influence des traditions culturelles</h4>
//                   <p className="text-gray-400 text-sm mt-1">Histoire de l'art • 2 Juin</p>
//                 </div>
//                 <span className="bg-orange-100 text-orange-500 px-4 py-1 rounded-full text-sm font-medium">En cours</span>
//               </div>
//               <div className="h-8 w-full bg-lime-300 rounded-full overflow-hidden mt-2"></div>
//             </div>
//           </div>

//           <button className="w-full bg-black text-white py-4 rounded-2xl mt-8 font-medium">Voir toutes les tâches</button>
//         </div>

//         {/* --- MON EMPLOI DU TEMPS --- */}
//         <div className="col-span-12 lg:col-span-6 bg-white/80 backdrop-blur-md p-8 rounded-3xl border border-white shadow-sm">
//           <div className="flex justify-between items-center mb-8">
//             <h3 className="text-2xl font-semibold">Mon emploi du temps</h3>
//             <button className="flex items-center gap-2 bg-black text-white px-4 py-2 rounded-full text-sm">
//               Aujourd'hui <ChevronDown className="w-4 h-4" />
//             </button>
//           </div>

//           <table className="w-full">
//             <thead>
//               <tr className="text-left text-gray-400 text-sm border-b border-gray-100">
//                 <th className="pb-4 font-normal">Heure</th>
//                 <th className="pb-4 font-normal">Cours</th>
//                 <th className="pb-4 font-normal">Professeur</th>
//                 <th className="pb-4 font-normal">Lieu</th>
//               </tr>
//             </thead>
//             <tbody className="divide-y divide-gray-50">
//               {[
//                 { time: '8:20', lesson: 'Biologie', teacher: 'Terry Melton', room: 'B2, salle 120' },
//                 { time: '9:00', lesson: 'Chimie', teacher: 'Olive Castillo', room: 'B2, salle 124' },
//                 { time: '10:00', lesson: 'Littérature', teacher: 'Jeremy Curry', room: 'B5, salle 223' },
//                 { time: '10:55', lesson: 'Histoire Art', teacher: 'Eleanor Padilla', room: 'B4, salle 178' },
//               ].map((row, idx) => (
//                 <tr key={idx} className="group hover:bg-white/50 transition">
//                   <td className="py-5 font-medium">{row.time}</td>
//                   <td className="py-5 font-semibold text-lg">{row.lesson}</td>
//                   <td className="py-5">
//                     <div className="flex items-center gap-2">
//                       <div className="w-8 h-8 rounded-full bg-gray-200 overflow-hidden">
//                         <img src={`https://i.pravatar.cc/100?u=${row.teacher}`} alt="avatar" />
//                       </div>
//                       <span className="text-sm text-gray-600">{row.teacher}</span>
//                     </div>
//                   </td>
//                   <td className="py-5 text-gray-500 text-sm">{row.room}</td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </div>

//       </div>
//     </div>
//   );
// };

// export default Dashboard;