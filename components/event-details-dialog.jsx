"use client";;
import { format, parseISO } from "date-fns";
import { fr } from "date-fns/locale";
import { Calendar, Clock, Text, User } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useCalendar } from "@/components/calendar-context";
import { AddEditEventDialog } from "@/components/add-edit-event-dialog";
import { formatTime } from "@/components/helpers";
import DeleteEventDialog from "./delete-event-dialog";

export function EventDetailsDialog({
    event,
    children
}) {
	const startDate = parseISO(event.startDate);
	const endDate = parseISO(event.endDate);
	const { use24HourFormat, removeEvent } = useCalendar();

	// const deleteEvent = async (eventId) => {
	// 	try {
	// 		const res = await fetch(`${process.env.NEXT_PUBLIC_API}/sceances/${eventId}`, {
	// 			method: 'DELETE'
	// 		});
	// 		if (!res.ok) throw new Error('Erreur suppression');
	// 		removeEvent(eventId);
	// 		toast.success("Séance supprimée avec succès.");
	// 	} catch (error) {
	// 		console.error(error);
	// 		toast.error("Erreur lors de la suppression de la séance.");
	// 	}
	// };

	return (
        <Dialog>
            <DialogTrigger asChild>{children}</DialogTrigger>
            <DialogContent>
				<DialogHeader>
					<DialogTitle>{event.title}</DialogTitle>
				</DialogHeader>

				<ScrollArea className="max-h-[80vh]">
					<div className="space-y-4 p-4">
						<div className="flex items-start gap-2">
							<User className="mt-1 size-4 shrink-0 text-muted-foreground" />
							<div>
								<p className="text-sm font-medium">Responsable</p>
								<p className="text-sm text-muted-foreground">
									{event.user.name}
								</p>
							</div>
						</div>

						<div className="flex items-start gap-2">
							<Calendar className="mt-1 size-4 shrink-0 text-muted-foreground" />
							<div>
								<p className="text-sm font-medium">Date de début</p>
								<p className="text-sm text-muted-foreground">
									{format(startDate, "EEEE dd MMMM", { locale: fr })}
									<span className="mx-1">à</span>
									{formatTime(parseISO(event.startDate), use24HourFormat)}
								</p>
							</div>
						</div>

						<div className="flex items-start gap-2">
							<Clock className="mt-1 size-4 shrink-0 text-muted-foreground" />
							<div>
								<p className="text-sm font-medium">Date de fin</p>
								<p className="text-sm text-muted-foreground">
									{format(endDate, "EEEE dd MMMM", { locale: fr })}
									<span className="mx-1">à</span>
									{formatTime(parseISO(event.endDate), use24HourFormat)}
								</p>
							</div>
						</div>

						<div className="flex items-start gap-2">
							<Text className="mt-1 size-4 shrink-0 text-muted-foreground" />
							<div>
								<p className="text-sm font-medium">Description</p>
								<p className="text-sm text-muted-foreground">
									{event.description}
								</p>
							</div>
						</div>
					</div>
				</ScrollArea>
				<div className="flex justify-end gap-2">
					<AddEditEventDialog event={event}>
						<Button variant="outline">Modifier</Button>
					</AddEditEventDialog>
					<DeleteEventDialog eventId={event.id}>
						<Button variant="destructive">
							Supprimer
						</Button>
					</DeleteEventDialog>
					
				</div>
				<DialogClose />
			</DialogContent>
        </Dialog>
    );
}
