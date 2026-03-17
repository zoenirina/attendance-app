import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
	Modal,
	ModalClose,
	ModalContent,
	ModalDescription,
	ModalFooter,
	ModalHeader,
	ModalTitle,
	ModalTrigger,
} from "@/components/responsive-modal";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { COLORS } from "@/components/constants";
import { useCalendar } from "@/components/calendar-context";
import { useDisclosure } from "@/components/hooks";
import { seanceSchema } from "@/components/schemas";

export function AddEditEventDialog({

    children,
    startDate,
    startTime,
    event
}) {
	const { isOpen, onClose, onToggle } = useDisclosure();
	const { addEvent, updateEvent } = useCalendar();
	const [sceanceData, setSceanceData] = useState(null);
	const [loading, setLoading] = useState(false);
	const [classes, setClasses] = useState([]);

	useEffect(() => {
		// Fetch classes
		fetch(`${process.env.NEXT_PUBLIC_API}/classes`)
			.then(res => res.json())
			.then(data => setClasses(data.data || []))
			.catch(err => console.error('Erreur chargement classes:', err));
	}, []);

	const isEditing = !!event;

	const initialData = useMemo(() => {
		if (!event) {
			return {
				classe_id: '',
				date: startDate ? new Date(startDate) : new Date(),
				debut_sceance: startTime ? `${startTime.hour.toString().padStart(2, '0')}:${startTime.minute.toString().padStart(2, '0')}:00` : '08:00:00',
				fin_sceance: '10:00:00',
				salle: '',
				matiere: '',
				professeur: '',
				status: 'planifiee'
			};
		}
		return {}; // for edit, will be reset later
	}, [startDate, startTime, event]);

	const form = useForm({
		resolver: zodResolver(seanceSchema),
		defaultValues: initialData,
	});

	useEffect(() => {
		if (event) {
			setLoading(true);
			fetch(`${process.env.NEXT_PUBLIC_API}/sceances/${event.id}`)
				.then(res => res.json())
				.then(data => {
					const sceance = data.data;
					setSceanceData(sceance);
					form.reset({
						classe_id: parseInt(sceance.classe_id),
						date: new Date(sceance.date),
						debut_sceance: sceance.debut_sceance,
						fin_sceance: sceance.fin_sceance,
						salle: sceance.salle,
						matiere: sceance.matiere,
						professeur: sceance.professeur,
						status: sceance.status
					});
				})
				.catch(error => {
					console.error('Erreur chargement séance:', error);
					toast.error('Erreur lors du chargement de la séance');
				})
				.finally(() => setLoading(false));
		} else {
			setSceanceData(null);
			form.reset(initialData);
		}
	}, [event, form, initialData]);

const onSubmit = async (values) => {
	try {
		if (isEditing && !event?.id) {
			throw new Error("ID de séance manquant pour la modification");
		}

		

	const payload = {
		...values,
		date: format(values.date, "yyyy-MM-dd"),
		debut_sceance: normalizeTime(values.debut_sceance),
		fin_sceance: normalizeTime(values.fin_sceance),
	};

		const url = isEditing
			? `${process.env.NEXT_PUBLIC_API}/sceances/edit/${event.id}`
			: `${process.env.NEXT_PUBLIC_API}/sceances/add`;

		const res = await fetch(url, {
			method: isEditing ? "PUT" : "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(payload),
		});

		const json = await res.json(); // UNE SEULE FOIS

		if (!res.ok) {
			console.error("Erreur API :", json);
			throw new Error(json.message || "Erreur API");
		}

		const data = json.data;

		console.log("Séance créée/modifiée :", data);

		const calendarEvent = {
			id: data.id,
			startDate: `${data.date}T${data.debut_sceance}`,
			endDate: `${data.date}T${data.fin_sceance}`,
			title: `${data.matiere} (${data.salle})`,
			color: data.status === "planifiee" ? "#22c55e" : "#ef4444",
			description: `Prof: ${data.professeur}`,
			user: {
				id: data.classe_id, // ⚠ backend ne renvoie pas la relation
				name: "",
				picturePath: null,
			},
		};

		isEditing ? updateEvent(calendarEvent) : addEvent(calendarEvent);
		toast.success(`Séance ${isEditing ? "modifiée" : "créée"} avec succès`);
		onClose();
		form.reset();

	} catch (error) {
		console.error(`Erreur ${isEditing ? "modification" : "création"} séance:`, error);
		toast.error(`Échec de ${isEditing ? "la modification" : "la création"} de la séance`);
	}
};

const normalizeTime = (time) => {
			if (!time) return time;
			return time.length === 5 ? `${time}:00` : time;
		};
	return (
        <Modal open={isOpen} onOpenChange={onToggle} modal={false}>
            <ModalTrigger asChild>{children}</ModalTrigger>
            <ModalContent>
				<ModalHeader>
					<ModalTitle>{isEditing ? "Modifier la Séance" : "Ajouter une Nouvelle Séance"}</ModalTitle>
					<ModalDescription>
						{isEditing
							? "Modifiez les détails de la séance."
							: "Créez une nouvelle séance pour votre emploi du temps."}
					</ModalDescription>
				</ModalHeader>

				<Form {...form}>
					<form
                        id="event-form"
                        onSubmit={form.handleSubmit(onSubmit)}
                        className="grid gap-4 py-4">
						<FormField
                            control={form.control}
                            name="classe_id"
                            render={({ field, fieldState }) => (
								<FormItem>
									<FormLabel htmlFor="classe_id" className="required">
										Classe
									</FormLabel>
									<FormControl>
										<Select value={field.value.toString()} onValueChange={(value) => field.onChange(parseInt(value))}>
											<SelectTrigger className={fieldState.invalid ? "border-red-500" : ""}>
												<SelectValue placeholder="Sélectionnez une classe" />
											</SelectTrigger>
											<SelectContent>
												{classes.map((cls) => (
													<SelectItem key={cls.id} value={cls.id.toString()}>
														{cls.libelle}
													</SelectItem>
												))}
											</SelectContent>
										</Select>
									</FormControl>
									<FormMessage />
								</FormItem>
							)} />
						<FormField
                            control={form.control}
                            name="date"
                            render={({ field }) => (
								<FormItem>
									<FormLabel className="required">Date</FormLabel>
									<FormControl>
										<Input
											type="date"
											value={format(field.value, 'yyyy-MM-dd')}
											onChange={(e) => field.onChange(new Date(e.target.value))}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)} />
						<div className="grid grid-cols-2 gap-4">
							<FormField
								control={form.control}
								name="debut_sceance"
								render={({ field, fieldState }) => (
									<FormItem>
										<FormLabel className="required">Heure de début</FormLabel>
										<FormControl>
											<Input
												type="time"
												{...field}
												className={fieldState.invalid ? "border-red-500" : ""}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)} />
							<FormField
								control={form.control}
								name="fin_sceance"
								render={({ field, fieldState }) => (
									<FormItem>
										<FormLabel className="required">Heure de fin</FormLabel>
										<FormControl>
											<Input
												type="time"
												{...field}
												className={fieldState.invalid ? "border-red-500" : ""}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)} />
						</div>
						<FormField
                            control={form.control}
                            name="salle"
                            render={({ field, fieldState }) => (
								<FormItem>
									<FormLabel className="required">Salle</FormLabel>
									<FormControl>
										<Input
											placeholder="Salle A1"
											{...field}
											className={fieldState.invalid ? "border-red-500" : ""}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)} />
						<FormField
                            control={form.control}
                            name="matiere"
                            render={({ field, fieldState }) => (
								<FormItem>
									<FormLabel className="required">Matière</FormLabel>
									<FormControl>
										<Input
											placeholder="Mathématiques"
											{...field}
											className={fieldState.invalid ? "border-red-500" : ""}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)} />
						<FormField
                            control={form.control}
                            name="professeur"
                            render={({ field, fieldState }) => (
								<FormItem>
									<FormLabel className="required">Professeur</FormLabel>
									<FormControl>
										<Input
											placeholder="Rakoto Jean"
											{...field}
											className={fieldState.invalid ? "border-red-500" : ""}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)} />
						<FormField
                            control={form.control}
                            name="status"
                            render={({ field, fieldState }) => (
								<FormItem>
									<FormLabel className="required">Statut</FormLabel>
									<FormControl>
										<Select value={field.value} onValueChange={field.onChange}>
											<SelectTrigger className={fieldState.invalid ? "border-red-500" : ""}>
												<SelectValue placeholder="Sélectionnez un statut" />
											</SelectTrigger>
											<SelectContent>
												<SelectItem value="planifiee">Planifiée</SelectItem>
												<SelectItem value="annulee">Annulée</SelectItem>
												<SelectItem value="en_cours">En cours</SelectItem>
												<SelectItem value="terminee">Terminée</SelectItem>
											</SelectContent>
										</Select>
									</FormControl>
									<FormMessage />
								</FormItem>
							)} />
					</form>
				</Form>
				<ModalFooter className="flex justify-end gap-2">
					<ModalClose asChild>
						<Button type="button" variant="outline">
							Annuler
						</Button>
					</ModalClose>
					<Button form="event-form" type="submit">
						{isEditing ? "Sauvegarder" : "Créer la Séance"}
					</Button>
				</ModalFooter>
			</ModalContent>
        </Modal>
    );
}


