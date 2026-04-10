// ============================================================
// Centralized Enum Definitions
// All status values, types, and role constants in one place.
// ============================================================

export enum UserRole {
    ADMIN = 'admin',
    MANAGER = 'manager',
    STAFF = 'staff',
    DRIVER = 'driver',
    CUSTOMER = 'customer',
}

export enum OrderStatus {
    PENDING = 'pending',
    CONFIRMED = 'confirmed',
    PREPARING = 'preparing',
    READY = 'ready',
    PICKED_UP = 'picked_up',
    SERVED = 'served',
    OUT_FOR_DELIVERY = 'out_for_delivery',
    DELIVERED = 'delivered',
    COMPLETED = 'completed',
    CANCELLED = 'cancelled',
    BILL_REQUESTED = 'bill_requested',
}

export enum OrderType {
    DINE_IN = 'dine-in',
    TAKEAWAY = 'takeaway',
    DELIVERY = 'delivery',
}

export enum PaymentStatus {
    PENDING = 'pending',
    PAID = 'paid',
    FAILED = 'failed',
    REFUNDED = 'refunded',
    PARTIALLY_REFUNDED = 'partially_refunded',
}

export enum PaymentMethod {
    CASH = 'cash',
    CARD = 'card',
    UPI = 'upi',
    WALLET = 'wallet',
    RAZORPAY = 'razorpay',
}

export enum RazorpayPaymentStatus {
    CREATED = 'created',
    AUTHORIZED = 'authorized',
    CAPTURED = 'captured',
    REFUNDED = 'refunded',
    FAILED = 'failed',
}

export enum TableStatus {
    AVAILABLE = 'available',
    RESERVED = 'reserved',
    OCCUPIED = 'occupied',
    DIRTY = 'dirty',
    BLOCKED = 'blocked',
}

export enum TableShape {
    ROUND = 'round',
    SQUARE = 'square',
    RECTANGLE = 'rectangle',
}

export enum ReservationStatus {
    PENDING = 'pending',
    CONFIRMED = 'confirmed',
    CANCELLED = 'cancelled',
    COMPLETED = 'completed',
    NO_SHOW = 'no-show',
    LATE = 'late',
}

export enum ReservationSource {
    WEB = 'web',
    APP = 'app',
    PHONE = 'phone',
    WALK_IN = 'walk-in',
}

export enum InvoiceStatus {
    PAID = 'paid',
    UNPAID = 'unpaid',
    REFUNDED = 'refunded',
}

export enum ReviewStatus {
    PENDING = 'pending',
    APPROVED = 'approved',
    REJECTED = 'rejected',
}

export enum NotificationType {
    WEB_PUSH = 'web-push',
    FCM = 'fcm',
}

export enum ServiceRequestType {
    CLEAN_TABLE = 'clean_table',
    HELP = 'help',
    BILL = 'bill',
}

export enum CouponDiscountType {
    FLAT = 'flat',
    PERCENTAGE = 'percentage',
}

export enum Allergen {
    NUTS = 'nuts',
    DAIRY = 'dairy',
    GLUTEN = 'gluten',
    SHELLFISH = 'shellfish',
    SOY = 'soy',
    EGG = 'egg',
    FISH = 'fish',
    SESAME = 'sesame',
}

// Allowed status transitions for orders (state machine)
export const ALLOWED_ORDER_TRANSITIONS: Record<string, string[]> = {
    [OrderStatus.PENDING]: [OrderStatus.CONFIRMED, OrderStatus.CANCELLED],
    [OrderStatus.CONFIRMED]: [OrderStatus.PREPARING, OrderStatus.CANCELLED],
    [OrderStatus.PREPARING]: [OrderStatus.READY, OrderStatus.CANCELLED],
    [OrderStatus.READY]: [
        OrderStatus.SERVED,
        OrderStatus.PICKED_UP,
        OrderStatus.OUT_FOR_DELIVERY,
        OrderStatus.COMPLETED,
        OrderStatus.CANCELLED,
    ],
    [OrderStatus.PICKED_UP]: [OrderStatus.OUT_FOR_DELIVERY, OrderStatus.CANCELLED],
    [OrderStatus.OUT_FOR_DELIVERY]: [OrderStatus.DELIVERED, OrderStatus.CANCELLED],
    [OrderStatus.DELIVERED]: [OrderStatus.COMPLETED],
    [OrderStatus.SERVED]: [OrderStatus.COMPLETED, OrderStatus.BILL_REQUESTED],
    [OrderStatus.BILL_REQUESTED]: [OrderStatus.COMPLETED],
    [OrderStatus.COMPLETED]: [],
    [OrderStatus.CANCELLED]: [],
};

export const ALL_ROLES = Object.values(UserRole);
export const STAFF_ROLES = [UserRole.ADMIN, UserRole.MANAGER, UserRole.STAFF];
export const MANAGEMENT_ROLES = [UserRole.ADMIN, UserRole.MANAGER];
