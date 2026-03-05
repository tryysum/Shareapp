"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function Navbar() {
    const { scrollY } = useScroll();
    const [isMounted, setIsMounted] = useState(false);

    // Fade in nav background and border after scrolling 50px
    const navBackground = useTransform(
        scrollY,
        [0, 50],
        ["rgba(5, 5, 5, 0)", "rgba(5, 5, 5, 0.75)"]
    );

    const navBackdropBlur = useTransform(
        scrollY,
        [0, 50],
        ["blur(0px)", "blur(12px)"]
    );

    const navBorder = useTransform(
        scrollY,
        [0, 50],
        ["rgba(255, 255, 255, 0)", "rgba(255, 255, 255, 0.05)"]
    );

    useEffect(() => {
        setIsMounted(true);
    }, []);

    if (!isMounted) return null;

    return (
        <motion.nav
            style={{
                backgroundColor: navBackground,
                backdropFilter: navBackdropBlur,
                borderBottomWidth: "1px",
                borderColor: navBorder,
            }}
            className="fixed top-0 left-0 right-0 z-50 flex h-16 items-center justify-between px-6 transition-all duration-300 sm:px-12"
        >
            {/* Left: Logo */}
            <div className="flex w-1/4 items-center justify-start">
                <Link
                    href="/"
                    className="text-lg font-medium tracking-tight text-white/90 hover:text-white transition-colors"
                >
                    Headphone (1)
                </Link>
            </div>

            {/* Center: Links */}
            <div className="hidden w-2/4 items-center justify-center space-x-8 md:flex">
                {["Overview", "Technology", "Noise Cancelling", "Specs"].map((item) => (
                    <Link
                        key={item}
                        href={`#${item.toLowerCase().replace(" ", "-")}`}
                        className="text-sm font-medium text-white/60 transition-colors hover:text-white/90"
                    >
                        {item}
                    </Link>
                ))}
            </div>

            {/* Right: CTA */}
            <div className="flex w-1/4 items-center justify-end space-x-4">
                <Link
                    href="#buy"
                    className="hidden text-sm font-medium text-white/60 transition-colors hover:text-white/90 sm:block"
                >
                    Buy
                </Link>
                <Link
                    href="#experience"
                    className="group relative inline-flex items-center justify-center overflow-hidden rounded-full bg-white/10 px-5 py-2 text-sm font-medium text-white transition-all hover:bg-white/20"
                >
                    <span className="relative z-10 text-white shadow-sm">Experience Headphone (1)</span>
                    {/* Subtle gradient border effect */}
                    <div className="absolute inset-0 z-0 rounded-full bg-gradient-to-r from-[#0050FF] to-[#00D6FF] opacity-0 transition-opacity duration-300 group-hover:opacity-20" />
                    <div className="absolute inset-0 z-0 rounded-full ring-1 ring-inset ring-white/10 group-hover:ring-white/20 transition-all duration-300" />
                </Link>
            </div>
        </motion.nav>
    );
}
