import { Request, Response } from 'express';
import Table from '../models/Table';
import Reservation from '../models/Reservation';
import Order from '../models/Order';
import { AuthRequest } from '../middleware/authMiddleware';

export const createTable = async (req: AuthRequest, res: Response) => {
    try {
        const { branchId, number, capacity, shape, coordinates, rotation } = req.body;

        // Check if table number already exists in this branch
        const existingTable = await Table.findOne({ branchId, number });
        if (existingTable) {
            return res.status(400).json({ message: 'Table number already exists in this branch.' });
        }

        const newTable = new Table({
            branchId,
            number,
            capacity,
            shape,
            coordinates,
            rotation
        });

        await newTable.save();
        res.status(201).json(newTable);
    } catch (error) {
        res.status(500).json({ message: 'Error creating table', error });
    }
};

export const getTablesByBranch = async (req: Request, res: Response) => {
    try {
        const { branchId } = req.params;
        const tables = await Table.find({ branchId });
        res.json(tables);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching tables', error });
    }
};

export const getAllTables = async (req: Request, res: Response) => {
    try {
        const tables = await Table.find({});
        res.json(tables);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching tables', error });
    }
};

export const getTableById = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const table = await Table.findById(id);
        if (!table) {
            return res.status(404).json({ message: 'Table not found' });
        }
        res.json(table);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching table', error });
    }
};

export const updateTable = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const updatedTable = await Table.findByIdAndUpdate(id, req.body, { new: true });
        if (!updatedTable) {
            return res.status(404).json({ message: 'Table not found' });
        }
        res.json(updatedTable);
    } catch (error) {
        res.status(500).json({ message: 'Error updating table', error });
    }
};

export const deleteTable = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const deletedTable = await Table.findByIdAndDelete(id);
        if (!deletedTable) {
            return res.status(404).json({ message: 'Table not found' });
        }
        res.json({ message: 'Table deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting table', error });
    }
};

export const getFloorMap = async (req: Request, res: Response) => {
    try {
        const { branchId } = req.params;
        const tables = await Table.find({ branchId });

        // Get current active reservations
        const now = new Date();
        const activeReservations = await Reservation.find({
            branchId,
            status: { $in: ['confirmed', 'arrived', 'late'] },
            startTime: { $lte: now },
            endTime: { $gte: now }
        });

        // Map of tableId -> reservation status
        const tableStatusMap = new Map<string, string>();
        activeReservations.forEach(res => {
            res.tableIds.forEach(tableId => {
                tableStatusMap.set(tableId.toString(), 'occupied');
            });
        });

        // Check for active Dine-In orders
        const activeOrders = await Order.find({
            branchId,
            type: 'dine-in',
            status: { $nin: ['completed', 'cancelled', 'delivered'] }, // Assuming delivered means finished eating? Or just completed.
            tableId: { $exists: true, $ne: null }
        });

        activeOrders.forEach(order => {
            if (order.tableId) {
                tableStatusMap.set(order.tableId.toString(), 'occupied');
            }
        });

        // Also check for upcoming reservations starting soon (e.g. next 15 mins) to mark as 'reserved'
        const soon = new Date(now.getTime() + 15 * 60000);
        const upcomingReservations = await Reservation.find({
            branchId,
            status: 'confirmed',
            startTime: { $gt: now, $lte: soon }
        });

        upcomingReservations.forEach(res => {
            res.tableIds.forEach(tableId => {
                if (!tableStatusMap.has(tableId.toString())) {
                    tableStatusMap.set(tableId.toString(), 'reserved');
                }
            });
        });

        const floorMap = tables.map(table => {
            let status = table.status; // Default to static status (blocked, dirty)

            // If table is available in DB, check dynamic status
            if (status === 'available') {
                const dynamicStatus = tableStatusMap.get(table._id.toString());
                if (dynamicStatus) {
                    status = dynamicStatus as any;
                } else if (table.lockedBy && table.lockExpiresAt && table.lockExpiresAt > new Date()) {
                    // Check for active lock
                    status = 'occupied'; // Or 'locked' if we want to distinguish
                }
            }

            return {
                ...table.toObject(),
                status
            };
        });

        res.json(floorMap);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching floor map', error });
    }
};

export const lockTable = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { lockedBy, durationInMinutes } = req.body; // duration optional, default 10

        const table = await Table.findById(id);
        if (!table) {
            return res.status(404).json({ message: 'Table not found' });
        }

        // Check if already locked by someone else
        if (table.lockedBy && table.lockedBy !== lockedBy && table.lockExpiresAt && table.lockExpiresAt > new Date()) {
            return res.status(409).json({ message: 'Table is currently locked by another user.' });
        }

        // Check if occupied or reserved
        if (table.status === 'occupied' || table.status === 'reserved') {
            return res.status(409).json({ message: 'Table is not available.' });
        }

        const expiresAt = new Date();
        expiresAt.setMinutes(expiresAt.getMinutes() + (durationInMinutes || 10));

        table.lockedBy = lockedBy;
        table.lockExpiresAt = expiresAt;
        await table.save();

        res.json({ message: 'Table locked successfully', expiresAt });
    } catch (error) {
        res.status(500).json({ message: 'Error locking table', error });
    }
};

export const unlockTable = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { lockedBy } = req.body;

        const table = await Table.findById(id);
        if (!table) {
            return res.status(404).json({ message: 'Table not found' });
        }

        // Only allow unlock if locked by same user (or admin override, but keeping simple)
        if (table.lockedBy && table.lockedBy !== lockedBy) {
            // Check if lock expired, if so, we can just clear it
            if (table.lockExpiresAt && table.lockExpiresAt < new Date()) {
                // Expired, so we can proceed to unlock/clear
            } else {
                return res.status(403).json({ message: 'Cannot unlock table locked by another user.' });
            }
        }

        table.lockedBy = undefined;
        table.lockExpiresAt = undefined;
        await table.save();

        res.json({ message: 'Table unlocked successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error unlocking table', error });
    }
};
