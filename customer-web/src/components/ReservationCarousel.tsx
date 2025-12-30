import { useRef, Suspense } from 'react';
import { Canvas, useFrame, extend } from '@react-three/fiber';
import { ScrollControls, useScroll, Html, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { easing } from 'maath';

// --- DATA CONFIGURATION ---
const DATA = [
    {
        title: "MAIN HALL",
        subtitle: "FINE DINING + LIVE PIANO",
        address: "Floor 1, The Grand Plaza",
        hours: "DAILY, 6 PM - 11 PM",
        img: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=2070&auto=format&fit=crop",
    },
    {
        title: "THE ROOFTOP",
        subtitle: "SKYLINE VIEW + COCKTAILS",
        address: "Roof Deck, The Grand Plaza",
        hours: "TUE-SUN, 5 PM - 2 AM",
        img: "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
    },
    {
        title: "PRIVATE LOUNGE",
        subtitle: "EXCLUSIVE + INTIMATE",
        address: "Floor 2, VIP Wing",
        hours: "BY RESERVATION ONLY",
        img: "https://images.unsplash.com/photo-1559339352-11d035aa65de?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
    },
    {
        title: "GARDEN PATIO",
        subtitle: "AL FRESCO + BRUNCH",
        address: "Ground Floor, Garden Side",
        hours: "WEEKENDS, 10 AM - 3 PM",
        img: "https://images.unsplash.com/photo-1572116469696-31de0f17cc34?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
    },
    {
        title: "THE CELLAR",
        subtitle: "WINE TASTING + EVENTS",
        address: "Basement Level",
        hours: "FRI-SAT, 7 PM - 12 AM",
        img: "https://images.unsplash.com/photo-1516483638261-f4dbaf036963?q=80&w=2572&auto=format&fit=crop",
    }
];

// --- SHADER MATERIAL SETUP ---
class ImageFadeMaterial extends THREE.ShaderMaterial {
    constructor() {
        super({
            uniforms: {
                uTexture: { value: null },
                uGrayscale: { value: 1 }
            },
            vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
            fragmentShader: `
        uniform sampler2D uTexture;
        uniform float uGrayscale;
        varying vec2 vUv;
        
        void main() {
          vec4 color = texture2D(uTexture, vUv);
          float gray = dot(color.rgb, vec3(0.299, 0.587, 0.114));
          vec3 finalColor = mix(color.rgb, vec3(gray), uGrayscale);
          gl_FragColor = vec4(finalColor, color.a);
        }
      `
        });
    }

    get uTexture() { return this.uniforms.uTexture.value; }
    set uTexture(v) { this.uniforms.uTexture.value = v; }
    get uGrayscale() { return this.uniforms.uGrayscale.value; }
    set uGrayscale(v) { this.uniforms.uGrayscale.value = v; }
}

extend({ ImageFadeMaterial });

// Add type definition for the custom shader material
declare global {
    namespace JSX {
        interface IntrinsicElements {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            imageFadeMaterial: any;
        }
    }
}

// --- COMPONENTS ---

function Navigation() {
    const scroll = useScroll();

    const scrollToIndex = (direction: 'next' | 'prev') => {
        // Current scroll progress (0 to 1)
        const currentOffset = scroll.offset;
        // Convert to index (0 to DATA.length - 1)
        const currentIndex = currentOffset * (DATA.length - 1);

        // Determine target index
        let targetIndex;
        if (direction === 'next') {
            targetIndex = Math.min(Math.round(currentIndex) + 1, DATA.length - 1);
        } else {
            targetIndex = Math.max(Math.round(currentIndex) - 1, 0);
        }

        // Convert back to offset (0 to 1)
        const targetOffset = targetIndex / (DATA.length - 1);

        // Calculate the pixel position to scroll to
        const scrollHeight = scroll.el.scrollHeight;
        const clientHeight = scroll.el.clientHeight;
        const targetTop = targetOffset * (scrollHeight - clientHeight);

        scroll.el.scrollTo({ top: targetTop, behavior: 'smooth' });
    };

    return (
        <Html fullscreen style={{ pointerEvents: 'none' }} zIndexRange={[100, 0]}>
            <div className="absolute bottom-10 left-10 flex gap-5 z-50 pointer-events-auto">
                <button
                    className="w-16 h-16 rounded-full border-2 border-[#D94F2B] text-[#D94F2B] flex items-center justify-center text-2xl hover:bg-[#D94F2B] hover:text-white transition-all duration-300 hover:scale-110"
                    onClick={() => scrollToIndex('prev')}
                >
                    ←
                </button>
                <button
                    className="w-16 h-16 rounded-full border-2 border-[#D94F2B] text-[#D94F2B] flex items-center justify-center text-2xl hover:bg-[#D94F2B] hover:text-white transition-all duration-300 hover:scale-110"
                    onClick={() => scrollToIndex('next')}
                >
                    →
                </button>
            </div>
        </Html>
    );
}

interface CardProps {
    data: typeof DATA[0];
    index: number;
    margin?: number;
}

function Card({ data, index, margin = 1.2 }: CardProps) {
    const meshRef = useRef<THREE.Mesh>(null);
    const materialRef = useRef<ImageFadeMaterial>(null);
    const htmlRef = useRef<HTMLDivElement>(null);
    const scroll = useScroll();
    const texture = useTexture(data.img);

    useFrame((_state, delta) => {
        if (!meshRef.current || !materialRef.current) return;

        // 1. Scroll Logic
        // scroll.offset is 0..1
        const scrollOffset = scroll.offset * (DATA.length - 1);
        const x = (index * margin) - (scrollOffset * margin);
        easing.damp3(meshRef.current.position, [x, 0, 0], 0.2, delta);

        // 2. Active Logic
        const distance = Math.abs(scrollOffset - index);
        const isActive = distance < 0.5;

        // 3. Scale Animation
        const targetScale = isActive ? 1.2 : 0.85;
        easing.damp(meshRef.current.scale, 'x', targetScale, 0.2, delta);
        easing.damp(meshRef.current.scale, 'y', targetScale, 0.2, delta);

        // 4. Grayscale Animation
        const targetGray = isActive ? 0 : 1;
        easing.damp(materialRef.current, 'uGrayscale', targetGray, 0.2, delta);

        // 5. HTML Overlay Animation
        if (htmlRef.current) {
            // Slide up slightly when active
            htmlRef.current.style.opacity = isActive ? '1' : '0';
            htmlRef.current.style.transform = `translate(-50%, ${isActive ? '0px' : '40px'})`;
            htmlRef.current.style.pointerEvents = isActive ? 'auto' : 'none';
        }
    });

    return (
        <group>
            <mesh ref={meshRef}>
                <planeGeometry args={[3, 4]} />
                {/* @ts-ignore */}
                <imageFadeMaterial
                    ref={materialRef}
                    uTexture={texture}
                    uGrayscale={1}
                    transparent
                />

                {/* HTML Overlay */}
                <Html position={[0, -1.5, 0.5]} center zIndexRange={[50, 0]}>
                    <div
                        ref={htmlRef}
                        className="w-[340px] bg-[#D94F2B] text-[#3e2b26] font-sans shadow-2xl flex flex-col transition-all duration-300"
                    >
                        <div className="p-8 pb-2">
                            <span className="bg-white text-[#3e2b26] px-2 py-1 text-[10px] font-bold uppercase tracking-widest inline-block mb-2">
                                RESTAURANT
                            </span>
                            <h3 className="text-4xl font-[Italiana] uppercase leading-[0.9] text-[#3e2b26] font-medium">
                                {data.title}
                            </h3>
                        </div>

                        <div className="p-8 pt-2">
                            <p className="text-base font-bold uppercase opacity-80 mb-5 tracking-wide">
                                {data.subtitle}
                            </p>
                            <div className="flex flex-col gap-4 mb-5">
                                <div>
                                    <span className="block text-[10px] font-bold opacity-60 tracking-widest mb-1">ADDRESS</span>
                                    <p className="text-sm leading-tight">{data.address}</p>
                                </div>
                                <div>
                                    <span className="block text-[10px] font-bold opacity-60 tracking-widest mb-1">HOURS</span>
                                    <p className="text-sm leading-tight">{data.hours}</p>
                                </div>
                            </div>

                            <div className="h-px bg-[#3e2b26]/20 mb-5" />

                            <div className="flex gap-4">
                                <button className="flex-1 bg-transparent text-[#3e2b26] border border-[#3e2b26]/30 flex justify-between items-center px-4 py-3 cursor-pointer font-medium uppercase text-sm hover:bg-[#3e2b26] hover:text-[#D94F2B] transition-colors">
                                    <span>Reserve Table</span>
                                    <span>→</span>
                                </button>
                                <button className="w-12 border border-[#3e2b26]/30 bg-transparent text-[#3e2b26] text-2xl flex items-center justify-center cursor-pointer hover:bg-[#3e2b26] hover:text-[#D94F2B] transition-colors">
                                    +
                                </button>
                            </div>
                        </div>
                    </div>
                </Html>
            </mesh>
        </group>
    );
}

function Carousel() {
    return (
        <group position={[0, 0.5, 0]}>
            {DATA.map((item, i) => (
                <Card key={i} index={i} data={item} margin={3.5} />
            ))}
        </group>
    );
}

function Loader() {
    return <Html center><div className="text-[#D94F2B] font-bold animate-pulse">LOADING...</div></Html>;
}

export default function ReservationCarousel() {
    return (
        <div className="relative w-full h-screen bg-[#F5F1E8] overflow-hidden">
            {/* UI Layer */}
            <div className="absolute top-0 left-0 w-full h-full pointer-events-none z-10 p-10 flex flex-col justify-between">
                <h1 className="text-[15vw] leading-[0.85] text-[#D94F2B] m-0 uppercase font-bold absolute -top-4 -left-4 whitespace-nowrap mix-blend-multiply opacity-90 font-[Italiana] select-none">
                    NOS<br />ZONES
                </h1>
                <button className="absolute top-10 right-10 bg-[#4A2C2A] text-white px-5 py-2 text-lg uppercase font-bold pointer-events-auto cursor-pointer border-none hover:bg-[#D94F2B] transition-colors z-20">
                    MENU
                </button>
            </div>

            <Canvas
                camera={{ position: [0, 0, 10], fov: 35 }}
                className="absolute top-0 left-0 z-0"
            >
                <color attach="background" args={['#F5F1E8']} />

                <Suspense fallback={<Loader />}>
                    <ScrollControls horizontal pages={DATA.length} damping={0.3}>
                        <Carousel />
                        <Navigation />
                    </ScrollControls>
                </Suspense>
            </Canvas>
        </div>
    );
}
