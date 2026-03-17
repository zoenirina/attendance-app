"use client";;
import {format} from "date-fns";

import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {formatTime, getColorClass} from "@/components/helpers";
import {cn} from "@/lib/utils";
import {useCalendar} from "@/components/calendar-context";
import {fr} from "date-fns/locale/fr";

export function EventDropConfirmationDialog({
    open,
    onOpenChange,
    event,
    newStartDate,
    newEndDate,
    onConfirm,
    onCancel
}) {

    const {use24HourFormat} = useCalendar();

    if (!event || !newStartDate || !newEndDate) {
        return null;
    }

    const originalStart = new Date(event.startDate);

    //format en français
    const formatDate = (date) => {
        return format(date, "MMM dd, yyyy 'à '", fr) + formatTime(date, use24HourFormat);
    };

    const handleConfirm = () => {
        onConfirm();
        onOpenChange(false);
    };

    const handleCancel = () => {
        onCancel();
        onOpenChange(false);
    };

    return (
     <AlertDialog open={open} onOpenChange={onOpenChange}>
        <AlertDialogContent>
            <AlertDialogHeader>
            <AlertDialogTitle>Confirmer le déplacement de l’événement</AlertDialogTitle>
            <AlertDialogDescription>
                Êtes-vous sûr de vouloir déplacer
                <span
                className={cn(
                    getColorClass(event.color),
                    "mx-1 py-0.5 px-1 rounded-md"
                )}
                >
                {event.title}
                </span>
                de la date
                <strong className="mx-1">{formatDate(originalStart)}</strong> à
                <strong className="mx-1">{formatDate(newStartDate)}</strong> ?
            </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
            <AlertDialogCancel onClick={handleCancel}>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirm}>
                Déplacer l’événement
            </AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
        </AlertDialog>
    );
}
