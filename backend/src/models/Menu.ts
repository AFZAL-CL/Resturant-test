import mongoose, { Schema, Document } from 'mongoose';

export interface IModifierOption {
    name: string;
    price: number;
    isDefault?: boolean;
}

export interface IModifierGroup {
    name: string;
    required: boolean;
    minSelect: number;
    maxSelect: number;
    options: IModifierOption[];
}

export interface IMenuItem extends Document {
    branchId: mongoose.Types.ObjectId;
    name: string;
    description: string;
    price: number;
    category: string;
    image?: string;
    isAvailable: boolean;
    isVegetarian: boolean;
    isSpicy: boolean;
    prepTime: number;
    stock?: number; // Optional for inventory tracking
    modifierGroups: IModifierGroup[];
}

const MenuItemSchema: Schema = new Schema({
    branchId: { type: Schema.Types.ObjectId, ref: 'Branch', required: false },
    name: { type: String, required: true },
    description: { type: String },
    price: { type: Number, required: true },
    category: { type: String, required: true },
    image: { type: String },
    isAvailable: { type: Boolean, default: true },
    isVegetarian: { type: Boolean, default: false },
    isSpicy: { type: Boolean, default: false },
    prepTime: { type: Number, default: 15 }, // Default 15 mins
    stock: { type: Number },
    modifierGroups: [{
        name: { type: String, required: true },
        required: { type: Boolean, default: false },
        minSelect: { type: Number, default: 0 },
        maxSelect: { type: Number, default: 1 },
        options: [{
            name: { type: String, required: true },
            price: { type: Number, default: 0 },
            isDefault: { type: Boolean, default: false }
        }]
    }]
}, { timestamps: true });

export default mongoose.model<IMenuItem>('MenuItem', MenuItemSchema);
