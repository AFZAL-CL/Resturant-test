import mongoose, { Schema, Document } from 'mongoose';

export interface ICategory extends Document {
    name: string;
    description: string;
    image: string;
    displayOrder: number;
    parentCategoryId?: mongoose.Types.ObjectId;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const CategorySchema = new Schema<ICategory>({
    name: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, default: '', maxlength: 500 },
    image: { type: String, default: '' },
    displayOrder: { type: Number, default: 0 },
    parentCategoryId: { type: Schema.Types.ObjectId, ref: 'Category' },
    isActive: { type: Boolean, default: true },
}, { timestamps: true });

CategorySchema.index({ displayOrder: 1 });
CategorySchema.index({ parentCategoryId: 1 });

export default mongoose.model<ICategory>('Category', CategorySchema);
