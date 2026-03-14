import { useRef, useEffect, useState } from 'react';
import gsap from 'gsap';

// --- TYPES ---
interface BranchData {
    _id: string;
    name: string;
    subtitle?: string;
    address: string;
    openingHours?: string;
    image?: string;
}

// --- CONSTANTS ---
const CARD_WIDTH = 1100;
const CARD_GAP = 200;
const ITEM_FULL_WIDTH = CARD_WIDTH + CARD_GAP;
const AUTO_SCROLL_DELAY = 5000;

export default function ReservationCarousel() {
    const [data, setData] = useState<BranchData[]>([]);
    const containerRef = useRef<HTMLDivElement>(null);
    const itemsRef = useRef<(HTMLDivElement | null)[]>([]);

    const state = useRef({
        target: 0,
        current: 0,
        isDragging: false,
        startX: 0,
        scrollStart: 0,
        lastInteractionTime: Date.now()
    });

    // --- FETCH DATA ---
    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await fetch('http://localhost:5000/api/branches');
                const json = await res.json();
                if (Array.isArray(json)) {
                    setData(json);
                }
            } catch (err) {
                console.error("Failed to fetch branches", err);
            }
        };
        fetchData();
    }, []);

    // --- ANIMATION LOOP ---
    useEffect(() => {
        if (data.length === 0) return;

        const TOTAL_WIDTH = ITEM_FULL_WIDTH * data.length;
        const center = window.innerWidth / 2;

        const tick = () => {
            const now = Date.now();

            // AUTO ADVANCE
            if (!state.current.isDragging && (now - state.current.lastInteractionTime > AUTO_SCROLL_DELAY)) {
                // If snapping logic is robust, auto scroll can just increment index
                const currentIdx = Math.round(state.current.target / ITEM_FULL_WIDTH);
                state.current.target = (currentIdx + 1) * ITEM_FULL_WIDTH;
                state.current.lastInteractionTime = now;
            }

            // LERP
            state.current.current += (state.current.target - state.current.current) * 0.04;
            const currentScroll = state.current.current;

            itemsRef.current.forEach((item, index) => {
                if (!item) return;

                let relativePos = (index * ITEM_FULL_WIDTH) - currentScroll;
                
                // Circular Logic
                const period = TOTAL_WIDTH;
                let wrappedPos = ((relativePos % period) + period) % period;
                if (wrappedPos > period / 2) {
                    wrappedPos -= period;
                }

                const x = wrappedPos + center - (CARD_WIDTH / 2);
                const distFromCenter = Math.abs(x + (CARD_WIDTH / 2) - center);

                // Scale & Z-Index
                const scaleFactor = Math.max(0, 1 - distFromCenter / (window.innerWidth * 0.8));
                const scale = 0.9 + (scaleFactor * 0.15); // Slight boost
                const zIndex = Math.round(scale * 100);

                // Grayscale
                const grayscale = Math.min(1, distFromCenter / 500);

                // --- GSAP ANIMATIONS FOR INTERNALS ---
                const shadowLayer = item.querySelector('.card-shadow-layer') as HTMLElement;
                const contentLayer = item.querySelector('.card-mask-layer') as HTMLElement;
                const img = item.querySelector('img');
                const infoContainer = item.querySelector('.card-info-container') as HTMLElement;
                const children = item.querySelectorAll('.anim-child');

                const isActive = distFromCenter < 200;

                // We use gsap.to for smooth transitions instead of raw style setting if possible, 
                // but inside a ticker, direct set is better for perf, or efficient checks.
                // To avoid spamming gsap.to, we check a data-attribute or just strictly set styles 
                // which is what the loop does best.

                if (isActive) {
                    // Reveal
                    if (shadowLayer) {
                        shadowLayer.style.opacity = '1';
                        shadowLayer.style.transform = 'translate3d(0, 0, 0)';
                    }
                    if (contentLayer) {
                        contentLayer.style.opacity = '1';
                        contentLayer.style.clipPath = 'inset(0 0 0 0)';
                        contentLayer.style.transform = 'translate3d(0, 0, 0)';
                    }
                    if (infoContainer) infoContainer.style.pointerEvents = 'all';
                    
                    children.forEach((child, i) => {
                        (child as HTMLElement).style.opacity = '1';
                        (child as HTMLElement).style.transform = 'translate3d(0, 0, 0)';
                        (child as HTMLElement).style.transitionDelay = `${0.2 + (i * 0.05)}s`;
                    });

                } else {
                    // Hide
                    if (shadowLayer) {
                        shadowLayer.style.opacity = '0';
                        shadowLayer.style.transform = 'translate3d(-20px, 0, 0)';
                    }
                    if (contentLayer) {
                        contentLayer.style.opacity = '0';
                        contentLayer.style.clipPath = 'inset(0 100% 0 0)';
                        contentLayer.style.transform = 'translate3d(-20px, 0, 0)';
                    }
                    if (infoContainer) infoContainer.style.pointerEvents = 'none';

                     children.forEach((child, i) => {
                        (child as HTMLElement).style.opacity = '0';
                        (child as HTMLElement).style.transform = 'translate3d(0, 20px, 0)';
                        (child as HTMLElement).style.transitionDelay = '0s';
                    });
                }

                // Main card transform
                gsap.set(item, {
                    x: x,
                    scale: scale,
                    zIndex: zIndex
                });

                if (img) {
                    img.style.filter = `grayscale(${grayscale})`;
                }
            });
        };

        gsap.ticker.add(tick);
        return () => {
            gsap.ticker.remove(tick);
        };
    }, [data]);

    // --- EVENTS ---
    useEffect(() => {
        const snapTimeout = { current: null as any };
        const resetTimer = () => { state.current.lastInteractionTime = Date.now(); };

        const snapToNearest = () => {
            const snap = Math.round(state.current.target / ITEM_FULL_WIDTH) * ITEM_FULL_WIDTH;
            state.current.target = snap;
        };

        const handleWheel = (e: WheelEvent) => {
            resetTimer();
            state.current.target += e.deltaY;
            
            if (snapTimeout.current) clearTimeout(snapTimeout.current);
            snapTimeout.current = setTimeout(() => {
                snapToNearest();
            }, 200); // Snap after 200ms of no scroll
        };

        const handleTouchStart = (e: TouchEvent | MouseEvent) => {
            resetTimer();
            state.current.isDragging = true;
            if (snapTimeout.current) clearTimeout(snapTimeout.current);
            // @ts-ignore
            const clientX = e.touches ? e.touches[0].clientX : e.clientX;
            state.current.startX = clientX;
            state.current.scrollStart = state.current.target;
        };

        const handleTouchMove = (e: TouchEvent | MouseEvent) => {
            resetTimer();
            if (!state.current.isDragging) return;
            // @ts-ignore
            const clientX = e.touches ? e.touches[0].clientX : e.clientX;
            const diff = (state.current.startX - clientX) * 1.2; // Sensitivity
            state.current.target = state.current.scrollStart + diff;
        };

        const handleTouchEnd = () => {
            resetTimer();
            state.current.isDragging = false;
            snapToNearest();
        };

        window.addEventListener('wheel', handleWheel);
        window.addEventListener('mousedown', handleTouchStart);
        window.addEventListener('mousemove', handleTouchMove);
        window.addEventListener('mouseup', handleTouchEnd);
        window.addEventListener('touchstart', handleTouchStart);
        window.addEventListener('touchmove', handleTouchMove);
        window.addEventListener('touchend', handleTouchEnd);

        return () => {
            window.removeEventListener('wheel', handleWheel);
            window.removeEventListener('mousedown', handleTouchStart);
            window.removeEventListener('mousemove', handleTouchMove);
            window.removeEventListener('mouseup', handleTouchEnd);
            window.removeEventListener('touchstart', handleTouchStart);
            window.removeEventListener('touchmove', handleTouchMove);
            window.removeEventListener('touchend', handleTouchEnd);
        };
    }, []);

    const scrollToIndex = (dir: 'next' | 'prev') => {
        state.current.lastInteractionTime = Date.now();
        const currentIdx = Math.round(state.current.target / ITEM_FULL_WIDTH);
        const nextIdx = dir === 'next' ? currentIdx + 1 : currentIdx - 1;
        state.current.target = nextIdx * ITEM_FULL_WIDTH;
    };

    if (data.length === 0) return <div className="w-full h-screen bg-[#F5F1E8] flex items-center justify-center text-[#D94F2B]">LOADING...</div>;

    return (
        <div className="app-container">
            <div className="ui-layer">
                <h1 className="main-title">RESERVATION<br />AREAS</h1>
            </div>

            <div className="nav-container">
                <button className="nav-btn" onClick={() => scrollToIndex('prev')}>←</button>
                <button className="nav-btn" onClick={() => scrollToIndex('next')}>→</button>
            </div>

            <div className="carousel-track" ref={containerRef}>
                {data.map((item, i) => (
                    <div
                        key={item._id || i}
                        className="card-wrapper"
                        ref={el => itemsRef.current[i] = el}
                    >
                        <div className="card-visual">
                            {/* Use local asset or fallback */}
                            <img
                                src={item.image ? `http://localhost:5000${item.image}` : "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"}
                                alt={item.name}
                            />
                        </div>

                        <div className="card-info-container">
                            <div className="card-shadow-layer"></div>
                            <div className="card-mask-layer">
                                <div className="card-content-wrap">

                                    <div className="card-top anim-child">
                                        <span className="badge">RESTAURANT</span>
                                        <h3>{item.name}</h3>
                                        <p className="subtitle">{item.subtitle || 'FINE DINING'}</p>
                                    </div>

                                    <div className="anim-child" style={{ width: '100%', padding: '0 25px' }}>
                                        <svg width="100%" height="2" style={{ display: 'block' }}>
                                            <line x1="0" y1="1" x2="100%" y2="1" stroke="#3e2b26" strokeWidth="1" strokeOpacity="0.2" />
                                        </svg>
                                    </div>

                                    <div className="card-bottom">
                                        <div className="card-details-row anim-child">
                                            <div className="detail-item">
                                                <span className="label">ADDRESS</span>
                                                <p>{item.address}</p>
                                            </div>
                                            <div className="detail-item">
                                                <span className="label">HOURS</span>
                                                <p>{item.openingHours || item.hours || '9 AM - 10 PM'}</p>
                                            </div>
                                        </div>

                                        <div className="card-actions anim-child">
                                            <button className="btn-reserve">
                                                <span>RESERVE</span>
                                                <span className="arrow">→</span>
                                            </button>
                                            <button className="btn-plus">
                                                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                                                    <path d="M6 0V12M0 6H12" stroke="currentColor" strokeWidth="2" />
                                                </svg>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Oswald:wght@300;400;500;700&display=swap');
        @import url('https://fonts.googleapis.com/css2?family=Italiana&display=swap');
        
        .app-container {
          width: 100vw;
          height: 130vh;
          position: relative;
          overflow: hidden;
          background-color: #F5F1E8;
          font-family: 'Oswald', sans-serif;
        }

        .ui-layer {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
          z-index: 10;
          padding: 40px;
        }

        .main-title {
          font-size: clamp(4rem, 15vw, 12rem);
          line-height: 0.85;
          color: #FF3300;
          margin: 40px;
          padding-left: 20px;
          text-transform: uppercase;
          font-weight: 700;
          position: absolute;
          top: 5%;
          left: 0;
          white-space: nowrap;
          mix-blend-mode: multiply;
          opacity: 0.9;
          font-family: 'Italiana', serif;
          z-index: 0;
        }

        .nav-container {
            position: absolute;
            bottom: 40px;
            left: 40px;
            display: flex;
            gap: 20px;
            z-index: 100;
        }

        .nav-btn {
            background: transparent;
            border: 2px solid #FF3300;
            color: #FF3300;
            width: 60px;
            height: 60px;
            border-radius: 50%;
            font-size: 2rem;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: all 0.3s ease;
        }

        .nav-btn:hover {
            background: #FF3300;
            color: white;
            transform: scale(1.1);
        }

        .carousel-track {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            cursor: grab;
        }
        .carousel-track:active {
            cursor: grabbing;
        }

        .card-wrapper {
            position: absolute;
            top: 65%;
            left: 0;
            width: 1100px;
            margin-top: -325px; 
            height: 650px;
            will-change: transform;
        }

        .card-visual {
            width: 100%;
            height: 100%;
            overflow: hidden;
            background: #000;
            border-radius: 40px;
            box-shadow: 0 10px 40px rgba(0,0,0,0.1);
        }

        .card-visual img {
            width: 100%;
            height: 100%;
            object-fit: cover;
            display: block;
            pointer-events: none;
        }

        .card-info-container {
            position: absolute;
            bottom: -40px;
            left: 0;
            width: 500px;
            z-index: 20;
            pointer-events: none; /* Controlled by JS */
        }

        .card-shadow-layer {
            position: absolute;
            top: 0; left: 0; right: 0; bottom: 0;
            background: transparent;
            border-radius: 0 30px 30px 30px;
            box-shadow: 0 25px 50px rgba(0,0,0,0.3);
            opacity: 0;
            transform: translate3d(-20px, 0, 0);
            transition: transform 0.6s cubic-bezier(0.19, 1, 0.22, 1), opacity 0.4s ease;
        }

        .card-mask-layer {
            position: relative;
            background-color: #FF3300;
            color: #3e2b26;
            border-radius: 0 30px 30px 30px;
            overflow: hidden;
            opacity: 0;
            transform: translate3d(-20px, 0, 0);
            transition: clip-path 0.6s cubic-bezier(0.19, 1, 0.22, 1), transform 0.6s cubic-bezier(0.19, 1, 0.22, 1), opacity 0.4s ease;
        }

        .card-content-wrap {
            display: flex;
            flex-direction: column;
            padding-bottom: 20px;
        }

        .anim-child {
            transition: opacity 0.5s ease, transform 0.5s cubic-bezier(0.19, 1, 0.22, 1);
            opacity: 0;
            transform: translate3d(0, 20px, 0);
        }

        .card-top {
            padding: 25px 25px 15px 25px;
        }
        
        .card-bottom {
            display: flex;
            flex-direction: column;
            gap: 12px;
            padding: 15px 25px 0 25px;
        }

        .card-top h3 {
          font-size: 2.2rem;
          margin: 5px 0;
          line-height: 0.95;
          text-transform: uppercase;
          color: #3e2b26;
          font-family: 'Italiana', serif;
        }

        .badge {
          background: white;
          color: #3e2b26;
          padding: 4px 8px;
          font-size: 0.65rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 1.5px;
          display: inline-block;
          margin-bottom: 5px;
        }

        .subtitle {
          font-size: 0.9rem;
          font-weight: 700;
          text-transform: uppercase;
          margin: 0;
          opacity: 0.8;
          letter-spacing: 0.5px;
        }

        .card-details-row {
            display: flex;
            flex-direction: column;
            gap: 10px;
            margin-bottom: 10px;
        }

        .detail-item .label {
            font-size: 0.6rem;
            font-weight: 700;
            opacity: 0.6;
            display: block;
            margin-bottom: 2px;
            letter-spacing: 1px;
        }
        
        .detail-item p {
            margin: 0;
            font-size: 0.9rem;
            line-height: 1.2;
            font-weight: 400;
            font-family: 'Oswald', sans-serif;
        }

        .card-actions {
          display: flex;
          gap: 10px;
          padding-top: 10px;
        }

        .btn-reserve {
          background: transparent;
          color: #3e2b26;
          border: 1px solid rgba(62, 43, 38, 0.3);
          flex-grow: 1;
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 10px 15px;
          cursor: pointer;
          font-family: 'Oswald', sans-serif;
          font-weight: 500;
          text-transform: uppercase;
          font-size: 0.85rem;
          transition: all 0.2s;
        }

        .btn-reserve:hover {
            background: #3e2b26;
            color: #FF3300;
        }

        .btn-plus {
            width: 42px;
            height: 42px;
            min-width: 42px;
            border-radius: 50%;
            border: 1px solid rgba(62, 43, 38, 0.3);
            background: transparent;
            color: #3e2b26;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            transition: all 0.2s;
        }

        .btn-plus:hover {
            background: #3e2b26;
            color: #FF3300;
            transform: rotate(90deg);
        }
      `}</style>
        </div>
    );
}

