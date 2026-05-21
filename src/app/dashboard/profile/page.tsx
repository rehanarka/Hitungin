"use client";

import Header from "@/app/components/header";
import { createClient } from "@/app/lib/supabase/client";
import { getCurrentProfile, updateProfile } from "@/services/profiles/profiles";
import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const cardMotion = {
    initial: false,
    animate: { y: 0, scale: 1 },
    transition: { duration: 0.45, ease: "easeOut" as const },
};

export default function ProfilePage() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [fullName, setFullName] = useState("");
    const [username, setUsername] = useState("");
    const [monthlyIncome, setMonthlyIncome] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");
    const [isSaving, setIsSaving] = useState(false);
    const [motionReady, setMotionReady] = useState(false);

    async function loadProfile() {
        try {
            const result = await getCurrentProfile();
            setEmail(result.user.email || "");
            setFullName(result.profile.full_name || "");
            setUsername(result.profile.username || "");
            setMonthlyIncome(String(result.profile.monthly_income || ""));
        } catch (error) {
            setErrorMessage(error instanceof Error ? error.message : "Gagal memuat profil.");
        }
    }

    useEffect(() => {
        const timer = window.setTimeout(() => {
            void loadProfile();
        }, 0);
        return () => window.clearTimeout(timer);
    }, []);

    useEffect(() => {
        const timer = window.setTimeout(() => setMotionReady(true), 80);
        return () => window.clearTimeout(timer);
    }, []);

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setErrorMessage("");
        setSuccessMessage("");

        try {
            setIsSaving(true);
            await updateProfile({
                full_name: fullName,
                username,
                monthly_income: Number(monthlyIncome || 0),
            });
            setSuccessMessage("Profil berhasil diperbarui.");
            await loadProfile();
        } catch (error) {
            setErrorMessage(error instanceof Error ? error.message : "Gagal menyimpan profil.");
        } finally {
            setIsSaving(false);
        }
    }

    async function handleLogout() {
        setErrorMessage("");
        const supabase = createClient();
        const { error } = await supabase.auth.signOut();

        if (error) {
            setErrorMessage(`Gagal logout: ${error.message}`);
            return;
        }

        router.push("/");
    }

    const initial = fullName?.charAt(0).toUpperCase() || username?.charAt(0).toUpperCase() || "H";

    return (
        <main className="min-h-screen bg-[#f7f9fb] text-[#191c1e]">
            <Header />
            <section className="mx-auto max-w-[430px] px-4 pb-24 pt-5 lg:max-w-3xl lg:px-8 lg:pb-32 lg:pt-8">
                <motion.div {...cardMotion} animate={motionReady ? cardMotion.animate : { y: 22, scale: 0.98 }} className="rounded-[28px] bg-white p-5 shadow-[0_18px_42px_rgba(4,22,39,0.08)] ring-1 ring-[#edf1f7] lg:p-7">
                    <div className="flex items-center gap-4">
                        <div className="grid size-16 place-items-center rounded-full bg-gradient-to-br from-[#0051d5] to-[#7fcdb4] text-2xl font-black text-white ring-4 ring-[#dbe1ff]">
                            {initial}
                        </div>
                        <div className="min-w-0">
                            <p className="truncate text-2xl font-black tracking-[-0.02em] text-[#041627]">{fullName || "Profil Hitungin"}</p>
                            <p className="truncate text-sm font-semibold text-[#74777d]">{email}</p>
                        </div>
                    </div>

                    {errorMessage ? (
                        <p className="mt-5 rounded-2xl border border-[#ffdad6] bg-[#fff5f3] px-4 py-3 text-sm font-semibold text-[#93000a]">{errorMessage}</p>
                    ) : null}
                    {successMessage ? (
                        <p className="mt-5 rounded-2xl border border-[#b8e6c9] bg-[#effcf4] px-4 py-3 text-sm font-semibold text-[#126b35]">{successMessage}</p>
                    ) : null}

                    <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                        <div>
                            <label htmlFor="full-name" className="text-sm font-bold text-[#041627]">Nama Lengkap</label>
                            <input id="full-name" value={fullName} onChange={(event) => setFullName(event.target.value)} placeholder="Nama kamu" className="mt-2 w-full rounded-2xl border border-[#e0e3e5] bg-[#f7f9fb] px-4 py-3 text-base font-semibold outline-none focus:border-[#316bf3] focus:ring-2 focus:ring-[#dbe1ff]" />
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label htmlFor="username" className="text-sm font-bold text-[#041627]">Username</label>
                                <input id="username" value={username} onChange={(event) => setUsername(event.target.value)} placeholder="username" className="mt-2 w-full rounded-2xl border border-[#e0e3e5] bg-[#f7f9fb] px-4 py-3 text-base font-semibold outline-none focus:border-[#316bf3] focus:ring-2 focus:ring-[#dbe1ff]" />
                            </div>
                            <div>
                                <label htmlFor="monthly-income" className="text-sm font-bold text-[#041627]">Pemasukan Bulanan</label>
                                <div className="mt-2 flex items-center rounded-2xl border border-[#e0e3e5] bg-[#f7f9fb] px-4 py-3 focus-within:border-[#316bf3] focus-within:ring-2 focus-within:ring-[#dbe1ff]">
                                    <span className="mr-2 text-xs font-black text-[#0051d5]">Rp</span>
                                    <input id="monthly-income" type="number" value={monthlyIncome} onChange={(event) => setMonthlyIncome(event.target.value)} placeholder="3000000" className="w-full bg-transparent text-base font-semibold outline-none" />
                                </div>
                            </div>
                        </div>
                        <button type="submit" disabled={isSaving} className="w-full rounded-2xl bg-[#041627] px-5 py-3 text-sm font-bold text-white shadow-[0_14px_28px_rgba(4,22,39,0.18)] disabled:opacity-60">
                            {isSaving ? "Menyimpan..." : "Simpan Profil"}
                        </button>
                        <button type="button" onClick={handleLogout} className="w-full rounded-2xl border border-[#ffcdc7] bg-[#fff5f3] px-5 py-3 text-sm font-bold text-[#b31515] transition hover:bg-[#ffe8e6]">
                            Logout
                        </button>
                    </form>
                </motion.div>
            </section>

            <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-[#e8edf5] bg-white/95 px-6 py-2.5 backdrop-blur lg:bottom-6 lg:mx-auto lg:w-[520px] lg:rounded-full lg:border lg:shadow-[0_18px_42px_rgba(4,22,39,0.12)]">
                <div className="mx-auto grid max-w-[430px] grid-cols-3 lg:max-w-none">
                    <BottomNavItem href="/dashboard" icon="grid" label="Dashboard" />
                    <BottomNavItem href="/dashboard/tracker" icon="receipt" label="Tracker" />
                    <BottomNavItem href="/dashboard/analysis" icon="user" label="Analysis" />
                </div>
            </nav>
        </main>
    );
}

function BottomNavItem({ active, href, icon, label }: { active?: boolean; href: string; icon: string; label: string }) {
    return (
        <Link href={href} className={`flex flex-col items-center gap-1 text-[10px] font-extrabold ${active ? "text-[#0051d5]" : "text-[#041627]"}`}>
            <Icon name={icon} />
            <span>{label}</span>
        </Link>
    );
}

function Icon({ name }: { name: string }) {
    const className = "size-5";

    if (name === "grid") return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
            <path d="M4 4h7v7H4V4Zm9 0h7v7h-7V4ZM4 13h7v7H4v-7Zm9 0h7v7h-7v-7Z" />
        </svg>
    );

    if (name === "receipt") return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
            <path d="M7 4h10v16l-2-1.2L13 20l-2-1.2L9 20l-2-1.2V4Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
            <path d="M9 9h6M9 13h6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
    );

    return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
            <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" stroke="currentColor" strokeWidth="2" />
            <path d="M5 21a7 7 0 0 1 14 0" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
    );
}
