import AuditLog from '../models/AuditLog';
import logger from '../utils/logger';

// ============================================================
// Audit Service — Track admin/staff actions
// ============================================================

export class AuditService {

    static async log(params: {
        userId: string;
        action: string;
        resource: string;
        resourceId?: string;
        changes?: { before: any; after: any };
        ipAddress?: string;
        userAgent?: string;
    }): Promise<void> {
        try {
            await AuditLog.create(params);
        } catch (err) {
            // Never let audit logging failures break the main flow
            logger.error('Failed to create audit log', {
                error: (err as Error).message,
                ...params,
            });
        }
    }

    static async getAuditLogs(
        filters: { userId?: string; resource?: string; resourceId?: string },
        page: number = 1,
        limit: number = 50
    ): Promise<{ logs: any[]; total: number }> {
        const query: any = {};
        if (filters.userId) query.userId = filters.userId;
        if (filters.resource) query.resource = filters.resource;
        if (filters.resourceId) query.resourceId = filters.resourceId;

        const total = await AuditLog.countDocuments(query);
        const logs = await AuditLog.find(query)
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit)
            .populate('userId', 'name email role');

        return { logs, total };
    }
}

export default AuditService;
