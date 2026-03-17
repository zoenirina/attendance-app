"use client";

import React, { useEffect, useState } from "react";
import { fetchData } from "@/utils/fetchWithFallback";
import SoftBackground from "@/components/SoftBackground";
import {
  Users,
  Camera,
  CheckCircle,
  XCircle,
  Clock,
  Bell,
  Moon,
  Search,
  Calendar,
  Download,
  Plus,
  MoreHorizontal,
  Activity,
  MapPin,
  PlusIcon
} from "lucide-react";
import { StatsGrid } from "@/components/StatsGrid";
import {motion} from "framer-motion";
import { CameraSlash, Home, Home2, Home3, Location } from "iconsax-react";
import { EmptyState, SkeletonRows } from "@/components/EmptyState";

export default function DashboardPointage() {
  const fallbackStats = [
    { label: "Total Étudiants", value: 325, icon: "Users" },
    { label: "Présences Aujourd’hui", value: 287, icon: "CheckCircle" },
    { label: "Absences", value: 38, icon: "XCircle" },
    { label: "Caméras Actives", value: 4, icon: "Camera" },
  ];

  // const fallbackHistorique = [
  //   { nom: "Randria Mamy", niveau: "L2", heure: "07:32", confiance: 0.93, status: "success" },
  //   { nom: "Feno Harena", niveau: "L1", heure: "07:41", confiance: 0.45, status: "fail" },
  // ];

  const fallbackHistorique = [
    {
      id: 1,
      name: "Randria Mamy",
      class: "L2",
      date: "21 Nov 2025",
      clockIn: "07:32",
      clockOut: "11:45",
      late: "Non",
      status: "success",
    },
    {
      id: 2,
      name: "Feno Harena",
      class: "L1",
      date: "21 Nov 2025",
      clockIn: "07:41",
      clockOut: "—",
      late: "Oui",
      status: "fail",
    },
  ];

  const fallbackAbsences = [
    { nom: "Andrianina Tiana", date: "21 Nov 2025", motif: "Non justifiée" },
  ];

  const fallbackCameras = [
    { nom: "Camera Entrée Principale", état: true },
    { nom: "Camera Bloc A", état: true },
    { nom: "Camera Bloc B", état: false },
  ];

const [stats, setStats] =  useState([]); // useState(fallbackStats);
const [loadingStats, setLoadingStats] = useState(true);

const [historique, setHistorique] =  useState([]); //useState(fallbackHistorique);
const [loadingHistorique, setLoadingHistorique] = useState(true);

const [absences, setAbsences] =  useState([]); // useState(fallbackAbsences);
const [loadingAbsences, setLoadingAbsences] = useState(true);

const [cameras, setCameras] = useState([]); // useState(fallbackCameras);
const [loadingCameras, setLoadingCameras] = useState(true);


useEffect(() => {
  async function loadData() {
    setStats(
      await fetchData(`${process.env.NEXT_PUBLIC_API}/stats`, setLoadingStats, [])
    );

    setHistorique(
      await fetchData(
        `${process.env.NEXT_PUBLIC_API}/pointages/today`,
        setLoadingHistorique,
        []
      )
    );

    setAbsences(
      await fetchData(
        `${process.env.NEXT_PUBLIC_API}/absences/today`,
        setLoadingAbsences,
        []
      )
    );

    setCameras(
      await fetchData(
        `${process.env.NEXT_PUBLIC_API}/cameras`,
        setLoadingCameras,
        []
      )
    );
  }

  loadData();
}, []);



  return (
       <SoftBackground>
        <header className="bg-white border-b border-gray-200 px-8 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              Bonjour Bella !
            </h1>
            <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
          <Home2 color="#717772" variant="Bulk" className="size-3.5"/>


 Home
          </p>
          </div>

          <div className="flex items-center gap-4">
            <button className="p-2 hover:bg-gray-50 rounded-lg">
              <Moon className="w-5 h-5 text-gray-600" />
            </button>
            <button className="p-2 hover:bg-gray-50 rounded-lg relative">
              <Bell className="w-5 h-5 text-gray-600" />
              <div className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full"></div>
            </button>
            <img
              src="/api/placeholder/40/40"
              className="w-10 h-10 rounded-full border"
            />
          </div>
        </header>

      <StatsGrid stats={stats}/>

    <div className="gap-x-6 px-6 md:px-8 grid grid-cols-1 md:grid-cols-4 ">

      {/* SECTION ABSENCES */}
  
      <div className="bg-white/40 backdrop-blur-sm backdrop-filter rounded-xl border border-[#EFEFEF]/40 p-4 col-span-3">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-gray-900">Historique des absences</h2>
          {/* <div className="flex items-center gap-8"> */}
            <button className="border rounded-md border-[#dad8d8] gap-2 px-3 py-2 flex items-center text-sm text-gray-900 cursor-pointer hover:bg-white/60 bg-white/40">
              <PlusIcon size={20} className="stroke-gray-900"/>
              Ajouter
            </button>
            
            {/* <button className="text-gray-500">•••</button> */}
          {/* </div>        */}
        </div>

              {loadingAbsences ? (
    <SkeletonRows rows={4} />
  ) : absences.length === 0 ? (
    <EmptyState text="Aucune absence enregistrée." />
  ) : (
        absences.map((item, index) => (
          <div key={index} className="flex gap-4 mb-4">
            
            {/* Date formatée */}
            <div className="flex flex-col items-center justify-center min-w-[60px]">
              <span className="text-gray-600 text-sm">
                {item.date.split(" ")[1]} {/* Mois */}
              </span>
              <span className="text-3xl font-bold text-gray-900">
                {item.date.split(" ")[0]} {/* Jour */}
              </span>
            </div>

            {/* Card */}
            <div className="flex-1 bg-white rounded-xl p-4 border border-gray-100">
              <div className="flex justify-between items-center">
                <h3 className="font-semibold text-gray-800">{item.nom}</h3>
                <span
                className={`text-sm px-3 py-1 rounded-full
                  ${
                    item.motif === "Justifié"
                      ? "bg-green-200 text-green-800"
                      : item.motif === "Non justifié"
                      ? "bg-red-200 text-red-800"
                      : "bg-gray-200 text-gray-800"
                  }`}
              >
                {item.motif || "Statut inconnu"}
              </span>
              </div>
              <p className="text-gray-500 text-sm mt-1">
                Date d'absence : {item.date}
              </p>
            </div>
          </div>
       ) ))}
      </div>


      {/* SECTION CAMERAS */}
      <div className="bg-white/40 backdrop-blur-sm backdrop-filter rounded-xl border border-[#EFEFEF] p-4 col-span-1">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-gray-900">Liste des caméras</h2>
          <button className="text-gray-500">•••</button>
        </div>

        
          {
          loadingCameras ? (
            <SkeletonRows rows={3} />
          ) : cameras.length === 0 ? (
            <EmptyState text="Aucune caméra trouvée." />
          ) : (
            cameras.map((cam, index) => (
          <div
            key={index}
            className="flex items-center justify-between bg-white border border-gray-100 rounded-xl p-4 mb-3"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#f7f7f7] flex items-center justify-center">
                <Camera color="#000" className="size-4"/>
              </div>
              <div>
                <h3 className="font-semibold text-gray-800">{cam.nom}</h3>
                <p className="text-gray-500 text-sm">
                  État : {cam.état ? "Active" : "Inactive"}
                </p>
              </div>
            </div>

            <span
              className={`px-2 py-1.5 rounded-full text-xs ${
                cam.état
                  ? "bg-green-100 text-green-700"
                  : "bg-red-100 text-red-700"
              }`}
            >
              {cam.état ? "ON" : "OFF"}
            </span>
          </div>
        )))}
      </div>
    </div>


        {/* TABLEAU POINTAGE */}
<section className="px-8 mb-8">
  <h2 className="text-lg font-semibold mb-3">
    Historique de Pointage (Dernières Reconnaissances)
  </h2>

  <div className="rounded-2xl overflow-hidden border border-gray-200">
    <table className="w-full">
      <thead>
        <tr className="text-left text-gray-600 text-xs uppercase tracking-wider bg-[#f6f6f6]">
          <th className="px-6 py-4 font-medium">ID Étudiant</th>
          <th className="px-6 py-4 font-medium">Étudiant</th>
          <th className="px-6 py-4 font-medium">Date</th>
          <th className="px-6 py-4 font-medium">Classe</th>
          <th className="px-6 py-4 font-medium">Statut</th>
          <th className="px-6 py-4 font-medium">Heure d’arrivée</th>
          <th className="px-6 py-4 font-medium">Heure de sortie</th>
          <th className="px-6 py-4 font-medium">Retard</th>
          <th className="px-6 py-4 font-medium">Localisation</th>
        </tr>
      </thead>

      <tbody className="divide-y divide-gray-200">
        {loadingHistorique ? (
          <tr className="bg-white">
            <td colSpan={9}>
              <SkeletonRows rows={8} />
            </td>
          </tr>
        ) : historique.length === 0 ? (
          <tr className="bg-white">
            <td colSpan={9}>
              <EmptyState text="Aucun pointage détecté aujourd’hui." />
            </td>
          </tr>
        ) : (
          historique.map((student, index) => (
            <motion.tr
              key={student.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="hover:bg-white/80 bg-white/60 backdrop-blur-sm transition"
            >
              <td className="px-6 py-5 text-gray-700 text-sm">{student.id}</td>

              <td className="px-6 py-5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-300 to-blue-500 rounded-full flex items-center justify-center text-white font-medium text-sm">
                    {student.name.charAt(0)}
                  </div>
                  <div>
                    <div className="font-medium text-gray-900 text-sm">{student.name}</div>
                    <div className="text-xs text-gray-500">{student.class}</div>
                  </div>
                </div>
              </td>

              <td className="px-6 py-5 text-gray-700 text-sm">{student.date}</td>

              <td className="px-6 py-5">
                <span className="px-3 py-1.5 bg-yellow-100 text-yellow-700 rounded-lg text-xs font-medium">
                  {student.class}
                </span>
              </td>

              <td className="px-6 py-5">
                <span className="px-3 py-1.5 bg-blue-100 text-blue-700 rounded-lg text-xs font-medium">
                  {student.status}
                </span>
              </td>

              <td className="px-6 py-5 text-gray-700 text-sm">{student.clockIn}</td>
              <td className="px-6 py-5 text-gray-700 text-sm">{student.clockOut}</td>
              <td className="px-6 py-5 text-gray-500 text-sm">{student.late}</td>

              <td className="px-6 py-5">
                <button className="flex items-center gap-2 text-yellow-600 hover:text-yellow-500 transition">
                  <Location size={16} />
                  <span className="text-xs font-medium">Voir sur la carte</span>
                </button>
              </td>
            </motion.tr>
          ))
        )}
      </tbody>
    </table>
  </div>
</section>
    </SoftBackground>
  );
}