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
    categoryId?: mongoose.Types.ObjectId;
    image?: string;
    isAvailable: boolean;
    isVegetarian: boolean;
    isSpicy: boolean;
    prepTime: number;
    stock?: number;
    allergens: string[];
    modifierGroups: IModifierGroup[];
    scheduling?: {
        availableFrom?: string; // HH:mm
        availableTo?: string;
    };
    orderCount: number;
}

const MenuItemSchema: Schema = new Schema({
    branchId: { type: Schema.Types.ObjectId, ref: 'Branch', required: false },
    name: { type: String, required: true },
    description: { type: String },
    price: { type: Number, required: true },
    category: { type: String, required: true },
    categoryId: { type: Schema.Types.ObjectId, ref: 'Category' },
    image: { type: String },
    isAvailable: { type: Boolean, default: true },
    isVegetarian: { type: Boolean, default: false },
    isSpicy: { type: Boolean, default: false },
    prepTime: { type: Number, default: 15 },
    stock: { type: Number },
    allergens: [{ type: String, enum: ['nuts', 'dairy', 'gluten', 'shellfish', 'soy', 'egg', 'fish', 'sesame'] }],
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
    }],
    scheduling: {
        availableFrom: String,
        availableTo: String,
    },
    orderCount: { type: Number, default: 0 },
}, { timestamps: true });

MenuItemSchema.index({ branchId: 1, categoryId: 1, isAvailable: 1 });
MenuItemSchema.index({ category: 1 });
MenuItemSchema.index({ orderCount: -1 }); // For popular items

export default mongoose.model<IMenuItem>('MenuItem', MenuItemSchema);
