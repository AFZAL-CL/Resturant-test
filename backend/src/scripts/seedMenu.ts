import mongoose from 'mongoose';
import dotenv from 'dotenv';
import MenuItem from '../models/Menu';
import Branch from '../models/Branch';

dotenv.config();

const menuItems = [
    // ── Appetizers ──────────────────────────────────────────────────────────
    {
        name: 'Vegetable Samosa',
        description: 'Delicately hand-folded pastry shells filled with a fragrant medley of spiced potatoes, garden peas, and fresh herbs, fried to a burnished golden crisp. Served with house tamarind and mint chutney.',
        price: 7.79, category: 'Appetizers', isVegetarian: true, isSpicy: false, prepTime: 15,
    },
    {
        name: 'Meat Samosa',
        description: 'Flaky, hand-crimped pastry enveloping a richly seasoned filling of minced lamb, green peas, and aromatic whole spices, deep-fried to an impeccable golden finish.',
        price: 8.49, category: 'Appetizers', isVegetarian: false, isSpicy: false, prepTime: 15,
    },
    {
        name: 'Paneer Pakora',
        description: 'Thick-cut slabs of house-pressed cottage cheese enrobed in a seasoned chickpea batter and fried to a crisp, airy crust. Finished with chaat masala and paired with trio chutneys.',
        price: 9.49, category: 'Appetizers', isVegetarian: true, isSpicy: false, prepTime: 12,
    },
    {
        name: 'Aloo Tikki Chaat',
        description: 'Seared spiced potato cakes crowned with chilled yogurt, sweet date-tamarind reduction, vibrant mint chutney, pomegranate arils, and a dusting of roasted cumin — a symphony of textures.',
        price: 8.99, category: 'Appetizers', isVegetarian: true, isSpicy: false, prepTime: 12,
    },
    {
        name: 'Chicken Pakora',
        description: 'Tender breast fillets marinated in ginger, garlic, and warm spices, dipped in a light chickpea batter and flash-fried to a golden, juicy finish. Served with pepper-lime dipping sauce.',
        price: 10.99, category: 'Appetizers', isVegetarian: false, isSpicy: true, prepTime: 18,
    },
    {
        name: 'Variety Tray',
        description: 'A curated selection sampler showcasing the finest from our starter repertoire — crisp samosas, golden pakoras, and seasonal chef\'s specialties — ideal for sharing before the main event.',
        price: 16.99, category: 'Appetizers', isVegetarian: false, isSpicy: false, prepTime: 20,
    },

    // ── Chicken ─────────────────────────────────────────────────────────────
    {
        name: 'Methi Chicken',
        description: 'Free-range chicken slow-braised with hand-picked fenugreek leaves, roasted garlic, and a delicate cream masala. The subtle bitterness of methi is balanced beautifully with a velvety finish.',
        price: 18.99, category: 'Chicken', isVegetarian: false, isSpicy: false, prepTime: 30,
    },
    {
        name: 'Butter Chicken',
        description: 'Char-kissed tandoor chicken folded into a luxuriously silky tomato-cashew gravy enriched with cultured butter and Kashmiri chilli — our most beloved house signature.',
        price: 19.99, category: 'Chicken', isVegetarian: false, isSpicy: false, prepTime: 30,
    },
    {
        name: 'Chicken Tikka Masala',
        description: 'Smoky, yogurt-marinated tikka morsels bathed in a full-bodied onion and slow-roasted tomato sauce, finished with cream and an aromatic blend of house-ground spices.',
        price: 19.99, category: 'Chicken', isVegetarian: false, isSpicy: true, prepTime: 30,
    },
    {
        name: 'Chicken Korma',
        description: 'Succulent chicken braised in an opulent cashew and almond cream sauce, perfumed with cardamom, rose water, and saffron — a regal Mughlai preparation of timeless elegance.',
        price: 19.49, category: 'Chicken', isVegetarian: false, isSpicy: false, prepTime: 30,
    },
    {
        name: 'Chicken Vindaloo',
        description: 'A bold Goan-inspired preparation: free-range chicken slow-cooked in a fiery vinegar, red chilli, and roasted spice reduction — assertive, complex, and unforgettable.',
        price: 19.99, category: 'Chicken', isVegetarian: false, isSpicy: true, prepTime: 35,
    },
    {
        name: 'Chicken Biryani',
        description: 'Long-grain basmati rice layered with saffron, caramelised onions, and whole-spice-marinated chicken, slow-cooked sealed (dum) to allow the aromatics to fully infuse every grain.',
        price: 20.99, category: 'Chicken', isVegetarian: false, isSpicy: false, prepTime: 40,
    },

    // ── Lamb ────────────────────────────────────────────────────────────────
    {
        name: 'Lamb Rogan Josh',
        description: 'Bone-in lamb shoulder braised low and slow in a Kashmiri gravy of Ratanjot-tinted oil, whole spices, and fennel — the colour deep crimson, the flavour hauntingly aromatic.',
        price: 21.99, category: 'Lamb', isVegetarian: false, isSpicy: true, prepTime: 45,
    },
    {
        name: 'Lamb Curry',
        description: 'Heritage lamb slow-simmered in an heirloom masala of hand-pounded onion, vine-ripened tomato, and eleven whole spices — a deeply comforting, full-bodied house classic.',
        price: 20.99, category: 'Lamb', isVegetarian: false, isSpicy: false, prepTime: 40,
    },
    {
        name: 'Saag Lamb',
        description: 'Tender lamb pieces melded into a velvety purée of wilted spinach, mustard greens, fresh ginger, and garlic, finished with a tempering of ghee and cumin seeds.',
        price: 21.49, category: 'Lamb', isVegetarian: false, isSpicy: false, prepTime: 40,
    },
    {
        name: 'Lamb Vindaloo',
        description: 'Slow-braised lamb in a piquant sauce of hand-ground Kashmiri chillies, palm vinegar, and Portuguese-inspired whole spices — a dish of fierce character and remarkable depth.',
        price: 21.99, category: 'Lamb', isVegetarian: false, isSpicy: true, prepTime: 45,
    },
    {
        name: 'Lamb Korma',
        description: 'Succulent lamb shoulder braised in a courtly sauce of double cream, ground almonds, and cashew paste, subtly sweetened with raisins and threaded with cardamom.',
        price: 21.49, category: 'Lamb', isVegetarian: false, isSpicy: false, prepTime: 40,
    },

    // ── Tandoori ────────────────────────────────────────────────────────────
    {
        name: 'Chicken Tandoori',
        description: 'Bone-in spring chicken marinated overnight in yogurt, Kashmiri chilli, and a proprietary spice blend, roasted in a 900°C clay tandoor until perfectly charred on the outside and impossibly juicy within.',
        price: 20.99, category: 'Tandoori', isVegetarian: false, isSpicy: true, prepTime: 25,
    },
    {
        name: 'Chicken Tikka',
        description: 'Boneless chicken cubes marinated in strained hung yogurt and aromatic spice, skewered and roasted in the tandoor to achieve the coveted smoky char and tender interior.',
        price: 20.49, category: 'Tandoori', isVegetarian: false, isSpicy: false, prepTime: 22,
    },
    {
        name: 'Seekh Kebab',
        description: 'Hand-minced lamb seasoned with caramelised onion, fresh coriander, ginger, and gentle warming spices, moulded onto flat skewers and flame-roasted in the tandoor for a succulent, smoky finish.',
        price: 19.99, category: 'Tandoori', isVegetarian: false, isSpicy: false, prepTime: 22,
    },
    {
        name: 'Tandoori Shrimp',
        description: 'Jumbo tiger prawns marinated in mustard oil, carom seeds, and ground spices, then tandoor-roasted at high heat until lightly charred with a sweet, briny centre.',
        price: 22.99, category: 'Tandoori', isVegetarian: false, isSpicy: false, prepTime: 20,
    },
    {
        name: 'Tandoori Mixed Grill',
        description: 'An opulent platter curated by the chef: seasonal kebabs, silken tikka, and signature tandoori preparations brought together with pickled onions, grilled lemon, and green chutney.',
        price: 26.99, category: 'Tandoori', isVegetarian: false, isSpicy: false, prepTime: 30,
    },

    // ── Seafood ─────────────────────────────────────────────────────────────
    {
        name: 'Shrimp Curry',
        description: 'Plump tiger prawns gently poached in a house masala of slow-roasted onions, vine tomatoes, and coastal spices — a fragrant, spoon-worthy sauce best savoured with hand-torn naan.',
        price: 21.99, category: 'Seafood', isVegetarian: false, isSpicy: false, prepTime: 25,
    },
    {
        name: 'Goan Fish Curry',
        description: 'Fresh catch of the day simmered in a coastal Goan gravy built from stone-ground coconut, raw tamarind, Byadgi chillies, and curry leaves — vivid, tart, and deeply aromatic.',
        price: 22.49, category: 'Seafood', isVegetarian: false, isSpicy: true, prepTime: 28,
    },
    {
        name: 'Salmon Tikka',
        description: 'Prime salmon fillet marinated in carom-scented hung curd, chilli, and turmeric, then tandoor-roasted until crisp at the edges and silkily flaking at the centre.',
        price: 23.99, category: 'Seafood', isVegetarian: false, isSpicy: false, prepTime: 22,
    },
    {
        name: 'Coconut Shrimp Masala',
        description: 'Jumbo prawns enrobed in a rich, golden coconut milk gravy tempered with fresh curry leaves, black mustard seeds, and roasted garlic — the Malabar coast on a plate.',
        price: 22.99, category: 'Seafood', isVegetarian: false, isSpicy: false, prepTime: 28,
    },
    {
        name: 'Seafood Biryani',
        description: 'Aged basmati rice layered with saffron-scented prawn and fish masala, sealed and slow-cooked dum to allow the ocean-fresh aromatics to perfume every grain.',
        price: 23.99, category: 'Seafood', isVegetarian: false, isSpicy: false, prepTime: 40,
    },

    // ── Vegetables ──────────────────────────────────────────────────────────
    {
        name: 'Palak Paneer',
        description: 'Baby spinach blanched and blended to a vibrant purée, enriched with cream and whole spices, then folded through hand-pressed cottage cheese — a vegetarian cornerstone of enduring refinement.',
        price: 17.49, category: 'Vegetables', isVegetarian: true, isSpicy: false, prepTime: 25,
    },
    {
        name: 'Chana Masala',
        description: 'Heirloom black chickpeas slow-simmered in a deeply layered masala of hand-pounded onion, charred tomato, amchur, and warming whole spices — robust, nourishing, and boldly flavoured.',
        price: 16.99, category: 'Vegetables', isVegetarian: true, isSpicy: false, prepTime: 25,
    },
    {
        name: 'Aloo Gobi',
        description: 'Florets of cauliflower and waxy potatoes dry-tossed in a golden spice bloom of turmeric, cumin, and coriander — crisp-edged, fragrant, and deceptively satisfying.',
        price: 16.99, category: 'Vegetables', isVegetarian: true, isSpicy: false, prepTime: 22,
    },
    {
        name: 'Baingan Bharta',
        description: 'Whole aubergine flame-roasted in the tandoor until thoroughly smoked, then hand-mashed and sautéed with tomato, charred onion, and green chilli — rustic, elemental, extraordinary.',
        price: 17.49, category: 'Vegetables', isVegetarian: true, isSpicy: false, prepTime: 30,
    },
    {
        name: 'Dal Tadka',
        description: 'Slow-cooked split yellow lentils finished with a generous tempering of clarified butter, split garlic, dried red chilli, and cumin seeds — the definitive Indian comfort preparation.',
        price: 15.99, category: 'Vegetables', isVegetarian: true, isSpicy: false, prepTime: 25,
    },
    {
        name: 'Paneer Butter Masala',
        description: 'Soft slabs of house-made cottage cheese submerged in a luscious, butter-enriched tomato and cashew sauce — silky, gently spiced, and utterly indulgent.',
        price: 18.49, category: 'Vegetables', isVegetarian: true, isSpicy: false, prepTime: 25,
    },

    // ── Sides & Breads ───────────────────────────────────────────────────────
    {
        name: 'Plain Naan',
        description: 'Leavened, hand-stretched dough baked against the inner wall of our 900°C tandoor — blistered, pillowy, and irresistibly chewy.',
        price: 3.49, category: 'Sides & Breads', isVegetarian: true, isSpicy: false, prepTime: 8,
    },
    {
        name: 'Garlic Naan',
        description: 'Our signature tandoor naan finished with a fragrant mantle of hand-minced garlic, clarified butter, and fresh coriander — addictive, aromatic, and deeply satisfying.',
        price: 4.49, category: 'Sides & Breads', isVegetarian: true, isSpicy: false, prepTime: 8,
    },
    {
        name: 'Butter Roti',
        description: 'Stone-ground whole-wheat flatbread rolled thin, tandoor-baked, and painted generously with cultured butter — wholesome, light, and the ideal vessel for our curries.',
        price: 3.99, category: 'Sides & Breads', isVegetarian: true, isSpicy: false, prepTime: 8,
    },
    {
        name: 'Jeera Rice',
        description: 'Long-grain aged basmati steamed to fluffy perfection and tempered with clarified butter and whole cumin seeds — a fragrant, understated companion to any main.',
        price: 4.99, category: 'Sides & Breads', isVegetarian: true, isSpicy: false, prepTime: 15,
    },
    {
        name: 'Raita',
        description: 'Chilled, hand-churned yogurt folded through fine-diced cucumber, shallots, and tomato, seasoned with roasted cumin and a whisper of black salt — a cooling counterpoint.',
        price: 3.99, category: 'Sides & Breads', isVegetarian: true, isSpicy: false, prepTime: 5,
    },
    {
        name: 'Mango Chutney',
        description: 'A house-made condiment of slow-reduced Alphonso mango with jaggery, whole spices, and a touch of chilli — sweet, fragrant, and the perfect counterbalance to tandoori preparations.',
        price: 2.99, category: 'Sides & Breads', isVegetarian: true, isSpicy: false, prepTime: 5,
    },

    // ── Desserts ────────────────────────────────────────────────────────────
    {
        name: 'Gulab Jamun',
        description: 'Pillowy spheres of reduced-milk dough, fried to a deep mahogany and steeped in a warm cardamom, saffron, and rose-water syrup until they become impossibly tender and fragrant.',
        price: 5.99, category: 'Desserts', isVegetarian: true, isSpicy: false, prepTime: 15,
    },
    {
        name: 'Kheer',
        description: 'Heirloom basmati rice slowly reduced in full-fat milk for hours until thick and creamy, perfumed with Indian saffron, crushed cardamom, and garnished with silver-leaf pistachios.',
        price: 5.49, category: 'Desserts', isVegetarian: true, isSpicy: false, prepTime: 10,
    },
    {
        name: 'Rasmalai',
        description: 'Feather-light cottage cheese patties poached in sweetened milk, then immersed in chilled saffron-and-cardamom rabdi and crowned with crushed pistachios — ethereal and exquisite.',
        price: 6.49, category: 'Desserts', isVegetarian: true, isSpicy: false, prepTime: 10,
    },
    {
        name: 'Gajar Halwa',
        description: 'Heirloom red carrots slow-cooked in whole milk and clarified butter until jammy, sweetened with unrefined sugar, and finished with cardamom, chopped cashews, and edible silver leaf.',
        price: 5.99, category: 'Desserts', isVegetarian: true, isSpicy: false, prepTime: 12,
    },

    // ── Drinks ──────────────────────────────────────────────────────────────
    {
        name: 'Mango Lassi',
        description: 'Ripe Alphonso mango pulp blended with chilled hand-churned yogurt and a hint of cardamom — thick, luxurious, and perfectly balanced between fruit and cream.',
        price: 5.49, category: 'Drinks', isVegetarian: true, isSpicy: false, prepTime: 5,
    },
    {
        name: 'Sweet Lassi',
        description: 'Strained full-fat yogurt whisked to a frothy, refreshing drink, lightly sweetened with raw cane sugar and elevated with a drop of rose water — simple, pure, restorative.',
        price: 4.99, category: 'Drinks', isVegetarian: true, isSpicy: false, prepTime: 5,
    },
    {
        name: 'Masala Chai',
        description: 'A warming infusion of hand-ground ginger, cardamom, cloves, and black pepper simmered with full-fat milk and premium Assam tea leaves — the quintessential Indian finish to any meal.',
        price: 3.99, category: 'Drinks', isVegetarian: true, isSpicy: false, prepTime: 8,
    },
    {
        name: 'Salted Lemon Soda',
        description: 'Hand-pressed lime juice married with sparkling water, a measured pinch of black salt, and chaat masala — effervescent, bracing, and utterly refreshing on the palate.',
        price: 4.49, category: 'Drinks', isVegetarian: true, isSpicy: false, prepTime: 5,
    },
    {
        name: 'Rose Falooda',
        description: 'A celebrated layered dessert drink of chilled rose milk, soaked basil seeds, delicate vermicelli, vanilla ice cream, and rose syrup — visually spectacular and richly indulgent.',
        price: 6.49, category: 'Drinks', isVegetarian: true, isSpicy: false, prepTime: 8,
    },

    // ── Lunch Special ────────────────────────────────────────────────────────
    {
        name: 'Express Veg Thali',
        description: 'A generously composed midday spread: two rotating seasonal vegetable preparations, slow-cooked lentils, fragrant jeera rice, a warm tandoor bread, and chilled raita — wholesome and satisfying.',
        price: 14.99, category: 'Lunch Special', isVegetarian: true, isSpicy: false, prepTime: 20,
    },
    {
        name: 'Express Chicken Thali',
        description: 'A curated afternoon set featuring the day\'s chicken preparation, soulful dal, aged basmati rice, a crisp seasonal salad, and pickled onions — balanced, nourishing, and swiftly served.',
        price: 15.99, category: 'Lunch Special', isVegetarian: false, isSpicy: false, prepTime: 20,
    },
    {
        name: 'Lunch Biryani Combo',
        description: 'A generous serving of our dum biryani — chicken or seasonal vegetable — accompanied by chilled house raita, a wedge of roasted lime, and a small dish of salan.',
        price: 16.99, category: 'Lunch Special', isVegetarian: false, isSpicy: false, prepTime: 25,
    },
    {
        name: 'Tandoori Wrap Plate',
        description: 'Succulent chicken tikka, thinly sliced and folded into a warm, hand-rolled bread with mint chutney and pickled onions, served alongside crisp spiced fries and a house dipping sauce.',
        price: 14.49, category: 'Lunch Special', isVegetarian: false, isSpicy: false, prepTime: 20,
    },
    {
        name: 'Curry Bowl',
        description: 'Your choice of the day\'s featured curry — chicken, lamb, or seasonal vegetable — ladled over cumin rice and accompanied by a half naan from the tandoor.',
        price: 13.99, category: 'Lunch Special', isVegetarian: false, isSpicy: false, prepTime: 18,
    },
];

