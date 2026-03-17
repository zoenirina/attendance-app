import {
	CALENDAR_ITEMS_MOCK,
	USERS_MOCK,
} from "@/components/mocks";

// export const getEvents = async () => {
// 	return CALENDAR_ITEMS_MOCK;
// };

export async function getEvents() {
	const res = await fetch(`${process.env.NEXT_PUBLIC_API}/sceances`, {
		cache: "no-store", // important pour données dynamiques
	});

	if (!res.ok) {
		throw new Error("Erreur lors du chargement des événements");
	}

	const data = await res.json();

	// 🔁 Mapping API → Calendar
	return data.data?.map((sceance) => ({
		id: sceance.id,
		startDate: `${sceance.date}T${sceance.debut_sceance}`,
		endDate: `${sceance.date}T${sceance.fin_sceance}`,
		title: `${sceance.matiere} (${sceance.salle})`,
		color: sceance.status === "active" ? "#22c55e" : "#ef4444",
		description: `Prof: ${sceance.professeur}`,
		user: {
			id: sceance.classe.id,
			name: sceance.classe.libelle,
			picturePath: null,
		},
	})) || [];
}

export const getUsers = async () => {
	return USERS_MOCK;
};
