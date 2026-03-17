import React from "react";
import { Users, CheckCircle, XCircle, Clock } from "lucide-react";
import { motion } from "framer-motion";

export default function StatsCard({
  title,
  icon: Icon,
  value,
  date,
  percent,
  trend,
  color = "green",
  loading = false,
}) {
  const trendColor =
    trend === "up"
      ? "text-green-600"
      : trend === "down"
      ? "text-red-600"
      : "text-yellow-600";

  const bgBadge =
    trend === "up"
      ? "bg-green-100 text-green-600"
      : trend === "down"
      ? "bg-red-100 text-red-600"
      : "bg-pr-gray text-yellow-600";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="bg-white/40 backdrop-filter backdrop-blur-sm rounded-xl p-3 border border-[#EFEFEF] "
    >
      {/* HEADER */}
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm font-medium text-gray-600">{title}</span>
        {Icon && <Icon className="w-5 h-5 text-gray-400" />}
      </div>

      {/* CARD CONTENT */}
      {loading ? (
        <div className="animate-pulse p-4 bg-white rounded-md h-[80px]" />
      ) : (
        <motion.div
          initial={{ scale: 0.95 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.3 }}
          className="flex p-4 items-end justify-between bg-white drop-shadow-xs rounded-md border border-slate-100"
        >
          <div>
            <div className="text-3xl font-bold text-gray-900">{value}</div>
            <div className="text-xs text-gray-500 mt-1">Mise à jour : {date}</div>
          </div>

          <div className={`flex items-center gap-2 ${trendColor} text-sm font-medium`}>
            <div className={`px-2 py-1 rounded-full ${bgBadge} text-xs`}>
              {percent}
            </div>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}

// Exemple d'utilisation dans une grille
export function StatsGrid({ stats }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 p-8">
      <StatsCard
        title="Total Étudiants"
        icon={Users}
        value={stats?.total_etudiants}
        date={stats?.date}
        percent={stats?.growthStudents}
        trend={stats?.trendStudents}
      />
      <StatsCard
        title="Total absents"
        icon={Clock}
        value={stats?.total_absences}
        date={stats?.date}
        percent={stats?.growthLate}
        trend={stats?.trendLate}
      />
      <StatsCard
        title="Absents aujourd’hui"
        icon={XCircle}
        value={stats?.non_justifiees}
        date={stats?.date}
        percent={stats?.growthAbsence}
        trend={stats?.trendAbsence}
      />
      <StatsCard
        title="Présents aujourd’hui"
        icon={CheckCircle}
        value={stats?.aujourdhui}
        date={stats?.date}
        percent={stats?.growthPresence}
        trend={stats?.trendPresence}
      />

    </div>
  );
}