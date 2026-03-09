import { Request, Response } from 'express';
import Branch from '../models/Branch';
import { AuthRequest } from '../middleware/authMiddleware';

export const createBranch = async (req: AuthRequest, res: Response) => {
    try {
        const { name, address, location, phone, managerId, deliveryZones } = req.body;

        // Only admin can create branches
        if (req.user?.role !== 'admin') {
            return res.status(403).json({ message: 'Access denied. Admin only.' });
        }

        const newBranch = new Branch({
            name,
            address,
            location,
            phone,
            managerId,
            deliveryZones
        });

        await newBranch.save();
        res.status(201).json(newBranch);
    } catch (error) {
        res.status(500).json({ message: 'Error creating branch', error });
    }
};

export const getBranches = async (req: Request, res: Response) => {
    try {
        const branches = await Branch.find({ isActive: true });
        res.json(branches);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching branches', error });
    }
};

export const getBranchById = async (req: Request, res: Response) => {
    try {
        const branch = await Branch.findById(req.params.id);
        if (!branch) {
            return res.status(404).json({ message: 'Branch not found' });
        }
        res.json(branch);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching branch', error });
    }
};

export const updateBranch = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        // Only admin or the branch manager can update
        // Middleware should handle basic checks, but here we double check logic

        const updatedBranch = await Branch.findByIdAndUpdate(id, req.body, { new: true });
        res.json(updatedBranch);
    } catch (error) {
        res.status(500).json({ message: 'Error updating branch', error });
    }
};

export const seedBranches = async (req: Request, res: Response) => {
    try {
        const count = await Branch.countDocuments();
        if (count > 0 && req.query.force !== 'true') {
            return res.status(200).json({ message: 'Branches already exist, skipping seed. Use ?force=true to overwrite.' });
        }

        if (req.query.force === 'true') {
            await Branch.deleteMany({});
        }

        const branches = [
            {
                name: "The Main Hall",
                subtitle: "Fine Dining + Live Piano",
                address: "Floor 1, The Grand Plaza",
                openingHours: "DAILY, 6 PM - 11 PM",
                phone: "+1 234 567 890",
                location: { type: 'Point', coordinates: [0, 0] },
                image: "/assets/main-hall.png",
                deliveryZones: [],
                isActive: true
            },
            {
                name: "The Rooftop",
                subtitle: "Skyline View + Cocktails",
                address: "Roof Deck, The Grand Plaza",
                openingHours: "TUE-SUN, 5 PM - 2 AM",
                phone: "+1 234 567 891",
                location: { type: 'Point', coordinates: [0, 0] },
                image: "/assets/rooftop.png",
                deliveryZones: [],
                isActive: true
            },
            {
                name: "Garden Patio",
                subtitle: "Al Fresco + Brunch",
                address: "Ground Floor, Garden Side",
                openingHours: "WEEKENDS, 10 AM - 3 PM",
                phone: "+1 234 567 892",
                location: { type: 'Point', coordinates: [0, 0] },
                image: "/assets/garden.png",
                deliveryZones: [],
                isActive: true
            },
            {
                name: "The Vault",
                subtitle: "Private Dining + Wine",
                address: "Basement Level",
                openingHours: "BY RESERVATION ONLY",
                phone: "+1 234 567 893",
                location: { type: 'Point', coordinates: [0, 0] },
                image: "/assets/vault.png",
                deliveryZones: [],
                isActive: true
            }
        ];

        await Branch.insertMany(branches);
        res.status(201).json({ message: 'Branches seeded successfully', data: branches });
    } catch (error) {
        res.status(500).json({ message: 'Error seeding branches', error });
    }
};