// import { zodResolver } from "@hookform/resolvers/zod";
// import { addMinutes, format, set } from "date-fns";
// import { useEffect, useMemo } from "react";
// import { useForm } from "react-hook-form";
// import { toast } from "sonner";
// import { Button } from "@/components/ui/button";
// import { DateTimePicker } from "@/components/date-time-picker";
// import {
// 	Form,
// 	FormControl,
// 	FormField,
// 	FormItem,
// 	FormLabel,
// 	FormMessage,
// } from "@/components/ui/form";
// import { Input } from "@/components/ui/input";
// import {
// 	Modal,
// 	ModalClose,
// 	ModalContent,
// 	ModalDescription,
// 	ModalFooter,
// 	ModalHeader,
// 	ModalTitle,
// 	ModalTrigger,
// } from "@/components/responsive-modal";
// import {
// 	Select,
// 	SelectContent,
// 	SelectItem,
// 	SelectTrigger,
// 	SelectValue,
// } from "@/components/ui/select";
// import { Textarea } from "@/components/ui/textarea";
// import { COLORS } from "@/components/constants";
// import { useCalendar } from "@/components/calendar-context";
// import { useDisclosure } from "@/components/hooks";
// import { eventSchema } from "@/components/schemas";

// export function AddEditEventDialog({
//     children,
//     startDate,
//     startTime,
//     event
// }) {
// 	const { isOpen, onClose, onToggle } = useDisclosure();
// 	const { addEvent, updateEvent } = useCalendar();
// 	const isEditing = !!event;

