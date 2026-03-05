"use client";

import { useScroll, useTransform, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

const FRAME_COUNT = 240;

// This helper is to pad numbers like 001, 012, etc for the image sequence file names
const pad = (num: number) => num.toString().padStart(3, "0");

export default function ScrollSequence() {
    const containerRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [images, setImages] = useState<HTMLImageElement[]>([]);
    const [imagesLoaded, setImagesLoaded] = useState(0);

    // useScroll gives us a value from 0 to 1 based on how far we've scrolled inside the target container
    const { scrollYProgress } = useScroll({
        target: containerRef,
        // Start tracking when the top of the container hits the top of the viewport
        // End tracking when the bottom of the container hits the bottom of the viewport
        offset: ["start start", "end end"],

    });

    const overlayOpacity = useTransform(scrollYProgress, [0, 0.22], [1, 0.35]);


    
    // Map the 0-1 scroll progress to the frame index 1-240
    const frameIndex = useTransform(scrollYProgress, [0, 1], [1, FRAME_COUNT]);

    // Preload all 240 images for smooth playback
    useEffect(() => {
        let loaded = 0;
        const preloadedImages: HTMLImageElement[] = [];

        for (let i = 1; i <= FRAME_COUNT; i++) {
            const img = new Image();
            // Using ezgif-frame-XXX.jpg based on directory output
            img.src = `/frames/ezgif-frame-${pad(i)}.jpg`;
            img.onload = () => {
                loaded++;
                setImagesLoaded(loaded);
                if (loaded === FRAME_COUNT) {
                    // Initial draw happens here or in the render loop
                    // console.log("All 240 frames loaded");
                }
            };
            preloadedImages.push(img);
        }

        setImages(preloadedImages);
    }, []);

    // Set up the canvas drawing loop tied to the mapped framer motion value
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d", { alpha: false }); // Better performance when background is completely opaque
        if (!ctx) return;

        // Use a resize observer to keep canvas sharp on different screens
        const resizeObserver = new ResizeObserver(() => {
            // Set intrinsic canvas size to viewport size
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;

            // Force a re-draw when resized
            drawFrame(frameIndex.get());
        });

        resizeObserver.observe(canvas);

        const drawFrame = (index: number) => {
            // ensure we get an integer 1-240
            const safeIndex = Math.min(
                FRAME_COUNT - 1,
                Math.max(0, Math.floor(index) - 1)
            );

            const img = images[safeIndex];

            if (img && img.complete) {
                // We want 'object-fit: contain' logic so the whole product is always visible
                const hRatio = canvas.width / img.width;
                const vRatio = canvas.height / img.height;
                const ratio = Math.min(hRatio, vRatio);

                const centerShift_x = (canvas.width - img.width * ratio) / 2;
                const centerShift_y = (canvas.height - img.height * ratio) / 2;

                // The image background is exact charcoal #050505
                ctx.fillStyle = "#050505";
                ctx.fillRect(0, 0, canvas.width, canvas.height); // clear entire canvas before drawing

                ctx.drawImage(
                    img,
                    0,
                    0,
                    img.width,
                    img.height,
                    centerShift_x,
                    centerShift_y,
                    img.width * ratio,
                    img.height * ratio
                );
            }
        };

        // Subscribing to framer-motion value changes to draw immediately

        let smoothFrame = frameIndex.get();

        const unsubscribe = frameIndex.on("change", (latest) => {
            smoothFrame += (latest - smoothFrame) * 0.15;
            requestAnimationFrame(() => drawFrame(smoothFrame));
        });

        // Make sure we draw frame 1 as soon as it's ready if user hasn't scrolled yet
        if (images.length > 0 && images[0].complete) {
            drawFrame(1);
        }

        return () => {
            unsubscribe();
            resizeObserver.disconnect();
        };
    }, [frameIndex, images]);

    return (
        // Height determines how long the user scrolls. 400vh gives plenty of time to read through story beats.
        <div ref={containerRef} className="relative h-[400vh] w-full bg-[#050505]">
            {/* 
        This div is pinned sticky to the screen. 
        It holds the canvas. 
      */}
            <div className="sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center">
                {/* Loading overlay if images aren't ready */}
                {imagesLoaded < FRAME_COUNT && (
                    <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#050505] text-white/50">
                        <div className="text-sm font-medium tracking-widest uppercase">
                            Loading High-Res Assets {Math.round((imagesLoaded / FRAME_COUNT) * 100)}%
                        </div>
                    </div>
                )}
                  <motion.div
                  style={{ opacity: overlayOpacity }}
                  className="hero-overlay absolute inset-0 pointer-events-none"
                  />
  
                <canvas
                    ref={canvasRef}
                    className="h-full w-full object-contain"
                />

                {/* 
          OVERLAYS WILL GO HERE
          We can pass scrollYProgress to children, or read it directly in them, 
          to animate text in/out depending on scroll progression.
        */}
                <div className="pointer-events-none absolute inset-0 z-20 flex h-full w-full flex-col font-sans">

                    {/* HERO SECTION 0-15% */}
                    <SectionOverlay progress={scrollYProgress} start={0.0} end={0.15} className="items-center justify-center pt-24 text-center">
                        <motion.h1
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                            className="mt-6 font-semibold tracking-tight text-white/95"
                            style={{ fontSize: "clamp(3rem, 8vw, 6rem)", lineHeight: 1 }}
                        >
                            Nothing Headphone (1)
                        </motion.h1>
                        <motion.p
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 1, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                            className="mt-4 text-xl font-medium text-white/80 tracking-wide sm:text-2xl"
                        >
                            Silence, perfected.
                        </motion.p>
                        <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 1, delay: 0.4 }}
                            className="mt-4 max-w-xl px-6 text-base text-white/65 font-normal sm:text-lg"
                        >
                            Flagship wireless noise cancelling, re‑engineered for a world that never stops.
                        </motion.p>
                    </SectionOverlay>

                    {/* ENGINEERING REVEAL 15-40% */}
                    <SectionOverlay progress={scrollYProgress} start={0.18} end={0.38} className="items-start justify-center pl-8 md:pl-24 w-full sm:w-1/2 md:w-5/12">
                        <h2 className="text-3xl font-bold tracking-tight text-white/90 sm:text-5xl lg:text-6xl mb-6 leading-tight">
                            Precision-<br className="hidden sm:block" />engineered <br className="hidden sm:block" />for silence.
                        </h2>
                        <div className="space-y-4 max-w-sm">
                            <p className="text-base sm:text-lg text-white/60 leading-relaxed font-normal">
                                Custom drivers, sealed acoustic chambers, and optimized airflow deliver studio-grade clarity.
                            </p>
                            <p className="text-base sm:text-lg text-white/60 leading-relaxed font-normal">
                                Every component is tuned for balance, power, and comfort—hour after hour.
                            </p>
                        </div>
                    </SectionOverlay>

                    {/* NOISE CANCELLING 40-65% */}
                    <SectionOverlay progress={scrollYProgress} start={0.42} end={0.62} className="items-end justify-center pr-8 md:pr-24 text-right ml-auto w-full sm:w-1/2 md:w-5/12">
                        <h2 className="text-3xl font-bold tracking-tight text-white/90 sm:text-5xl lg:text-6xl mb-6 leading-tight">
                            Adaptive noise <br className="hidden sm:block" />cancelling, redefined.
                        </h2>
                        <div className="space-y-4 max-w-sm ml-auto">
                            <p className="text-base sm:text-lg text-white/60 leading-relaxed">
                                Multi-microphone array listens in every direction. Real-time noise analysis adjusts to your environment.
                            </p>
                            <p className="text-base sm:text-lg text-white/60 leading-relaxed">
                                Your music stays pure—planes, trains, and crowds simply fade away.
                            </p>
                        </div>
                    </SectionOverlay>

                    {/* SOUND QUALITY 65-85% */}
                    <SectionOverlay progress={scrollYProgress} start={0.68} end={0.82} className="items-start justify-center pl-8 md:pl-24 w-full sm:w-1/2 md:w-5/12 text-left">
                        <h2 className="text-3xl font-bold tracking-tight text-white/90 sm:text-5xl lg:text-6xl mb-6 leading-tight">
                            Immersive, <br className="hidden sm:block" />lifelike sound.
                        </h2>
                        <div className="space-y-4 max-w-sm">
                            <p className="text-base sm:text-lg text-white/60 leading-relaxed">
                                High-performance drivers unlock unheard detail, stunning depth, and rich texture in every track.
                            </p>
                            <p className="text-base sm:text-lg text-white/60 leading-relaxed">
                                AI-enhanced upscaling immediately restores clarity to compressed audio, making every note feel effortlessly alive.
                            </p>
                        </div>
                    </SectionOverlay>

                    {/* CTA / OUTRO 85-100% */}
                    <SectionOverlay progress={scrollYProgress} start={0.88} end={1.0} className="items-center justify-end pb-24 text-center">
                        <h2 className="text-4xl font-bold tracking-tight text-white/90 sm:text-6xl lg:text-7xl mb-4 leading-tight">
                            Hear everything.<br /> Feel nothing else.
                        </h2>
                        <p className="text-xl text-white/60 font-medium mb-10 max-w-lg px-4">
                            Headphone (1). Designed for focus, crafted for comfort. Designed for airports, offices, and everywhere in between.
                        </p>
                        <div className="flex flex-col sm:flex-row items-center gap-6 pointer-events-auto">
                            <button className="group relative inline-flex items-center justify-center overflow-hidden rounded-full bg-white text-black px-8 py-4 text-base font-semibold transition-all hover:bg-white/90 shadow-[0_0_40px_-10px_rgba(255,255,255,0.3)]">
                                <span>Experience Headphone (1)</span>
                            </button>
                            <button className="text-white/60 font-medium text-base hover:text-white transition-colors hover:underline underline-offset-4">
                                See full specs
                            </button>
                        </div>
                    </SectionOverlay>

                </div>
            </div>
        </div>
    );
}

// Reusable component to fade in/out text sections over specific scroll ranges
function SectionOverlay({
    progress,
    start,
    end,
    children,
    className
}: {
    progress: any,
    start: number,
    end: number,
    children: React.ReactNode,
    className?: string
}) {
    const opacity = useTransform(progress, [start - 0.05, start, end - 0.05, end], [0, 1, 1, 0]);
    const y = useTransform(progress, [start - 0.05, start, end - 0.05, end], [40, 0, 0, -40]);

    return (
        <motion.div
            style={{ opacity, y }}
            className={`absolute inset-0 flex flex-col ${className}`}
        >
            {children}
        </motion.div>
    );
}
