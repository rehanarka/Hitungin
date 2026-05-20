"use client";

import { createClient } from "@/app/lib/supabase/client";
import { hasBudget } from "@/services/budget/budgets";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function CreateDashboard() {
    const [budget, setBudget] = useState("");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const router = useRouter();

    useEffect(() => {
        async function redirectIfBudgetExists() {
            const supabase = createClient();
            const { data: { user } } = await supabase.auth.getUser();

            if (!user) {
                router.push("/auth/login");
                return;
            }

            if (await hasBudget(user.id)) {
                router.push("/dashboard");
            }
        }

        redirectIfBudgetExists();
    }, [router]);

    useEffect(() => {
        queueMicrotask(() => {
            const saved = localStorage.getItem("hitungin-create-budget");

            if (!saved) {
                return;
            }

            try {
                const data = JSON.parse(saved) as {
                    total_money?: string;
                    start_date?: string;
                    end_date?: string;
                };
                setBudget(data.total_money || "");
                setStartDate(data.start_date || "");
                setEndDate(data.end_date || "");
            } catch {
                localStorage.removeItem("hitungin-create-budget");
            }
        });
    }, []);
    
    function handleNext(){
        setErrorMessage("");
        if (!budget || !startDate || !endDate) {
            setErrorMessage("Semua field harus diisi dulu.");
            return;
        }
        localStorage.setItem(
            "hitungin-create-budget",
            JSON.stringify({
                total_money: budget,
                start_date: startDate,
                end_date: endDate,
            })
        );
        router.push("/dashboard/create/pengeluaran");
    }
    return (
        <main className="min-h-screen bg-[#f7f9fb] px-5 py-6 text-[#191c1e]">
            <div className="absolute inset-x-0 top-0 -z-10 h-[520px] bg-[radial-gradient(circle_at_75%_10%,rgba(49,107,243,0.22),transparent_30%),linear-gradient(180deg,#ffffff_0%,#f7f9fb_88%)]" />

            <motion.section className="mx-auto flex min-h-[calc(100vh-48px)] w-full max-w-[520px] flex-col justify-center" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, ease: "easeOut" }}>
                <motion.div className="mb-6" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: "easeOut", delay: 0.08 }}>
                    <div className="mb-3 flex items-center justify-between gap-4">
                        <p className="text-sm font-semibold text-[#0051d5]">
                            Langkah 1 dari 3
                        </p>
                        <p className="text-sm font-medium text-[#74777d]">
                            Atur saldo dan waktu
                        </p>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#e0e3e5]">
                        <motion.div className="h-full rounded-full bg-[#316bf3] shadow-[0_0_18px_rgba(49,107,243,0.35)]" initial={{ width: 0 }} animate={{ width: "33%" }} transition={{ duration: 0.8, ease: "easeOut", delay: 0.25 }} />
                    </div>
                </motion.div>

                <motion.div className="mb-6" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, ease: "easeOut", delay: 0.14 }}>
                    <div className="mb-4 inline-flex rounded-full border border-[#b4c5ff] bg-white px-3 py-1.5 text-xs font-semibold text-[#003ea8] shadow-[0_4px_8px_rgba(4,22,39,0.04)]">
                        Setup budget pertama
                    </div>
                    <h1 className="text-[32px] font-bold leading-10 tracking-[-0.02em] text-[#041627]">
                        Berapa anggaranmu?
                    </h1>
                    <p className="mt-3 text-sm leading-6 text-[#44474c]">
                        Tentukan jumlah uang yang ingin kamu kelola beserta rentang waktunya.
                    </p>
                </motion.div>

                <motion.div className="rounded-3xl border border-[#e0e3e5] bg-white p-5 shadow-[0_18px_42px_rgba(4,22,39,0.08)] sm:p-6" initial={{ opacity: 0, y: 20, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.6, ease: "easeOut", delay: 0.2 }}>

                    <div className="mt-1">
                        <label htmlFor="budget" className="block text-sm font-semibold text-[#041627]">
                            Anggaran Bulanan
                        </label>
                        <div className="mt-2 flex items-center rounded-2xl border border-[#b4c5ff] bg-[#f7f9fb] px-4 py-3 transition focus-within:border-[#316bf3] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#dbe1ff]">
                            <span className="mr-3 text-sm font-bold text-[#0051d5]">Rp</span>
                            <input
                                type="number"
                                id="budget"
                                placeholder="2.500.000"
                                value={budget}
                                onChange={(e) => setBudget(e.target.value)}
                                className="w-full bg-transparent text-2xl font-bold tabular-nums text-[#041627] outline-none placeholder:text-[#a1a8b3]"
                            />
                        </div>
                    </div>

                    <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                            <label htmlFor="start-date" className="block text-sm font-semibold text-[#041627]">
                                Mulai
                            </label>
                            <input
                                type="date"
                                id="start-date"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                className="mt-2 w-full min-w-0 rounded-xl border border-[#e0e3e5] bg-[#f7f9fb] px-3 py-2 text-sm font-medium text-[#44474c] outline-none focus:border-[#316bf3] focus:ring-2 focus:ring-[#dbe1ff]"
                            />
                        </div>
                        <div>
                            <label htmlFor="end-date" className="block text-sm font-semibold text-[#041627]">
                                Sampai
                            </label>
                            <input
                                type="date"
                                id="end-date"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                                className="mt-2 w-full min-w-0 rounded-xl border border-[#e0e3e5] bg-[#f7f9fb] px-3 py-2 text-sm font-medium text-[#44474c] outline-none focus:border-[#316bf3] focus:ring-2 focus:ring-[#dbe1ff]"
                            />
                        </div>
                    </div>

                    <div className="mt-5 rounded-2xl border border-[#b4c5ff]/70 bg-[#dbe1ff]/55 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] backdrop-blur-md">
                        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#003ea8]">
                            Tips
                        </p>
                        <p className="mt-2 text-sm leading-6 text-[#00174b]">
                            Pakai jumlah uang yang benar-benar tersedia sampai periode ini selesai. Pengeluaran tetap seperti kos, cicilan, atau langganan bisa kamu masukkan di langkah berikutnya.
                        </p>
                    </div>

                    {errorMessage ? (
                        <motion.p className="mt-4 rounded-xl border border-[#ffdad6] bg-[#fff5f3] px-3 py-2 text-center text-xs font-semibold text-[#93000a]" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                            {errorMessage}
                        </motion.p>
                    ) : null}

                    <motion.button 
                        className="mt-6 w-full rounded-xl bg-[#041627] px-5 py-3 text-sm font-semibold text-white shadow-[0_12px_24px_rgba(4,22,39,0.16)] transition hover:bg-[#1a2b3c]"
                        onClick={handleNext}
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.98 }}
                    >
                        Lanjutkan
                    </motion.button>
                </motion.div>
            </motion.section>
        </main>
    );
}