// 	const initialDates = useMemo(() => {
// 		if (!isEditing && !event) {
// 			if (!startDate) {
// 				const now = new Date();
// 				return { startDate: now, endDate: addMinutes(now, 30) };
// 			}
// 			const start = startTime
// 				? set(new Date(startDate), {
// 						hours: startTime.hour,
// 						minutes: startTime.minute,
// 						seconds: 0,
// 					})
// 				: new Date(startDate);
// 			const end = addMinutes(start, 30);
// 			return { startDate: start, endDate: end };
// 		}

// 		return {
// 			startDate: new Date(event.startDate),
// 			endDate: new Date(event.endDate),
// 		};
// 	}, [startDate, startTime, event, isEditing]);

// 	const form = useForm({
// 		resolver: zodResolver(eventSchema),
// 		defaultValues: {
// 			title: event?.title ?? "",
// 			description: event?.description ?? "",
// 			startDate: initialDates.startDate,
// 			endDate: initialDates.endDate,
// 			color: event?.color ?? "blue",
// 		},
// 	});

// 	useEffect(() => {
// 		form.reset({
// 			title: event?.title ?? "",
// 			description: event?.description ?? "",
// 			startDate: initialDates.startDate,
// 			endDate: initialDates.endDate,
// 			color: event?.color ?? "blue",
// 		});
// 	}, [event, initialDates, form]);

// 	const onSubmit = (values) => {
// 		try {
// 			const formattedEvent = {
// 				...values,
// 				startDate: format(values.startDate, "yyyy-MM-dd'T'HH:mm:ss"),
// 				endDate: format(values.endDate, "yyyy-MM-dd'T'HH:mm:ss"),
// 				id: isEditing ? event.id : Math.floor(Math.random() * 1000000),
// 				user: isEditing
// 					? event.user
// 					: {
// 							id: Math.floor(Math.random() * 1000000).toString(),
// 							name: "Jeraidi Yassir",
// 							picturePath: null,
// 						},
// 				color: values.color,
// 			};

