import { TrashIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useCalendar } from "@/components/calendar-context";

export default function DeleteEventDialog({
    eventId
}) {
	const { removeEvent } = useCalendar();
	const [isDeleting, setIsDeleting] = useState(false);

	const deleteEvent = async () => {
		setIsDeleting(true);
		try {
			const res = await fetch(`${process.env.NEXT_PUBLIC_API}/sceances/${eventId}`, {
				method: 'DELETE'
			});
			if (!res.ok) throw new Error('Erreur suppression');
			removeEvent(eventId);
			toast.success("Séance supprimée avec succès.");
		} catch (error) {
			console.error(error);
			toast.error("Erreur lors de la suppression de la séance.");
		} finally {
			setIsDeleting(false);
		}
	};

	if (!eventId) {
		return null;
	}

	return (
        <AlertDialog>
            <AlertDialogTrigger asChild>
				<Button variant="destructive">
					<TrashIcon />
					Supprimer
				</Button>
			</AlertDialogTrigger>
            <AlertDialogContent>
				<AlertDialogHeader>
					<AlertDialogTitle>Êtes-vous absolument sûr ?</AlertDialogTitle>
					<AlertDialogDescription>
						Cette action ne peut pas être annulée. Cela supprimera définitivement votre
						séance et retirera les données de séance de nos serveurs.
					</AlertDialogDescription>
				</AlertDialogHeader>
				<AlertDialogFooter>
					<AlertDialogCancel disabled={isDeleting}>Annuler</AlertDialogCancel>
					<AlertDialogAction onClick={deleteEvent} disabled={isDeleting}>
						{isDeleting ? "Suppression..." : "Continuer"}
					</AlertDialogAction>
				</AlertDialogFooter>
			</AlertDialogContent>
        </AlertDialog>
    );
}
