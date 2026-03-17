"use client"

import React from "react";
import { CalendarBody } from "@/components/calendar-body";
import { CalendarProvider } from "@/components/calendar-context";
import { DndProvider } from "@/components/dnd-context";
import { CalendarHeader } from "@/components/calendar-header";
// import { getEvents, getUsers } from "@/components/requests";

export function Calendar({events, users = [], classes = []}) {
	return (
        <CalendarProvider events={events} users={users} classes={classes} view="month">
            <DndProvider showConfirmation={false}>
				<div className="w-full border rounded-xl">
					<CalendarHeader classes={classes}/>
					<CalendarBody />
				</div>
			</DndProvider>
        </CalendarProvider>
    );
}
