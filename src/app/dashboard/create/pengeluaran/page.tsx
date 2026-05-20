"use client";

import { createClient } from "@/app/lib/supabase/client";
import { hasBudget } from "@/services/budget/budgets";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

type Expense = {
    id: number;
    name: string;
    amount: number;
};

export default function PengeluaranPage() {
    const [expenseName, setExpenseName] = useState("");
    const [expenseAmount, setExpenseAmount] = useState("");
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [errorMessage, setErrorMessage] = useState("");
    const router = useRouter();

    const totalExpense = expenses.reduce((total, expense) => total + expense.amount, 0);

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
            const saved = localStorage.getItem("hitungin-create-expenses");

            if (!saved) {
                return;
            }

            try {
                const data = JSON.parse(saved) as Expense[];
                setExpenses(data);
            } catch {
                localStorage.removeItem("hitungin-create-expenses");
            }
        });
    }, []);

    useEffect(() => {
        localStorage.setItem("hitungin-create-expenses", JSON.stringify(expenses));
    }, [expenses]);

    function handleAddExpense() {
        setErrorMessage("");

        if (!expenseName || !expenseAmount) {
            setErrorMessage("Nama dan nominal pengeluaran harus diisi.");
            return;
        }

        const amount = Number(expenseAmount);

        if (amount <= 0) {
            setErrorMessage("Nominal pengeluaran harus lebih dari 0.");
            return;
        }

        setExpenses((current) => [
            ...current,
            {
                id: Date.now(),
                name: expenseName,
                amount,
            },
        ]);
        setExpenseName("");
        setExpenseAmount("");
    }

    function handleRemoveExpense(id: number) {
        setExpenses((current) => current.filter((expense) => expense.id !== id));
    }

    function handleNext() {
        setErrorMessage("");
        localStorage.setItem("hitungin-create-expenses", JSON.stringify(expenses));
        router.push("/dashboard/create/tabungan");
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
                            Langkah 2 dari 3
                        </p>
                        <p className="text-sm font-medium text-[#74777d]">
                            Pengeluaran tetap
                        </p>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#e0e3e5]">
                        <motion.div
                            className="h-full rounded-full bg-[#316bf3] shadow-[0_0_18px_rgba(49,107,243,0.35)]"
                            initial={{ width: 0 }}
                            animate={{ width: "66%" }}
                            transition={{ duration: 0.8, ease: "easeOut", delay: 0.25 }}
                        />
                    </div>
                </motion.div>

                <motion.div className="mb-6" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, ease: "easeOut", delay: 0.14 }}>
                    <div className="mb-4 inline-flex rounded-full border border-[#b4c5ff] bg-white px-3 py-1.5 text-xs font-semibold text-[#003ea8] shadow-[0_4px_8px_rgba(4,22,39,0.04)]">
                        Biar hitungannya realistis
                    </div>
                    <h1 className="text-[32px] font-bold leading-10 tracking-[-0.02em] text-[#041627]">
                        Apa saja pengeluaran tetapmu?
                    </h1>
                    <p className="mt-3 text-sm leading-6 text-[#44474c]">
                        Masukkan biaya yang hampir pasti keluar setiap periode, seperti kos, cicilan, transport, atau langganan.
                    </p>
                </motion.div>

                <motion.div
                    className="rounded-3xl border border-[#e0e3e5] bg-white p-5 shadow-[0_18px_42px_rgba(4,22,39,0.08)] sm:p-6"
                    initial={{ opacity: 0, y: 20, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.6, ease: "easeOut", delay: 0.2 }}
                >
                    <div className="grid gap-3 sm:grid-cols-[1fr_160px]">
                        <div>
                            <label htmlFor="expense-name" className="block text-sm font-semibold text-[#041627]">
                                Nama pengeluaran
                            </label>
                            <input
                                type="text"
                                id="expense-name"
                                value={expenseName}
                                placeholder="Kos, transport, internet"
                                onChange={(event) => setExpenseName(event.target.value)}
                                className="mt-2 w-full rounded-xl border border-[#e0e3e5] bg-[#f7f9fb] px-3 py-2 text-sm font-medium text-[#041627] outline-none focus:border-[#316bf3] focus:ring-2 focus:ring-[#dbe1ff]"
                            />
                        </div>
                        <div>
                            <label htmlFor="expense-amount" className="block text-sm font-semibold text-[#041627]">
                                Nominal
                            </label>
                            <div className="mt-2 flex items-center rounded-xl border border-[#e0e3e5] bg-[#f7f9fb] px-3 py-2 focus-within:border-[#316bf3] focus-within:ring-2 focus-within:ring-[#dbe1ff]">
                                <span className="mr-2 text-xs font-bold text-[#0051d5]">Rp</span>
                                <input
                                    type="number"
                                    id="expense-amount"
                                    value={expenseAmount}
                                    placeholder="500000"
                                    onChange={(event) => setExpenseAmount(event.target.value)}
                                    className="w-full bg-transparent text-sm font-semibold tabular-nums text-[#041627] outline-none"
                                />
                            </div>
                        </div>
                    </div>

                    <motion.button
                        type="button"
                        onClick={handleAddExpense}
                        className="mt-4 w-full rounded-xl border border-[#316bf3] bg-white px-5 py-3 text-sm font-semibold text-[#0051d5] shadow-[0_6px_16px_rgba(4,22,39,0.05)] transition hover:bg-[#dbe1ff]/45"
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.98 }}
                    >
                        Tambah Pengeluaran
                    </motion.button>

                    <div className="mt-5 space-y-2">
                        {expenses.length === 0 ? (
                            <div className="rounded-2xl border border-dashed border-[#b4c5ff] bg-[#f7f9fb] p-4 text-center">
                                <p className="text-sm font-medium text-[#74777d]">
                                    Belum ada pengeluaran tetap.
                                </p>
                            </div>
                        ) : (
                            expenses.map((expense) => (
                                <motion.div
                                    key={expense.id}
                                    className="flex items-center justify-between gap-3 rounded-2xl border border-[#e0e3e5] bg-[#f7f9fb] px-4 py-3"
                                    initial={{ opacity: 0, y: 8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                >
                                    <div>
                                        <p className="text-sm font-semibold text-[#041627]">{expense.name}</p>
                                        <p className="text-xs text-[#74777d]">Pengeluaran tetap</p>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <p className="text-sm font-bold tabular-nums text-[#041627]">
                                            Rp{expense.amount.toLocaleString("id-ID")}
                                        </p>
                                        <button
                                            type="button"
                                            onClick={() => handleRemoveExpense(expense.id)}
                                            className="rounded-lg px-2 py-1 text-xs font-semibold text-[#93000a] hover:bg-[#ffdad6]"
                                        >
                                            Hapus
                                        </button>
                                    </div>
                                </motion.div>
                            ))
                        )}
                    </div>

                    <div className="mt-5 rounded-2xl border border-[#b4c5ff]/70 bg-[#dbe1ff]/55 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] backdrop-blur-md">
                        <div className="flex items-center justify-between gap-4">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#003ea8]">Total tetap</p>
                                <p className="mt-1 text-sm leading-6 text-[#00174b]">
                                    Ini akan dikurangi dari uang tersedia sebelum budget harian dihitung.
                                </p>
                            </div>
                            <p className="text-lg font-bold tabular-nums text-[#00174b]">
                                Rp{totalExpense.toLocaleString("id-ID")}
                            </p>
                        </div>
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
                    <button
                        type="button"
                        onClick={() => router.push("/dashboard/create")}
                        className="mt-3 w-full rounded-xl border border-[#b4c5ff] bg-white px-5 py-3 text-sm font-semibold text-[#0051d5] transition hover:bg-[#dbe1ff]/45"
                    >
                        Kembali
                    </button>
                </motion.div>
            </motion.section>
        </main>
    );
}
