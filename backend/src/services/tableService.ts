import Table, { ITable } from '../models/Table';
import Reservation from '../models/Reservation';
import Order from '../models/Order';
import { ApiError } from '../utils/ApiError';

export class TableService {

    // Get floor map with dynamic status (occupied, reserved, etc.)
    static async getFloorMap(branchId: string): Promise<any[]> {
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
            status: { $nin: ['completed', 'cancelled', 'delivered'] },
            tableId: { $exists: true, $ne: null }
        });

        activeOrders.forEach(order => {
            if (order.tableId) {
                tableStatusMap.set(order.tableId.toString(), 'occupied');
            }
        });

        // Check for upcoming reservations (next 15 mins)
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
            let status = table.status; // Default static status

            // If table is available in DB, check dynamic status
            if (status === 'available') {
                const dynamicStatus = tableStatusMap.get(table._id.toString());
                if (dynamicStatus) {
                    status = dynamicStatus as any;
                } else if (table.lockedBy && table.lockExpiresAt && table.lockExpiresAt > new Date()) {
                    status = 'occupied'; // Locked tables appear occupied
                }
            }

            return {
                ...table.toObject(),
                status
            };
        });

        return floorMap;
    }

    static async lockTable(tableId: string, lockedBy: string, durationInMinutes: number = 10): Promise<{ message: string, expiresAt: Date }> {
        const table = await Table.findById(tableId);
        if (!table) throw ApiError.notFound('Table');

        // Check if already locked by someone else
        if (table.lockedBy && table.lockedBy !== lockedBy && table.lockExpiresAt && table.lockExpiresAt > new Date()) {
            throw ApiError.conflict('Table is currently locked by another user.');
        }

        // Check availability
        if (table.status === 'occupied' || table.status === 'reserved') {
            throw ApiError.conflict('Table is not available.');
        }

        const expiresAt = new Date();
        expiresAt.setMinutes(expiresAt.getMinutes() + durationInMinutes);

        table.lockedBy = lockedBy;
        table.lockExpiresAt = expiresAt;
        await table.save();

        return { message: 'Table locked successfully', expiresAt };
    }

    static async unlockTable(tableId: string, lockedBy: string): Promise<void> {
        const table = await Table.findById(tableId);
        if (!table) throw ApiError.notFound('Table');

        if (table.lockedBy && table.lockedBy !== lockedBy) {
            // If lock implies strict ownership, check expiry
            if (table.lockExpiresAt && table.lockExpiresAt >= new Date()) {
                throw ApiError.forbidden('Cannot unlock table locked by another user.');
            }
        }

        table.lockedBy = undefined;
        table.lockExpiresAt = undefined;
        await table.save();
    }
}
