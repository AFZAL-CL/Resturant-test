import Reservation, { IReservation } from '../models/Reservation';
import Table from '../models/Table';
import { ApiError } from '../utils/ApiError';

export class ReservationService {

    // Auto-assign table based on party size and time slot
    static async createReservation(data: {
        branchId: string;
        customerId?: string;
        partySize: number;
        startTime: Date;
        endTime: Date;
        specialRequests?: string;
        source?: string;
    }): Promise<IReservation> {
        const { branchId, partySize, startTime, endTime } = data;

        const start = new Date(startTime);
        const end = new Date(endTime);
        if (start >= end) {
            throw ApiError.badRequest('End time must be after start time.');
        }

        // 1. Find candidate tables (fit party size, not blocked)
        const candidateTables = await Table.find({
            branchId,
            capacity: { $gte: partySize },
            status: { $ne: 'blocked' }
        }).sort({ capacity: 1 });

        if (candidateTables.length === 0) {
            throw ApiError.badRequest('No tables available for this party size.');
        }

        // 2. Check conflicts
        const conflictingReservations = await Reservation.find({
            branchId,
            status: { $in: ['confirmed', 'arrived', 'late', 'pending'] },
            $or: [
                { startTime: { $lt: end }, endTime: { $gt: start } }
            ]
        });

        const reservedTableIds = new Set<string>();
        conflictingReservations.forEach(res => {
            res.tableIds.forEach(id => reservedTableIds.add(id.toString()));
        });

        // 3. Pick first available
        let assignedTable = null;
        for (const table of candidateTables) {
            if (!reservedTableIds.has(table._id.toString())) {
                assignedTable = table;
                break;
            }
        }

        if (!assignedTable) {
            throw ApiError.conflict('No tables available for the selected time slot.');
        }

        const newReservation = new Reservation({
            ...data,
            tableIds: [assignedTable._id],
            status: 'confirmed'
        });

        await newReservation.save();
        return newReservation;
    }
}
