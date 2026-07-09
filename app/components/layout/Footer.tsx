"use client";
import Link from "next/link";

export default function Footer() {
    return (
        <footer className="py-20 px-6 border-t border-white/5 text-center text-gray-500 text-sm">
            <p>
                © 2025 SANGGAR MIMI PROTOCOL. BUILT WITH{" "}
                <Link
                    href="/secret"
                    className="inline-block hover:scale-125 transition-transform cursor-pointer"
                    title="❤️"
                >
                    ❤️
                </Link>
                {" "}FOR THE NEXT GEN.
            </p>
        </footer>
    );
}
