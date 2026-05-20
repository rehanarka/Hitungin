"use client";

import { createClient } from "@/app/lib/supabase/client";
import { createBudget, hasBudget } from "@/services/budget/budgets";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function TabunganPage() {
    const [savingTarget, setSavingTarget] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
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
            const saved = localStorage.getItem("hitungin-create-saving");

            if (!saved) {
                return;
            }

            try {
                const data = JSON.parse(saved) as { saving_target?: string };
                setSavingTarget(data.saving_target || "");
            } catch {
                localStorage.removeItem("hitungin-create-saving");
            }
        });
    }, []);

    async function handleFinish() {
        setErrorMessage("");

        if (!savingTarget) {
            setErrorMessage("Target tabungan harus diisi. Isi 0 kalau belum ingin menabung.");
            return;
        }

        const savedBudget = localStorage.getItem("hitungin-create-budget");

        if (!savedBudget) {
            setErrorMessage("Data budget belum lengkap. Ulangi dari langkah pertama.");
            return;
        }

        try {
            setIsSubmitting(true);
            localStorage.setItem("hitungin-create-saving", JSON.stringify({ saving_target: savingTarget }));

            const budgetData = JSON.parse(savedBudget) as {
                total_money: string;
                start_date: string;
                end_date: string;
            };
            const expenses = JSON.parse(
                localStorage.getItem("hitungin-create-expenses") || "[]"
            ) as Array<{ name: string; amount: number }>;
            const supabase = createClient();
            const { data: { user } } = await supabase.auth.getUser();

            if (!user) {
                setErrorMessage("Session tidak ditemukan. Silakan login ulang.");
                return;
            }

            await createBudget(user.id, {
                total_money: Number(budgetData.total_money),
                saving_target: Number(savingTarget),
                start_date: budgetData.start_date,
                end_date: budgetData.end_date,
                expenses,
            });

            localStorage.removeItem("hitungin-create-budget");
            localStorage.removeItem("hitungin-create-expenses");
            localStorage.removeItem("hitungin-create-saving");
            router.push("/dashboard");
        } catch (error) {
            setErrorMessage(error instanceof Error ? error.message : "Gagal menyimpan budget.");
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <main className="min-h-screen bg-[#f7f9fb] px-5 py-6 text-[#191c1e]">
            <div className="absolute inset-x-0 top-0 -z-10 h-[520px] bg-[radial-gradient(circle_at_75%_10%,rgba(49,107,243,0.22),transparent_30%),linear-gradient(180deg,#ffffff_0%,#f7f9fb_88%)]" />

            <motion.section
                className="mx-auto flex min-h-[calc(100vh-48px)] w-full max-w-[520px] flex-col justify-center"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: "easeOut" }}
            >
                <motion.div className="mb-6" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: "easeOut", delay: 0.08 }}>
                    <div className="mb-3 flex items-center justify-between gap-4">
                        <p className="text-sm font-semibold text-[#0051d5]">
                            Langkah 3 dari 3
                        </p>
                        <p className="text-sm font-medium text-[#74777d]">
                            Target tabungan
                        </p>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#e0e3e5]">
                        <motion.div
                            className="h-full rounded-full bg-[#316bf3] shadow-[0_0_18px_rgba(49,107,243,0.35)]"
                            initial={{ width: 0 }}
                            animate={{ width: "100%" }}
                            transition={{ duration: 0.85, ease: "easeOut", delay: 0.25 }}
                        />
                    </div>
                </motion.div>

                <motion.div className="mb-6" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, ease: "easeOut", delay: 0.14 }}>
                    <div className="mb-4 inline-flex rounded-full border border-[#b4c5ff] bg-white px-3 py-1.5 text-xs font-semibold text-[#003ea8] shadow-[0_4px_8px_rgba(4,22,39,0.04)]">
                        Satu langkah lagi
                    </div>
                    <h1 className="text-[32px] font-bold leading-10 tracking-[-0.02em] text-[#041627]">
                        Mau nabung berapa?
                    </h1>
                    <p className="mt-3 text-sm leading-6 text-[#44474c]">
                        Target tabungan akan mengurangi batas harianmu supaya uangnya tetap aman sampai akhir periode.
                    </p>
                </motion.div>

                <motion.div
                    className="rounded-3xl border border-[#e0e3e5] bg-white p-5 shadow-[0_18px_42px_rgba(4,22,39,0.08)] sm:p-6"
                    initial={{ opacity: 0, y: 20, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.6, ease: "easeOut", delay: 0.2 }}
                >
                    <div>
                        <label htmlFor="saving-target" className="block text-sm font-semibold text-[#041627]">
                            Target Tabungan
                        </label>
                        <div className="mt-2 flex items-center rounded-2xl border border-[#b4c5ff] bg-[#f7f9fb] px-4 py-3 transition focus-within:border-[#316bf3] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#dbe1ff]">
                            <span className="mr-3 text-sm font-bold text-[#0051d5]">Rp</span>
                            <input
                                type="number"
                                id="saving-target"
                                value={savingTarget}
                                placeholder="500000"
                                onChange={(event) => setSavingTarget(event.target.value)}
                                className="w-full bg-transparent text-2xl font-bold tabular-nums text-[#041627] outline-none placeholder:text-[#a1a8b3]"
                            />
                        </div>
                    </div>

                    <div className="mt-5 grid gap-3 sm:grid-cols-2">
                        <button
                            type="button"
                            onClick={() => setSavingTarget("0")}
                            className="rounded-xl border border-[#e0e3e5] bg-[#f7f9fb] px-4 py-3 text-sm font-semibold text-[#44474c] transition hover:border-[#b4c5ff] hover:bg-[#dbe1ff]/40"
                        >
                            Lewati dulu
                        </button>
                        <button
                            type="button"
                            onClick={() => setSavingTarget("500000")}
                            className="rounded-xl border border-[#b4c5ff] bg-[#eef3ff] px-4 py-3 text-sm font-semibold text-[#0051d5] transition hover:bg-[#dbe1ff]"
                        >
                            Pakai Rp500.000
                        </button>
                    </div>

                    <div className="mt-5 rounded-2xl border border-[#b4c5ff]/70 bg-[#dbe1ff]/55 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] backdrop-blur-md">
                        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#003ea8]">
                            Tips
                        </p>
                        <p className="mt-2 text-sm leading-6 text-[#00174b]">
                            Mulai dari target yang realistis. Kalau budget harian terasa terlalu sempit, turunkan target tabungan dulu daripada memaksakan angka besar.
                        </p>
                    </div>

                    {errorMessage ? (
                        <motion.p className="mt-4 rounded-xl border border-[#ffdad6] bg-[#fff5f3] px-3 py-2 text-center text-xs font-semibold text-[#93000a]" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                            {errorMessage}
                        </motion.p>
                    ) : null}

                    <motion.button
                        className="mt-6 w-full rounded-xl bg-[#041627] px-5 py-3 text-sm font-semibold text-white shadow-[0_12px_24px_rgba(4,22,39,0.16)] transition hover:bg-[#1a2b3c]"
                        onClick={handleFinish}
                        disabled={isSubmitting}
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.98 }}
                    >
                        {isSubmitting ? "Menyimpan..." : "Selesaikan Setup"}
                    </motion.button>
                    <button
                        type="button"
                        onClick={() => router.push("/dashboard/create/pengeluaran")}
                        className="mt-3 w-full rounded-xl border border-[#b4c5ff] bg-white px-5 py-3 text-sm font-semibold text-[#0051d5] transition hover:bg-[#dbe1ff]/45"
                    >
                        Kembali
                    </button>
                </motion.div>
            </motion.section>
        </main>
    );
}
