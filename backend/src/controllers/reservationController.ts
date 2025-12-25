import { Request, Response } from 'express';
import Reservation from '../models/Reservation';
import Table from '../models/Table';
import { AuthRequest } from '../middleware/authMiddleware';

export const createReservation = async (req: AuthRequest, res: Response) => {
    try {
        const { branchId, customerId, partySize, startTime, endTime, specialRequests, source } = req.body;

        // Basic validation
        const start = new Date(startTime);
        const end = new Date(endTime);
        if (start >= end) {
            return res.status(400).json({ message: 'End time must be after start time.' });
        }

        // Smart Auto-Slot Assignment
        // 1. Find all tables in branch that fit the party size and are not blocked
        const candidateTables = await Table.find({
            branchId,
            capacity: { $gte: partySize },
            status: { $ne: 'blocked' }
        }).sort({ capacity: 1 }); // Sort by capacity asc to find best fit (smallest possible)

        if (candidateTables.length === 0) {
            return res.status(400).json({ message: 'No tables available for this party size.' });
        }

        // 2. Check for overlaps for each candidate table
        // Find all reservations that overlap with the requested time
        const conflictingReservations = await Reservation.find({
            branchId,
            status: { $in: ['confirmed', 'arrived', 'late', 'pending'] },
            $or: [
                { startTime: { $lt: end }, endTime: { $gt: start } } // Overlap condition
            ]
        });

        const reservedTableIds = new Set<string>();
        conflictingReservations.forEach(res => {
            res.tableIds.forEach(id => reservedTableIds.add(id.toString()));
        });

        // 3. Pick the first candidate table that is not reserved
        let assignedTable = null;
        for (const table of candidateTables) {
            if (!reservedTableIds.has(table._id.toString())) {
                assignedTable = table;
                break;
            }
        }

        if (!assignedTable) {
            return res.status(400).json({ message: 'No tables available for the selected time slot.' });
        }

        const newReservation = new Reservation({
            branchId,
            customerId: customerId || req.user?.id,
            tableIds: [assignedTable._id],
            partySize,
            startTime,
            endTime,
            specialRequests,
            source,
            status: 'confirmed'
        });

        await newReservation.save();
        res.status(201).json(newReservation);
    } catch (error) {
        res.status(500).json({ message: 'Error creating reservation', error });
    }
};

export const getReservations = async (req: Request, res: Response) => {
    try {
        const { branchId, date } = req.query;
        const query: any = { branchId };

        if (date) {
            const startOfDay = new Date(date as string);
            startOfDay.setHours(0, 0, 0, 0);
            const endOfDay = new Date(date as string);
            endOfDay.setHours(23, 59, 59, 999);
            query.startTime = { $gte: startOfDay, $lte: endOfDay };
        }

        const reservations = await Reservation.find(query)
            .populate('customerId', 'name phone')
            .populate('tableIds', 'number');

        res.json(reservations);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching reservations', error });
    }
};

export const updateReservationStatus = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const reservation = await Reservation.findByIdAndUpdate(id, { status }, { new: true });
        if (!reservation) {
            return res.status(404).json({ message: 'Reservation not found' });
        }
        res.json(reservation);
    } catch (error) {
        res.status(500).json({ message: 'Error updating reservation', error });
    }
};
