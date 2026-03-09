
import React, { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import beerImg from '../assets/beer.png.webp';

const BeerHero: React.FC = () => {
    const heroRef = useRef<HTMLElement>(null);
    const leftContentRef = useRef<HTMLDivElement>(null);
    const textRef = useRef<HTMLHeadingElement>(null);
    const descRef = useRef<HTMLParagraphElement>(null);
    const btnRef = useRef<HTMLButtonElement>(null);
    const rightContentRef = useRef<HTMLDivElement>(null);
    const stripesRef = useRef<HTMLDivElement>(null);
    const beerWrapRef = useRef<HTMLDivElement>(null);
    const beerImageRef = useRef<HTMLImageElement>(null);
    const beerBgRef = useRef<HTMLDivElement>(null);

    useLayoutEffect(() => {
        const ctx = gsap.context(() => {
            // Hero Left Content Animation
            const tl = gsap.timeline({ defaults: { ease: "power2.out" } });

            tl.from(leftContentRef.current, {
                x: -50,
                opacity: 0,
                duration: 0.8
            })
                .from(textRef.current, {
                    y: 20,
                    opacity: 0,
                    duration: 0.8,
                }, "-=0.4")
                .from(descRef.current, {
                    opacity: 0,
                    y: 20,
                    duration: 0.8
                }, "-=0.6")
                .from(btnRef.current, {
                    scale: 0.8,
                    opacity: 0,
                    duration: 0.5
                }, "-=0.6");

            // Hero Right Content Animation
            const tlRight = gsap.timeline({ delay: 0.2 });

            // Stripes
            tlRight.fromTo(stripesRef.current,
                { height: 0 },
                { height: "100%", duration: 1, ease: "power2.inOut" }
            );

            // Beer Background Shape
            tlRight.fromTo(beerBgRef.current,
                { scaleY: 0 },
                { scaleY: 1, duration: 0.8, transformOrigin: "bottom center", ease: "power2.out" },
                "-=0.5"
            );

            // Beer Image Spring
            tlRight.fromTo(beerImageRef.current,
                { y: 100, opacity: 0 },
                {
                    y: 0,
                    opacity: 1,
                    duration: 1.2,
                    ease: "elastic.out(1, 0.5)"
                },
                "-=0.6"
            );

        }, heroRef);

        return () => ctx.revert();
    }, []);

    // Button Hover Animation
    const handleMouseEnter = () => {
        gsap.to(btnRef.current, { scale: 1.05, x: 10, duration: 0.3 });
    };

    const handleMouseLeave = () => {
        gsap.to(btnRef.current, { scale: 1, x: 0, duration: 0.3 });
    };

    const handleMouseDown = () => {
        gsap.to(btnRef.current, { scale: 0.95, duration: 0.1 });
    };

    const handleMouseUp = () => {
        gsap.to(btnRef.current, { scale: 1.05, duration: 0.1 });
    };

    return (
        <>
            <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Oswald:wght@700&display=swap');

        .beer-hero-section {
          /* RESET & BASE SCOPED */
          font-family: 'Arial', sans-serif;
          background: #10262f;
          overflow-x: hidden;
          width: 100%;
        }

        .beer-hero-wrapper {
          min-height: 100vh;
          display: flex;
          background: #10262f;
          color: #ff5a2a;
          padding: 80px;
          position: relative;
          overflow: hidden;
        }

        .hero-left {
          flex: 1;
          z-index: 10;
          display: flex;
          flex-direction: column;
          justify-content: center;
        }

        .hero-left h1 {
          font-family: 'Oswald', sans-serif;
          font-size: clamp(40px, 6vw, 88px);
          line-height: 0.95;
          margin-bottom: 40px;
          text-transform: uppercase;
          font-weight: 700;
        }

        .hero-left p {
          max-width: 520px;
          font-size: 16px;
          line-height: 1.7;
          color: #ff8c66;
          margin-bottom: 40px;
        }

        .outline-btn {
          background: transparent;
          border: 1px solid #ff5a2a;
          color: #ff5a2a;
          padding: 18px 30px;
          font-size: 14px;
          letter-spacing: 1px;
          display: inline-flex;
          align-items: center;
          gap: 20px;
          cursor: pointer;
          transition: background 0.3s ease, color 0.3s ease;
          width: fit-content;
        }

        .outline-btn:hover {
          background: #ff5a2a;
          color: #10262f;
        }

        .hero-right {
          flex: 1;
          position: relative;
          display: flex;
          justify-content: flex-end;
          align-items: flex-end;
          min-height: 600px;
        }

        .menu-text {
          position: absolute;
          top: 0;
          right: 0;
          font-size: 48px;
          font-weight: 800;
          color: #ff3d1f;
          writing-mode: horizontal-tb;
          opacity: 0.8;
          z-index: 20;
        }

        .stripes {
          position: absolute;
          top: 0; 
          right: 10%; 
          width: 200px;
          height: 100%;
          background: repeating-linear-gradient(
            -45deg,
            #ff5a2a,
            #ff5a2a 2px,
            transparent 2px,
            transparent 12px
          );
          opacity: 0.15;
          z-index: 1;
          transform-origin: top;
        }

        .beer-wrap {
          position: relative;
          height: 85vh;
          width: 100%;
          display: flex;
          align-items: flex-end;
          justify-content: center;
        }

        .beer-wrap img {
          height: 100%;
          max-height: 800px;
          width: auto;
          object-fit: contain;
          z-index: 2;
          position: relative;
          filter: drop-shadow(0px 10px 30px rgba(0,0,0,0.5));
        }

        .beer-bg {
          position: absolute;
          bottom: 0;
          left: 50%;
          transform: translateX(-50%);
          width: 300px;
          height: 65%;
          background: #e03a23;
          border-radius: 200px 200px 0 0;
          z-index: 1;
        }

        @media (max-width: 1024px) {
          .beer-hero-wrapper {
            flex-direction: column;
            padding: 40px;
          }
          .hero-right {
            min-height: 500px;
            justify-content: center;
          }
          .hero-left h1 {
             font-size: 48px;
          }
        }
      `}</style>

            <section className="beer-hero-section" ref={heroRef as any}>
                <div className="beer-hero-wrapper">
                    <div className="hero-left" ref={leftContentRef}>
                        <h1 ref={textRef}>
                            CHAQUE COIN DE<br />
                            STRASBOURG A SON<br />
                            HISTOIRE, PARTAGEZ-<br />
                            LA CHEZ NOUS
                        </h1>

                        <p ref={descRef}>
                            Chez Faktory, nous croyons que passer les portes d’un établissement est
                            plus qu’une simple affaire de places disponibles – c’est avant tout
                            une volonté de partgaer un moment ensemble. Notre histoire mêle
                            innovation, savoir-faire, tintement des verres, rires, rencontres et
                            liens tissés au fil des ans. Entre vous, entre nous, avec vous. En
                            perpétuel mouvement, on se challenge, on se réinvente, on écoute vos
                            envies pour mettre sur pieds des lieux où vous accueillir, où vous
                            vous sentirez bien. Chez Faktory, on sait que chaque moment ne sera pas
                            inoubliable, mais on croit que le bonheur est fait de moments de
                            partage.
                        </p>

                        <button
                            ref={btnRef}
                            className="outline-btn"
                            onMouseEnter={handleMouseEnter}
                            onMouseLeave={handleMouseLeave}
                            onMouseDown={handleMouseDown}
                            onMouseUp={handleMouseUp}
                        >
                            NOTRE HISTOIRE
                            <span>→</span>
                        </button>
                    </div>

                    <div className="hero-right" ref={rightContentRef}>
                        <div className="menu-text">MENU</div>

                        <div className="stripes" ref={stripesRef} />

                        <div className="beer-wrap" ref={beerWrapRef}>
                            <img
                                src={beerImg}
                                alt="beer"
                                ref={beerImageRef}
                            />
                            <div className="beer-bg" ref={beerBgRef} />
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
};

export default BeerHero;