// 			if (isEditing) {
// 				updateEvent(formattedEvent);
// 				toast.success("Event updated successfully");
// 			} else {
// 				addEvent(formattedEvent);
// 				toast.success("Event created successfully");
// 			}

// 			onClose();
// 			form.reset();
// 		} catch (error) {
// 			console.error(`Error ${isEditing ? "editing" : "adding"} event:`, error);
// 			toast.error(`Failed to ${isEditing ? "edit" : "add"} event`);
// 		}
// 	};

// 	return (
//         <Modal open={isOpen} onOpenChange={onToggle} modal={false}>
//             <ModalTrigger asChild>{children}</ModalTrigger>
//             <ModalContent>
// 				<ModalHeader>
// 					<ModalTitle>{isEditing ? "Edit Event" : "Add New Event"}</ModalTitle>
// 					<ModalDescription>
// 						{isEditing
// 							? "Modify your existing event."
// 							: "Create a new event for your calendar."}
// 					</ModalDescription>
// 				</ModalHeader>

// 				<Form {...form}>
// 					<form
//                         id="event-form"
//                         onSubmit={form.handleSubmit(onSubmit)}
//                         className="grid gap-4 py-4">
// 						<FormField
//                             control={form.control}
//                             name="title"
//                             render={({ field, fieldState }) => (
// 								<FormItem>
// 									<FormLabel htmlFor="title" className="required">
// 										Title
// 									</FormLabel>
// 									<FormControl>
// 										<Input
//                                             id="title"
//                                             placeholder="Enter a title"
//                                             {...field}
//                                             className={fieldState.invalid ? "border-red-500" : ""} />
// 									</FormControl>
// 									<FormMessage />
// 								</FormItem>
// 							)} />
// 						<FormField
//                             control={form.control}
//                             name="startDate"
//                             render={({ field }) => (
// 								<DateTimePicker form={form} field={field} />
// 							)} />
// 						<FormField
//                             control={form.control}
//                             name="endDate"
//                             render={({ field }) => (
// 								<DateTimePicker form={form} field={field} />
// 							)} />
// 						<FormField
//                             control={form.control}
//                             name="color"
//                             render={({ field, fieldState }) => (
// 								<FormItem>
// 									<FormLabel className="required">Variant</FormLabel>
// 									<FormControl>
// 										<Select value={field.value} onValueChange={field.onChange}>
// 											<SelectTrigger
//                                                 className={`w-full ${
// 													fieldState.invalid ? "border-red-500" : ""
// 												}`}>
// 												<SelectValue placeholder="Select a variant" />
// 											</SelectTrigger>
// 											<SelectContent>
// 												{COLORS.map((color) => (
// 													<SelectItem value={color} key={color}>
// 														<div className="flex items-center gap-2">
// 															<div className={`size-3.5 rounded-full bg-${color}-600 dark:bg-${color}-700`} />
// 															{color}
// 														</div>
// 													</SelectItem>
// 												))}
// 											</SelectContent>
// 										</Select>
// 									</FormControl>
// 									<FormMessage />
// 								</FormItem>
// 							)} />
// 						<FormField
//                             control={form.control}
//                             name="description"
//                             render={({ field, fieldState }) => (
// 								<FormItem>
// 									<FormLabel className="required">Description</FormLabel>
// 									<FormControl>
// 										<Textarea
//                                             {...field}
//                                             placeholder="Enter a description"
//                                             className={fieldState.invalid ? "border-red-500" : ""} />
// 									</FormControl>
// 									<FormMessage />
// 								</FormItem>
// 							)} />
// 					</form>
// 				</Form>
// 				<ModalFooter className="flex justify-end gap-2">
// 					<ModalClose asChild>
// 						<Button type="button" variant="outline">
// 							Cancel
// 						</Button>
// 					</ModalClose>
// 					<Button form="event-form" type="submit">
// 						{isEditing ? "Save Changes" : "Create Event"}
// 					</Button>
// 				</ModalFooter>
// 			</ModalContent>
//         </Modal>
//     );
// }
