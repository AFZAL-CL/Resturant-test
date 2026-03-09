import { useEffect, useState, useRef, useLayoutEffect } from 'react';
import api from '../api/axios';
import { ShoppingCart, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import premiumRestaurantImg from '../assets/premium_restaurant_dining_area.png';

import ReservationCarousel from '../components/ReservationCarousel';
import BestSellerMenu from '../components/BestSellerMenu';
import BeerHero from '../components/BeerHero';

gsap.registerPlugin(ScrollTrigger);

interface MenuItem {
    _id: string;
    name: string;
    description: string;
    price: number;
    category: string;
    image?: string;
    isAvailable: boolean;
    isVegetarian: boolean;
    prepTime: number;
}

const Home = () => {
    const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
    const [isLoaded, setIsLoaded] = useState(false); // For the initial loader
    const navigate = useNavigate();
    const { isAuthenticated, user, logout } = useAuth();
    const { addToCart, itemCount } = useCart();

    // Refs
    const containerRef = useRef<HTMLDivElement>(null);
    const imageContainerRef = useRef<HTMLDivElement>(null);
    const whiteTextRef = useRef<HTMLDivElement>(null);
    const whiteTextContentRef = useRef<HTMLDivElement>(null);
    const blackTextRef = useRef<HTMLDivElement>(null);

    // Fetch Menu
    useEffect(() => {
        const fetchMenu = async () => {
            try {
                const response = await api.get('/menu');
                setMenuItems(response.data);
            } catch (error) {
                console.error('Error fetching menu:', error);
            } finally {
                // Simulate a small delay for the "loader" effect or wait for image
                setTimeout(() => setIsLoaded(true), 1000);
            }
        };
        fetchMenu();
    }, []);

    // GSAP Animation
    useLayoutEffect(() => {
        if (!isLoaded) return;

        const ctx = gsap.context(() => {
            const tl = gsap.timeline({
                scrollTrigger: {
                    trigger: containerRef.current,
                    start: "top top",
                    end: "+=150%", // Scroll distance
                    scrub: true,
                    pin: true,
                    // markers: true // Debug
                }
            });

            // Initial State Setup handled in CSS/Styles, but we can reinforce here
            // ImageContainer starts at y: 60vh
            // WhiteText starts at y: -60vh (relative to ImageContainer) so it aligns with BlackText

            // Animate Image Container UP (to cover screen)
            tl.to(imageContainerRef.current, {
                y: 0,
                ease: "none"
            }, 0);

            // Animate White Text DOWN (relative to Image Container) to stay fixed on screen
            tl.to(whiteTextRef.current, {
                y: 0,
                ease: "none"
            }, 0);

            // Parallax Effect for BOTH texts
            // We want them to move UP slightly as we scroll.
            tl.to([blackTextRef.current, whiteTextContentRef.current], {
                y: -150, // Move up by 150px
                ease: "none"
            }, 0);

        }, containerRef);

        return () => ctx.revert();
    }, [isLoaded]);

    return (
        <div className="bg-[#111] min-h-screen text-[#F6F5F2] font-serif">

            {/* Loading Overlay */}
            {!isLoaded && (
                <div className="fixed inset-0 z-[100] bg-[#F6F5F2] flex items-center justify-center">
                    <span className="font-serif italic text-xl animate-pulse text-gray-400 tracking-widest">
                        Plately...
                    </span>
                </div>
            )}

            {/* Navbar (Fixed) */}
            <nav className="fixed top-0 left-0 w-full z-50 px-8 py-6 flex justify-between items-center mix-blend-difference text-white">
                <div className="text-sm font-bold tracking-widest uppercase flex gap-6">
                    {!isAuthenticated ? (
                        <>
                            <button onClick={() => navigate('/login')} className="hover:opacity-70 transition-opacity">Login</button>
                            <button onClick={() => navigate('/register')} className="hover:opacity-70 transition-opacity">Sign up</button>
                        </>
                    ) : (
                        <div className="flex items-center space-x-4">
                            <span>Hi, {user?.name}</span>
                            <button onClick={logout} className="hover:opacity-70">Logout</button>
                        </div>
                    )}
                </div>
                <div className="flex items-center gap-6">
                    <button onClick={() => navigate('/cart')} className="flex items-center gap-2 hover:opacity-70 transition-opacity">
                        <ShoppingCart size={16} />
                        <span>({itemCount})</span>
                    </button>
                </div>
            </nav>

            {/* Hero Section */}
            <div ref={containerRef} className="relative h-screen w-full overflow-hidden">

                {/* Layer 1: Base (White BG, Black Text) */}
                <div className="absolute inset-0 bg-[#F6F5F2] flex items-center justify-center">
                    <div ref={blackTextRef} className="text-center z-10">
                        <h1 className="text-[12vw] md:text-[15vw] leading-none font-[Italiana] text-[#1a1a1a]">
                            PLATELY
                        </h1>
                        <p className="text-[#1a1a1a] text-xs md:text-sm tracking-[0.4em] uppercase mt-4 font-sans">
                            Fine Dining Experience
                        </p>
                    </div>
                </div>

                {/* Layer 2: Overlay (Image BG, White Text) */}
                <div
                    ref={imageContainerRef}
                    className="absolute left-0 w-full h-full overflow-hidden z-20 shadow-2xl"
                    style={{ transform: 'translateY(60vh)' }} // Initial position
                >
                    {/* The Image */}
                    <img
                        src={premiumRestaurantImg}
                        alt="Premium Dining"
                        className="absolute inset-0 w-full h-full object-cover brightness-75"
                    />

                    {/* The White Text Wrapper */}
                    <div
                        ref={whiteTextRef}
                        className="absolute left-0 w-full h-full flex items-center justify-center"
                        style={{ transform: 'translateY(-60vh)' }} // Counter-offset initially
                    >
                        <div ref={whiteTextContentRef} className="text-center">
                            <h1 className="text-[12vw] md:text-[15vw] leading-none font-[Italiana] text-[#F6F5F2]">
                                PLATELY
                            </h1>
                            <p className="text-[#F6F5F2] text-xs md:text-sm tracking-[0.4em] uppercase mt-4 font-sans">
                                Fine Dining Experience
                            </p>
                        </div>
                    </div>
                </div>

                {/* Scroll Indicator */}
                <div className={`absolute bottom-8 left-0 w-full text-center z-30 transition-opacity duration-500 ${isLoaded ? 'opacity-100' : 'opacity-0'}`}>
                    <div className="inline-block text-[10px] tracking-[0.3em] uppercase text-white mix-blend-difference animate-bounce">
                        Scroll to Rise
                    </div>
                </div>
            </div>

            {/* Beer Hero Section */}
            <BeerHero />



            {/* Content Section (The Collection) */}
            <div className="relative z-20 bg-[#111] text-white pt-32 pb-20 px-6 md:px-20">
                <div className="max-w-4xl mx-auto text-center space-y-12 opacity-90">
                    <div className="space-y-2">
                        <span className="text-xs tracking-[0.4em] text-gray-500 uppercase">Est. 2025</span>
                        <h2 className="text-5xl md:text-7xl italic font-[Italiana]">The Collection</h2>
                    </div>

                    <p className="text-gray-400 text-lg md:text-xl leading-relaxed font-sans font-light">
                        Experience the culmination of culinary excellence.
                        Our menu is a tribute to timeless traditions,
                        reimagined for the modern palate.
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12 w-full mt-16 text-left">
                        <div className="space-y-4 border-l border-gray-800 pl-8">
                            <h3 className="text-3xl italic font-[Italiana]">Primi Piatti</h3>
                            <p className="text-sm text-gray-500 font-sans leading-relaxed">
                                Hand-rolled pasta, truffle essence, and aged parmesan sourced directly from Italy's finest regions.
                            </p>
                        </div>
                        <div className="space-y-4 border-l border-gray-800 pl-8">
                            <h3 className="text-3xl italic font-[Italiana]">Vini</h3>
                            <p className="text-sm text-gray-500 font-sans leading-relaxed">
                                A curated selection from the rolling hills of Tuscany, paired perfectly with every course.
                            </p>
                        </div>
                    </div>

                    <button onClick={() => document.getElementById('full-menu')?.scrollIntoView({ behavior: 'smooth' })} className="mt-16 px-12 py-5 border border-white/20 hover:bg-white hover:text-black transition-all duration-500 text-xs tracking-[0.2em] uppercase">
                        View Full Menu
                    </button>
                </div>
            </div>

            {/* Reservation Carousel Section */}
            <ReservationCarousel />

            {/* Best Seller Menu Section */}
            <BestSellerMenu />

            {/* Full Menu Grid (Adapted from old Home.tsx) */}
            <section id="full-menu" className="py-24 px-6 md:px-20 bg-[#0a0a0a] border-t border-white/5">
                <div className="max-w-7xl mx-auto">
                    <div className="flex justify-between items-end mb-16">
                        <h2 className="font-[Italiana] text-5xl md:text-6xl text-white">Full Menu</h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {menuItems.map((item) => (
                            <div
                                key={item._id}
                                className="group relative bg-[#1a1a1a] rounded-sm overflow-hidden hover:bg-[#222] transition-colors duration-500"
                            >
                                {/* Image */}
                                <div className="h-80 overflow-hidden relative">
                                    <img
                                        src={item.image}
                                        alt={item.name}
                                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-80 group-hover:opacity-100"
                                    />
                                    <div className="absolute top-4 right-4 bg-black/50 backdrop-blur-md px-3 py-1 text-xs font-bold uppercase tracking-wider text-white border border-white/10">
                                        ₹{item.price}
                                    </div>
                                </div>

                                {/* Content */}
                                <div className="p-8 space-y-4">
                                    <div className="text-[10px] font-bold uppercase tracking-widest text-[#D94F2B]">
                                        {item.category || (item.isVegetarian ? 'Vegetarian' : 'Meat')}
                                    </div>
                                    <h3 className="font-[Italiana] text-3xl text-white group-hover:text-[#D94F2B] transition-colors">
                                        {item.name}
                                    </h3>
                                    <p className="text-gray-500 text-sm leading-relaxed line-clamp-2">
                                        {item.description}
                                    </p>

                                    <div className="pt-6 flex items-center justify-between border-t border-white/5">
                                        <div className="flex items-center gap-4 text-gray-500 text-xs font-bold uppercase tracking-wider">
                                            <div className="flex items-center gap-1">
                                                <Clock size={12} />
                                                <span>{item.prepTime || 30}m</span>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => addToCart({
                                                _id: item._id,
                                                name: item.name,
                                                price: item.price,
                                                quantity: 1,
                                                image: item.image,
                                                prepTime: item.prepTime
                                            })}
                                            className="text-white text-xs font-bold uppercase tracking-widest hover:text-[#D94F2B] transition-colors"
                                        >
                                            Add to Order +
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-20 text-center bg-[#050505] text-white/40 border-t border-white/5">
                <h2 className="font-[Italiana] text-[15vw] leading-none opacity-10 select-none">
                    PLATELY
                </h2>
                <p className="text-[10px] font-bold uppercase tracking-[4px] mt-8">© 2025 Plately Inc.</p>
            </footer>
        </div>
    );
};

export default Home;
