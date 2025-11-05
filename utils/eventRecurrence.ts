
import { TeamEvent } from '../components/app/ProjectFormModal';
import {
    addDays,
    addMonths,
    addWeeks,
    addYears,
    isWithinInterval,
    isBefore,
    isAfter,
    isSameDay,
} from 'date-fns';

/**
 * Calculates all occurrences of an event within a given date range.
 * Handles events that do not repeat, or repeat weekly/monthly.
 * @param event The event object from the database.
 * @param rangeStart The start of the date range to check for occurrences.
 * @param rangeEnd The end of the date range to check for occurrences.
 * @returns An array of Date objects, each representing an occurrence of the event.
 */
export const getRecurrenceEvents = (event: TeamEvent, rangeStart: Date, rangeEnd: Date): Date[] => {
    const occurrences: Date[] = [];
    if (!event.date) return occurrences;
    
    // The time part is not important for the date itself, so we parse as ISO to handle YYYY-MM-DD correctly.
    const startDate = new Date(event.date);

    if (event.recurrence === 'none' || !event.recurrence) {
        if (isWithinInterval(startDate, { start: rangeStart, end: rangeEnd })) {
            occurrences.push(startDate);
        }
        return occurrences;
    }
    
    let currentDate = startDate;
    
    // To avoid infinite loops, set a limit (e.g., 5 years of recurrences)
    const recurrenceLimit = addYears(startDate, 5);

    while (currentDate <= rangeEnd && currentDate <= recurrenceLimit) {
        if (currentDate >= rangeStart) {
            occurrences.push(currentDate);
        }

        if (event.recurrence === 'weekly') {
            currentDate = addWeeks(currentDate, 1);
        } else if (event.recurrence === 'monthly') {
            currentDate = addMonths(currentDate, 1);
        } else {
            // Should not happen if recurrence is 'none' or valid values
            break; 
        }
    }
    
    return occurrences;
};


/**
 * Finds the next occurrence of an event on or after a given date.
 * @param event The event object.
 * @param fromDate The date to start searching from.
 * @returns A Date object for the next occurrence, or null if none is found.
 */
export const findNextOccurrence = (event: TeamEvent, fromDate: Date): Date | null => {
    if (!event.date) return null;

    const startDate = new Date(event.date);

    if (event.recurrence === 'none' || !event.recurrence) {
        // For non-recurring events, return the date if it's on or after fromDate
        return !isBefore(startDate, fromDate) ? startDate : null;
    }

    let currentDate = startDate;
    const limit = addYears(fromDate, 5); // Search up to 5 years in the future

    // Fast-forward to at least the fromDate
    while (isBefore(currentDate, fromDate)) {
        if (event.recurrence === 'weekly') {
            currentDate = addWeeks(currentDate, 1);
        } else if (event.recurrence === 'monthly') {
            currentDate = addMonths(currentDate, 1);
        } else {
            break;
        }

        if (isAfter(currentDate, limit)) {
            return null; // Exceeded search limit
        }
    }

    return currentDate;
};