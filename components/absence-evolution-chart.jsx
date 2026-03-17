"use client";

import { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { fetchData } from "@/utils/fetchWithFallback";
import { SkeletonRows, EmptyState } from "@/components/EmptyState";
import { toast } from "sonner";

export default function AbsenceEvolutionChart() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData(
      `${process.env.NEXT_PUBLIC_API}/dashboard/absences/evolution`,
      setLoading,
      []
    )
      .then((res) => {
        setData(res);
        console.log("Évolution absences :", res);
      })
      .catch(() => {
        toast.error("Impossible de charger l'évolution des absences");
      });
  }, []);

  if (loading) return <SkeletonRows rows={4} />;

  if (!data || data.length === 0) {
    return <EmptyState text="Aucune donnée d'évolution disponible" />;
  }

  return (
    <div className="bg-white/40 border rounded-xl p-4">
      <h3 className="font-semibold mb-4">Évolution des absences</h3>

      <ResponsiveContainer width="100%" height={260}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis allowDecimals={false} />
          <Tooltip />
          <Line
            type="monotone"
            dataKey="total"
            stroke="#A1F1AB"
            strokeWidth={3}
            dot={{ r: 4 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