const seedMenu = async () => {
    try {
        const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/restaurant-db';
        await mongoose.connect(mongoUri);
        console.log('✅ Connected to MongoDB');

        // Get the first branch to associate items with
        const branch = await Branch.findOne();
        if (!branch) {
            console.error('❌ No branch found. Run the main seed script first (pnpm ts-node src/scripts/seed.ts).');
            process.exit(1);
        }
        console.log(`📍 Using branch: ${branch.name} (${branch._id})`);

        // Remove only existing menu items for this branch to allow re-runs
        const deleted = await MenuItem.deleteMany({ branchId: branch._id });
        console.log(`🗑  Removed ${deleted.deletedCount} existing menu items`);

        // Insert all items
        const docs = menuItems.map((item) => ({ ...item, branchId: branch._id }));
        const inserted = await MenuItem.insertMany(docs);
        console.log(`🍽  Inserted ${inserted.length} menu items across ${[...new Set(menuItems.map(i => i.category))].length} categories`);

        console.log('\nCategories seeded:');
        const cats = [...new Set(menuItems.map(i => i.category))];
        cats.forEach(c => {
            const count = menuItems.filter(i => i.category === c).length;
            console.log(`  • ${c} — ${count} items`);
        });

        process.exit(0);
    } catch (err) {
        console.error('❌ Seed failed:', err);
        process.exit(1);
    }
};

seedMenu();
