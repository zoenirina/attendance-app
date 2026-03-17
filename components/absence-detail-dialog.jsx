"use client";

import { format, parseISO } from "date-fns";
import { fr } from "date-fns/locale";
import {
  Calendar,
  Clock,
  User,
  BookOpen,
  School,
  FileText,
  StickyNote,
  AlertCircle
} from "lucide-react";

import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";

import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { AddEditAbsenceDialog } from "./add-edit-absence-dialog";

/* helper simple pour enlever les secondes */
const formatTime = (time) => time?.slice(0, 5); // HH:mm

export function AbsenceDetailsDialog({ absence, children }) {
  const student = absence.student;
  const sceance = absence.sceance;

  const markAsPresent = async () => {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API}/absences/${absence.id}/mark-present`,
      { method: "PUT" }
    );

    const json = await res.json();
    if (!res.ok) throw new Error(json.message);

    toast.success("Statut modifié : présent");
    // optionnel : refresh data / mutate SWR / refetch
  } catch (error) {
    console.error(error);
    toast.error("Erreur lors du changement de statut");
  }
};


  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>

      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Détail de l'absence</DialogTitle>
        </DialogHeader>

        <ScrollArea className="max-h-[75vh]">
          <div className="space-y-4 p-4">

            {/* Étudiant */}
            <div className="flex gap-2">
              <User className="mt-1 size-4 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Étudiant  <span className="text-xs bg-lime-100 px-2 py-0.5 rounded">
                  {student.num_matricule}
                </span></p>
                <p className="text-sm text-muted-foreground">
                  {student.nom} {student.prenom}
                </p>
               
              </div>
            </div>

            {/* Classe */}
            <div className="flex gap-2">
              <School className="mt-1 size-4 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Classe</p>
                <p className="text-sm text-muted-foreground">
                  {sceance.classe.libelle}
                </p>
              </div>
            </div>

            {/* Matière */}
            <div className="flex gap-2">
              <BookOpen className="mt-1 size-4 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Matière</p>
                <p className="text-sm text-muted-foreground">
                  {sceance.matiere} — {sceance.salle}
                </p>
              </div>
            </div>

            {/* Date séance */}
            <div className="flex gap-2">
              <Calendar className="mt-1 size-4 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Date de la séance</p>
                <p className="text-sm text-muted-foreground">
                  {format(parseISO(sceance.date), "EEEE dd MMMM yyyy", { locale: fr })}
                </p>
              </div>
            </div>

            {/* Heure */}
            <div className="flex gap-2">
              <Clock className="mt-1 size-4 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Horaire</p>
                <p className="text-sm text-muted-foreground">
                  {formatTime(sceance.debut_sceance)} – {formatTime(sceance.fin_sceance)}
                </p>
              </div>
            </div>

            {/* Statut */}
            <div className="flex gap-2">
              <AlertCircle className="mt-1 size-4 text-red-500" />
              <div>
                <p className="text-sm font-medium">Statut</p>
                <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded">
                  Absent
                </span>
              </div>
            </div>

            {/* Justificatif */}
            <div className="flex gap-2 items-start">
            <FileText className="mt-1 size-4 text-muted-foreground" />

            <div className="space-y-1">
                <p className="text-sm font-medium">Justificatif</p>

                {!absence.justificatif ? (
                <p className="text-sm text-muted-foreground italic">
                    Non renseigné
                </p>
                ) : (
                <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-700 truncate max-w-[200px]">
                    {absence.justificatif.split("/").pop()}
                    </span>

                    <a
                    href={`${process.env.NEXT_PUBLIC_API_DEFAULT}/storage/${absence.justificatif}`}
                    download
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-medium text-[#00B383] hover:underline"
                    >
                    Télécharger
                    </a>
                </div>
                )}
            </div>
            </div>


            {/* Notes */}
            <div className="flex gap-2">
              <StickyNote className="mt-1 size-4 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Notes</p>
                <p className="text-sm text-muted-foreground italic">
                  {absence.notes ?? "Aucune note"}
                </p>
              </div>
            </div>

          </div>
        </ScrollArea>

        <div className="flex justify-end gap-2">
            {absence.status === "absent" && (
            <Button
                variant="success"
                className="bg-[#00B383] hover:bg-[#009970] text-white"
                onClick={markAsPresent}
            >
                Marquer comme présent
            </Button>
            )}

            <AddEditAbsenceDialog absence={absence}>
                <Button variant="outline">
                   Modifier
                </Button>
            </AddEditAbsenceDialog>

          <DialogClose asChild>
            <Button variant="outline">Fermer</Button>
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
}
