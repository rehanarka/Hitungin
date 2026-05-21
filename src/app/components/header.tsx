"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { createClient } from "../lib/supabase/client";

export default function Header() {
    const router = useRouter();
    useEffect(() => {
        async function checkAuth() {
            const supabase = createClient();
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                router.push("/auth/login");
            }
        }
        checkAuth();
    }, [router]);

    return(
        <nav className="sticky top-0 z-20 w-full border-b border-[#e8edf5] bg-[#f7f9fb]/95 px-4 py-3 backdrop-blur lg:px-8 lg:py-4">
            <div className="mx-auto flex max-w-[430px] items-center justify-between lg:max-w-6xl">
                <div className="flex items-center gap-2">
                    <span className="grid size-5 place-items-center rounded-md bg-[#0051d5] text-[11px] font-black text-white shadow-[0_8px_18px_rgba(0,81,213,0.22)] lg:size-7 lg:rounded-lg lg:text-sm">H</span>
                    <span className="text-[17px] font-extrabold tracking-[-0.01em] text-[#041627] lg:text-xl">Hitungin</span>
                </div>
                <Link href="/dashboard/profile" aria-label="Buka profil" className="grid size-10 place-items-center rounded-full bg-gradient-to-br from-[#d9f5eb] to-[#7fcdb4] text-sm font-black text-white shadow-[0_10px_24px_rgba(4,22,39,0.12)] ring-4 ring-white transition hover:scale-105 lg:size-12">
                    H
                </Link>
            </div>
        </nav>
    )
}
