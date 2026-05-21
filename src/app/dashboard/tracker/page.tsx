"use client";

import Header from "@/app/components/header";
import { addTransaction, deleteTransaction, getTrackerData } from "@/services/tracker/tracker";
import { differenceInDays } from "date-fns";
import { motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type TrackerData = {
    budget: {
        total_money: number;
        saving_target: number;
        start_date: string;
        end_date: string;
    } | null;
    fixedExpenses: { amount: number }[];
    todayTransactions: Transaction[];
    recentTransactions: Transaction[];
    categories: { name: string; icon: string | null }[];
};

type Transaction = {
    id: string;
    title: string;
    category: string | null;
    amount: number;
    transaction_date: string;
    notes: string | null;
    created_at: string;
};

const cardMotion = {
    initial: false,
    animate: { y: 0, scale: 1 },
    transition: { duration: 0.45, ease: "easeOut" as const },
};

export default function TrackerPage() {
    const [data, setData] = useState<TrackerData | null>(null);
    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");
    const [motionReady, setMotionReady] = useState(false);
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [deletingId, setDeletingId] = useState("");
    const [title, setTitle] = useState("");
    const [category, setCategory] = useState("");
    const [amount, setAmount] = useState("");
    const [transactionDate, setTransactionDate] = useState(getLocalDate());
    const [notes, setNotes] = useState("");

    async function loadTracker() {
        try {
            const trackerData = await getTrackerData();
            setData(trackerData);
        } catch (error) {
            setErrorMessage(error instanceof Error ? error.message : "Gagal memuat tracker.");
        }
    }

    useEffect(() => {
        const timer = window.setTimeout(() => {
            void loadTracker();
        }, 0);
        return () => window.clearTimeout(timer);
    }, []);

    useEffect(() => {
        const timer = window.setTimeout(() => setMotionReady(true), 80);
        return () => window.clearTimeout(timer);
    }, []);

    const categoryMap = useMemo(() => {
        return new Map((data?.categories || []).map((category) => [category.name.toLowerCase(), category.icon]));
    }, [data?.categories]);

    const fixedTotal = data?.fixedExpenses.reduce((total, expense) => total + expense.amount, 0) || 0;
    const todayTotal = data?.todayTransactions.reduce((total, transaction) => total + transaction.amount, 0) || 0;
    const savingTarget = data?.budget?.saving_target || 0;
    const remainingBudget = data?.budget ? data.budget.total_money - fixedTotal - savingTarget : 0;
    const remainingDays = data?.budget ? Math.max(1, differenceInDays(new Date(data.budget.end_date), new Date()) || 1) : 1;
    const dailyLimit = Math.max(0, Math.floor(remainingBudget / remainingDays / 1000) * 1000);
    const remainingDailyLimit = Math.max(0, dailyLimit - todayTotal);
    const progress = dailyLimit ? Math.min(100, Math.max(8, (todayTotal / dailyLimit) * 100)) : 8;
    const transactions = data?.recentTransactions || [];

    const formatRupiah = (value: number) => new Intl.NumberFormat("id-ID").format(value || 0);

    function getCategoryIcon(category: string | null) {
        if (!category) return "wallet";

        const savedIcon = categoryMap.get(category.toLowerCase());
        if (savedIcon) return savedIcon;

        const lowerCategory = category.toLowerCase();
        if (lowerCategory.includes("makan") || lowerCategory.includes("jajan")) return "food";
        if (lowerCategory.includes("transport") || lowerCategory.includes("ojek")) return "transport";
        if (lowerCategory.includes("belanja")) return "shop";
        return "wallet";
    }

    async function handleAddTransaction(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setErrorMessage("");
        setSuccessMessage("");

        const parsedAmount = Number(amount);

        if (!title || !parsedAmount) {
            setErrorMessage("Judul dan nominal transaksi harus diisi.");
            return;
        }

        if (parsedAmount <= 0) {
            setErrorMessage("Nominal transaksi harus lebih dari 0.");
            return;
        }

        try {
            setIsSubmitting(true);
            await addTransaction({
                title,
                category: category || "Lainnya",
                amount: parsedAmount,
                transaction_date: transactionDate,
                notes,
            });
            setSuccessMessage("Transaksi berhasil ditambahkan.");
            setTitle("");
            setCategory("");
            setAmount("");
            setTransactionDate(getLocalDate());
            setNotes("");
            setIsAddOpen(false);
            await loadTracker();
        } catch (error) {
            setErrorMessage(error instanceof Error ? error.message : "Gagal menambah transaksi.");
        } finally {
            setIsSubmitting(false);
        }
    }

    async function handleDeleteTransaction(transactionId: string) {
        setErrorMessage("");
        setSuccessMessage("");

        try {
            setDeletingId(transactionId);
            await deleteTransaction(transactionId);
            setSuccessMessage("Transaksi berhasil dihapus.");
            await loadTracker();
        } catch (error) {
            setErrorMessage(error instanceof Error ? error.message : "Gagal menghapus transaksi.");
        } finally {
            setDeletingId("");
        }
    }

    return (
        <main className="min-h-screen bg-[#f7f9fb] text-[#191c1e]">
            <Header />
            <section className="mx-auto max-w-[430px] px-3 pb-24 pt-4 lg:grid lg:max-w-6xl lg:grid-cols-[minmax(0,0.95fr)_minmax(360px,1.05fr)] lg:gap-5 lg:px-8 lg:pb-32 lg:pt-8">
                {errorMessage ? (
                    <motion.p {...cardMotion} animate={motionReady ? cardMotion.animate : { y: 16, scale: 0.98 }} className="mb-4 rounded-2xl border border-[#ffdad6] bg-[#fff5f3] px-4 py-3 text-sm font-semibold text-[#93000a] shadow-sm lg:col-span-2 lg:mb-0">
                        {errorMessage}
                    </motion.p>
                ) : null}
                {successMessage ? (
                    <motion.p {...cardMotion} animate={motionReady ? cardMotion.animate : { y: 16, scale: 0.98 }} className="mb-4 rounded-2xl border border-[#b8e6c9] bg-[#effcf4] px-4 py-3 text-sm font-semibold text-[#126b35] shadow-sm lg:col-span-2 lg:mb-0">
                        {successMessage}
                    </motion.p>
                ) : null}

                <motion.section {...cardMotion} animate={motionReady ? cardMotion.animate : { y: 22, scale: 0.98 }} className="lg:rounded-[28px] lg:border lg:border-white lg:bg-white lg:p-7 lg:shadow-[0_18px_42px_rgba(4,22,39,0.07)]">
                    <p className="text-[15px] font-extrabold text-[#041627] lg:text-lg">Pengeluaran Hari Ini</p>
                    <div className="mt-3 flex items-end gap-2">
                        <span className="pb-1 text-lg font-bold text-[#a1a8b3]">Rp</span>
                        <p className="text-[32px] font-black leading-none tracking-[-0.01em] text-[#0051d5] lg:text-6xl">
                            {formatRupiah(todayTotal)}
                        </p>
                    </div>

                    <div className="mt-5 rounded-[20px] bg-white p-4 shadow-[0_14px_30px_rgba(4,22,39,0.08)] ring-1 ring-[#edf1f7] lg:mt-8 lg:p-5">
                        <div className="flex items-center justify-between">
                            <p className="text-[12px] font-semibold text-[#74777d]">Sisa Limit Harian</p>
                            <p className="text-[12px] font-bold text-[#041627]">Limit: Rp{formatRupiah(dailyLimit)}</p>
                        </div>
                        <p className="mt-2 text-sm font-extrabold text-[#0051d5]">Rp{formatRupiah(remainingDailyLimit)}</p>
                        <div className="mt-3 h-3 overflow-hidden rounded-full bg-[#e2e8f5]">
                            <motion.div className="h-full rounded-full bg-[#316bf3]" style={{ width: `${progress}%` }} initial={false} animate={{ width: motionReady ? `${progress}%` : "8%" }} transition={{ duration: 0.8, ease: "easeOut" }} />
                        </div>
                    </div>
                </motion.section>

                <motion.section {...cardMotion} animate={motionReady ? cardMotion.animate : { y: 22, scale: 0.98 }} transition={{ ...cardMotion.transition, delay: 0.1 }} className="mt-5 lg:mt-0">
                    <div className="mb-3 flex items-center justify-between">
                        <h1 className="text-[15px] font-extrabold text-[#041627] lg:text-xl">Riwayat Hari Ini</h1>
                        <Link href="/dashboard/tracker" className="text-[12px] font-extrabold text-[#0051d5]">Lihat Semua</Link>
                    </div>
                    <div className="space-y-3 lg:grid lg:grid-cols-2 lg:gap-3 lg:space-y-0">
                        {transactions.length ? transactions.map((transaction) => (
                            <motion.div key={transaction.id} whileHover={{ y: -2 }} className="flex items-center justify-between gap-3 rounded-[18px] bg-white p-3.5 shadow-[0_10px_24px_rgba(4,22,39,0.06)] ring-1 ring-[#edf1f7] lg:min-h-[88px]">
                                <div className="flex min-w-0 items-center gap-3">
                                    <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#d9f4ff] text-[#0051d5]">
                                        <Icon name={getCategoryIcon(transaction.category)} />
                                    </span>
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-extrabold text-[#041627]">{transaction.title}</p>
                                        <p className="truncate text-[11px] font-semibold text-[#74777d]">
                                            {transaction.category || "Lainnya"} - {formatTime(transaction.created_at)}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex shrink-0 items-center gap-2">
                                    <p className="text-[13px] font-bold text-[#041627]">-Rp{formatRupiah(transaction.amount)}</p>
                                    <button
                                        type="button"
                                        onClick={() => handleDeleteTransaction(transaction.id)}
                                        disabled={deletingId === transaction.id}
                                        className="rounded-lg px-2 py-1 text-[11px] font-bold text-[#93000a] transition hover:bg-[#ffdad6] disabled:opacity-60"
                                    >
                                        {deletingId === transaction.id ? "..." : "Hapus"}
                                    </button>
                                </div>
                            </motion.div>
                        )) : (
                            <div className="rounded-[18px] bg-white p-4 text-sm font-semibold text-[#74777d] shadow-sm ring-1 ring-[#edf1f7] lg:col-span-2">
                                Belum ada transaksi hari ini.
                            </div>
                        )}
                    </div>
                </motion.section>

                <motion.div animate={motionReady ? { y: [0, -4, 0] } : { y: 16 }} transition={motionReady ? { duration: 5, repeat: Infinity, ease: "easeInOut" } : { duration: 0.45, ease: "easeOut" }} className="relative mt-5 overflow-hidden rounded-[22px] bg-gradient-to-br from-[#0051d5] to-[#003ea8] p-5 text-white shadow-[0_18px_34px_rgba(0,81,213,0.25)] lg:col-span-2 lg:mt-0 lg:p-7">
                    <div className="absolute right-0 top-0 h-full w-32 bg-white/10 lg:w-72" />
                    <div className="absolute -right-8 bottom-4 size-28 rounded-full border border-white/15 lg:size-44" />
                    <div className="relative max-w-[620px]">
                        <p className="text-sm font-black">Analisis Pengeluaranmu</p>
                        <p className="mt-2 text-[13px] font-semibold leading-relaxed text-white/90 lg:text-base">
                            Lihat pola transaksi, kategori paling boros, dan peluang hemat dari pengeluaranmu.
                        </p>
                        <Link href="/dashboard/analysis" className="mt-4 inline-flex rounded-full bg-white px-4 py-2 text-[12px] font-extrabold text-[#0051d5] shadow-[0_10px_24px_rgba(4,22,39,0.12)]">
                            Buka Analisis
                        </Link>
                    </div>
                </motion.div>
            </section>

            <motion.button type="button" aria-label="Tambah transaksi" onClick={() => setIsAddOpen(true)} animate={motionReady ? { y: [0, -4, 0] } : { y: 20 }} transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }} className="fixed bottom-20 right-5 z-30 grid size-14 place-items-center rounded-2xl bg-[#316bf3] text-3xl font-medium leading-none text-white shadow-[0_18px_34px_rgba(49,107,243,0.35)] lg:bottom-28 lg:right-[calc(50%-560px)]">
                +
            </motion.button>

            {isAddOpen ? (
                <div className="fixed inset-0 z-40 grid place-items-end bg-[#041627]/35 px-3 py-4 backdrop-blur-sm lg:place-items-center">
                    <motion.form onSubmit={handleAddTransaction} initial={{ y: 24, scale: 0.98 }} animate={{ y: 0, scale: 1 }} className="w-full max-w-[430px] rounded-[26px] bg-white p-5 shadow-[0_24px_60px_rgba(4,22,39,0.22)] lg:max-w-[520px]">
                        <div className="mb-5 flex items-center justify-between">
                            <div>
                                <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#0051d5]">Transaksi baru</p>
                                <h2 className="mt-1 text-2xl font-black text-[#041627]">Tambah Pengeluaran</h2>
                            </div>
                            <button type="button" onClick={() => setIsAddOpen(false)} className="grid size-10 place-items-center rounded-full bg-[#f0f4f9] text-xl font-bold text-[#041627]">x</button>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label htmlFor="transaction-title" className="text-sm font-bold text-[#041627]">Judul</label>
                                <input id="transaction-title" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Makan siang" className="mt-2 w-full rounded-2xl border border-[#e0e3e5] bg-[#f7f9fb] px-4 py-3 text-sm font-semibold outline-none focus:border-[#316bf3] focus:ring-2 focus:ring-[#dbe1ff]" />
                            </div>
                            <div className="grid gap-3 sm:grid-cols-2">
                                <div>
                                    <label htmlFor="transaction-category" className="text-sm font-bold text-[#041627]">Kategori</label>
                                    <input id="transaction-category" list="category-list" value={category} onChange={(event) => setCategory(event.target.value)} placeholder="Makan" className="mt-2 w-full rounded-2xl border border-[#e0e3e5] bg-[#f7f9fb] px-4 py-3 text-sm font-semibold outline-none focus:border-[#316bf3] focus:ring-2 focus:ring-[#dbe1ff]" />
                                    <datalist id="category-list">
                                        {(data?.categories || []).map((item) => (
                                            <option key={item.name} value={item.name} />
                                        ))}
                                    </datalist>
                                </div>
                                <div>
                                    <label htmlFor="transaction-amount" className="text-sm font-bold text-[#041627]">Nominal</label>
                                    <div className="mt-2 flex items-center rounded-2xl border border-[#e0e3e5] bg-[#f7f9fb] px-4 py-3 focus-within:border-[#316bf3] focus-within:ring-2 focus-within:ring-[#dbe1ff]">
                                        <span className="mr-2 text-xs font-black text-[#0051d5]">Rp</span>
                                        <input id="transaction-amount" type="number" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="25000" className="w-full bg-transparent text-sm font-semibold outline-none" />
                                    </div>
                                </div>
                            </div>
                            <div className="grid gap-3 sm:grid-cols-2">
                                <div>
                                    <label htmlFor="transaction-date" className="text-sm font-bold text-[#041627]">Tanggal</label>
                                    <input id="transaction-date" type="date" value={transactionDate} onChange={(event) => setTransactionDate(event.target.value)} className="mt-2 w-full rounded-2xl border border-[#e0e3e5] bg-[#f7f9fb] px-4 py-3 text-sm font-semibold outline-none focus:border-[#316bf3] focus:ring-2 focus:ring-[#dbe1ff]" />
                                </div>
                                <div>
                                    <label htmlFor="transaction-notes" className="text-sm font-bold text-[#041627]">Catatan</label>
                                    <input id="transaction-notes" value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Opsional" className="mt-2 w-full rounded-2xl border border-[#e0e3e5] bg-[#f7f9fb] px-4 py-3 text-sm font-semibold outline-none focus:border-[#316bf3] focus:ring-2 focus:ring-[#dbe1ff]" />
                                </div>
                            </div>
                        </div>

                        <button type="submit" disabled={isSubmitting} className="mt-6 w-full rounded-2xl bg-[#041627] px-5 py-3 text-sm font-bold text-white shadow-[0_14px_28px_rgba(4,22,39,0.18)] disabled:opacity-60">
                            {isSubmitting ? "Menyimpan..." : "Simpan Transaksi"}
                        </button>
                    </motion.form>
                </div>
            ) : null}

            <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-[#e8edf5] bg-white/95 px-6 py-2.5 backdrop-blur lg:bottom-6 lg:mx-auto lg:w-[520px] lg:rounded-full lg:border lg:shadow-[0_18px_42px_rgba(4,22,39,0.12)]">
                <div className="mx-auto grid max-w-[430px] grid-cols-3 lg:max-w-none">
                    <BottomNavItem href="/dashboard" icon="grid" label="Dashboard" />
                    <BottomNavItem active href="/dashboard/tracker" icon="receipt" label="Tracker" />
                    <BottomNavItem href="/dashboard/analysis" icon="user" label="Analysis" />
                </div>
            </nav>
        </main>
    );
}

function getLocalDate() {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function formatTime(value: string) {
    return new Intl.DateTimeFormat("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
    }).format(new Date(value));
}

function BottomNavItem({ active, href, icon, label }: { active?: boolean; href: string; icon: IconName; label: string }) {
    return (
        <Link href={href} className={`flex flex-col items-center gap-1 text-[10px] font-extrabold ${active ? "text-[#0051d5]" : "text-[#041627]"}`}>
            <Icon name={icon} />
            <span>{label}</span>
        </Link>
    );
}

type IconName = string;

function Icon({ name }: { name: IconName }) {
    const className = "size-5";

    if (name === "food") return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
            <path d="M6 3v8M10 3v8M6 7h4M8 11v10M17 3v18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <path d="M17 3c2 1.4 3 3.3 3 5.5S19 12 17 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
    );

    if (name === "transport") return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
            <path d="M5 16h14l-1-5a3 3 0 0 0-3-2H9a3 3 0 0 0-3 2l-1 5Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
            <path d="M7 16v2M17 16v2M8 12h8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <path d="M8 19h.01M16 19h.01" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        </svg>
    );

    if (name === "shop") return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
            <path d="M6 8h12l-1 12H7L6 8Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
            <path d="M9 8a3 3 0 0 1 6 0" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
    );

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

    if (name === "user") return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
            <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" stroke="currentColor" strokeWidth="2" />
            <path d="M5 21a7 7 0 0 1 14 0" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
    );

    return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
            <path d="M4 8h16v10H4V8Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
            <path d="M16 12h3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
    );
}
