"use client"

import React, { Suspense, useEffect } from "react"
import { Calendar } from "@/components/calendar"
import { CalendarSkeleton } from "@/components/calendar-skeleton";

export default function SeancePage() {
const[events, setEvents] = React.useState([])
const[classes, setClasses] = React.useState([])

  useEffect(() => {
    getEvents();
    fetch(`${process.env.NEXT_PUBLIC_API}/classes`)
			.then(res => res.json())
			.then(data => setClasses(data.data || []))
			.catch(err => console.error('Erreur chargement classes:', err));
  }, []);

  async function getEvents() {
    console.log("fetching sceance data...", `${process.env.NEXT_PUBLIC_API}/sceances`);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API}/sceances`);
      if (!res.ok) {
        throw new Error("Erreur lors du chargement des événements");
      }
      const data = await res.json();
      // console.log("data sceance", data);
      // 🔁 Mapping API → Calendar
      setEvents(data.data?.map((sceance) => ({
        id: sceance.id,
        startDate: `${sceance.date}T${sceance.debut_sceance}`,
        endDate: `${sceance.date}T${sceance.fin_sceance}`,
        title: `${sceance.matiere} (${sceance.salle})`,
        color: sceance.status === "active" ? "#22c55e" : "#ef4444",
        description: `Prof: ${sceance.professeur}`,
        status: sceance.status,
        user: {
          id: sceance.classe.id,
          name: sceance.classe.libelle,
          picturePath: null,
        },
      })) || []);
    } catch (error) {
      console.error("Erreur lors du chargement des séances:", error);
    }
  }
  return (
    <div className="px-4">
        <Suspense fallback={<CalendarSkeleton />}>
      <Calendar events={events} users={[]} classes={classes} />
    </Suspense>
    </div>
  
  );
}
