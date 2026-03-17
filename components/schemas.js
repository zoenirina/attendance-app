import { z } from "zod";

export const seanceSchema = z.object({
  classe_id: z.number().min(1, "La classe est obligatoire"),
  date: z.date({
    required_error: "La date est obligatoire",
  }),
  debut_sceance: z.string().min(1, "L'heure de début est obligatoire"),
  fin_sceance: z.string().min(1, "L'heure de fin est obligatoire"),
  salle: z.string().min(1, "La salle est obligatoire"),
  matiere: z.string().min(1, "La matière est obligatoire"),
  professeur: z.string().min(1, "Le professeur est obligatoire"),
  status: z.enum(["planifiee", "annulee", "en_cours", "terminee"], {
    required_error: "Le statut est obligatoire",
  }),
});