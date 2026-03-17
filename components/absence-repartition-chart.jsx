"use client";

import { useEffect, useState } from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { fetchData } from "@/utils/fetchWithFallback";
import { SkeletonRows, EmptyState } from "@/components/EmptyState";
import { toast } from "sonner";

const COLORS = ["#A1F1AB", "#F84B82"];

export default function AbsenceRepartitionChart() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData(
      `${process.env.NEXT_PUBLIC_API}/dashboard/absences/repartition`,
      setLoading,
      null
    )
      .then((res) => {
        const formatted = [
          { name: "Justifiées", value: res.justifiees },
          { name: "Non justifiées", value: res.non_justifiees },
        ];
        setData(formatted);
        console.log("Répartition absences :", formatted);
      })
      .catch(() => {
        toast.error("Impossible de charger la répartition des absences");
      });
  }, []);

  if (loading) return <SkeletonRows rows={4} />;

  if (!data || data.every((d) => d.value === 0)) {
    return <EmptyState text="Aucune absence enregistrée" />;
  }

  return (
    <div className="bg-white/40 border rounded-xl p-4">
      <h3 className="font-semibold mb-4">Répartition des absences</h3>

      <ResponsiveContainer width="100%" height={250}>
        <PieChart>
          <Pie
            data={data}
            innerRadius={60}
            outerRadius={90}
            paddingAngle={5}
            dataKey="value"
            isAnimationActive
            label
          >
            {data.map((_, index) => (
              <Cell key={index} fill={COLORS[index]} />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>

      <div className="flex justify-center gap-6 mt-4 text-sm">
        <span className="flex items-center gap-2">
          <span className="w-3 h-3 bg-[#A1F1AB] rounded-full" />
          Justifiées
        </span>
        <span className="flex items-center gap-2">
          <span className="w-3 h-3 bg-[#F84B82] rounded-full" />
          Non justifiées
        </span>
      </div>
    </div>
  );
}
