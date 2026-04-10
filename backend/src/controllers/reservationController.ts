import { Request, Response } from 'express';
import Reservation from '../models/Reservation';
import { ReservationService } from '../services/reservationService';
import { AuthRequest } from '../middleware/authMiddleware';
import { asyncHandler } from '../utils/asyncHandler';
import ApiResponse from '../utils/ApiResponse';
import { ApiError } from '../utils/ApiError';

export const createReservation = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { branchId, customerId, partySize, startTime, endTime, specialRequests, source } = req.body;

    const reservation = await ReservationService.createReservation({
        branchId,
        customerId: customerId || req.user?.id,
        partySize,
        startTime,
        endTime,
        specialRequests,
        source
    });

    return ApiResponse.created(res, reservation, 'Reservation created successfully');
});

export const getReservations = asyncHandler(async (req: Request, res: Response) => {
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

    return ApiResponse.success(res, reservations);
});

export const updateReservationStatus = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const { status } = req.body;

    const reservation = await Reservation.findByIdAndUpdate(id, { status }, { new: true });
    if (!reservation) throw ApiError.notFound('Reservation');

    return ApiResponse.success(res, reservation, 'Reservation updated successfully');
});
