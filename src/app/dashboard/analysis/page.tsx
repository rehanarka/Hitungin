"use client";

import Header from "@/app/components/header";
import { getAnalysisData } from "@/services/analysis/analysis";
import { differenceInDays } from "date-fns";
import { motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type AnalysisData = {
    budget: {
        total_money: number;
        saving_target: number;
        start_date: string;
        end_date: string;
    } | null;
    expenses: {
        name: string;
        amount: number;
    }[];
    transactions: {
        title: string;
        category: string | null;
        amount: number;
        transaction_date: string;
        created_at: string;
    }[];
    categories: {
        name: string;
        icon: string | null;
    }[];
};

const cardMotion = {
    initial: false,
    animate: { y: 0, scale: 1 },
    transition: { duration: 0.45, ease: "easeOut" as const },
};

export default function AnalysisPage() {
    const [data, setData] = useState<AnalysisData | null>(null);
    const [errorMessage, setErrorMessage] = useState("");
    const [motionReady, setMotionReady] = useState(false);

    async function loadAnalysis() {
        try {
            const analysisData = await getAnalysisData();
            setData(analysisData);
        } catch (error) {
            setErrorMessage(error instanceof Error ? error.message : "Gagal memuat analisis.");
        }
    }

    useEffect(() => {
        const timer = window.setTimeout(() => {
            void loadAnalysis();
        }, 0);
        return () => window.clearTimeout(timer);
    }, []);

    useEffect(() => {
        const timer = window.setTimeout(() => setMotionReady(true), 80);
        return () => window.clearTimeout(timer);
    }, []);

    const formatRupiah = (value: number) => new Intl.NumberFormat("id-ID").format(Math.max(0, Math.round(value || 0)));

    const summary = useMemo(() => {
        const fixedTotal = data?.expenses.reduce((total, expense) => total + expense.amount, 0) || 0;
        const transactionTotal = data?.transactions.reduce((total, transaction) => total + transaction.amount, 0) || 0;
        const savingTarget = data?.budget?.saving_target || 0;
        const totalMoney = data?.budget?.total_money || 0;
        const remainingMoney = totalMoney - fixedTotal - savingTarget - transactionTotal;
        const totalDays = data?.budget ? Math.max(1, differenceInDays(new Date(data.budget.end_date), new Date(data.budget.start_date)) + 1) : 1;
        const remainingDays = data?.budget ? Math.max(1, differenceInDays(new Date(data.budget.end_date), new Date()) || 1) : 1;
        const elapsedDays = Math.max(1, totalDays - remainingDays);
        const dailyLimit = Math.max(0, Math.floor((totalMoney - fixedTotal - savingTarget) / remainingDays / 1000) * 1000);
        const dailyAverage = Math.max(0, Math.round(transactionTotal / elapsedDays));
        const fixedRatio = totalMoney ? fixedTotal / totalMoney : 0;
        const dailyPressure = dailyLimit ? dailyAverage / dailyLimit : 0;
        const score = Math.max(35, Math.min(98, Math.round(92 - fixedRatio * 34 - Math.max(0, dailyPressure - 1) * 24)));
        const status = score >= 80 ? "Cukup Aman" : score >= 65 ? "Perlu Dijaga" : "Mulai Ketat";
        const statusText = score >= 80
            ? "Keuanganmu masih aman, tapi pengeluaran tetap perlu dipantau."
            : score >= 65
                ? "Keuanganmu masih bisa dikendalikan, asal transaksi harian lebih disiplin."
                : "Pengeluaranmu mulai menekan limit harian bulan ini.";

        return {
            fixedTotal,
            transactionTotal,
            remainingMoney,
            dailyLimit,
            dailyAverage,
            score,
            status,
            statusText,
        };
    }, [data]);

    const allocations = useMemo(() => {
        const totals = new Map<string, number>();

        for (const transaction of data?.transactions || []) {
            const category = transaction.category || "Lainnya";
            totals.set(category, (totals.get(category) || 0) + transaction.amount);
        }

        const total = Array.from(totals.values()).reduce((sum, amount) => sum + amount, 0);

        return Array.from(totals.entries())
            .map(([name, amount]) => ({
                name,
                amount,
                percent: total ? Math.round((amount / total) * 100) : 0,
            }))
            .sort((first, second) => second.amount - first.amount)
            .slice(0, 4);
    }, [data?.transactions]);

    const visibleAllocations = allocations.length ? allocations : [
        { name: "Makan", amount: 0, percent: 40 },
        { name: "Belanja", amount: 0, percent: 25 },
        { name: "Transport", amount: 0, percent: 20 },
        { name: "Hiburan", amount: 0, percent: 10 },
    ];
    const dominant = visibleAllocations[0];
    const scoreRing = `conic-gradient(#0051d5 ${summary.score * 3.6}deg, #e0e3e5 0deg)`;
    const dailyPercent = summary.dailyLimit ? Math.min(100, Math.max(8, (summary.dailyAverage / summary.dailyLimit) * 100)) : 8;

    return (
        <main className="min-h-screen bg-[#f7f9fb] text-[#191c1e]">
            <Header />
            <section className="mx-auto max-w-[430px] px-4 pb-24 pt-5 lg:grid lg:max-w-6xl lg:grid-cols-[0.9fr_1.1fr] lg:gap-5 lg:px-8 lg:pb-32 lg:pt-8">
                {errorMessage ? (
                    <motion.p {...cardMotion} animate={motionReady ? cardMotion.animate : { y: 16, scale: 0.98 }} className="rounded-2xl border border-[#ffdad6] bg-[#fff5f3] px-4 py-3 text-sm font-semibold text-[#93000a] lg:col-span-2">
                        {errorMessage}
                    </motion.p>
                ) : null}

                <motion.section {...cardMotion} animate={motionReady ? cardMotion.animate : { y: 22, scale: 0.98 }} className="rounded-[18px] bg-white p-6 text-center shadow-[0_14px_32px_rgba(4,22,39,0.08)] ring-1 ring-[#edf1f7] lg:p-8">
                    <div className="mx-auto grid size-40 place-items-center rounded-full lg:size-52" style={{ background: scoreRing }}>
                        <div className="grid size-32 place-items-center rounded-full bg-white lg:size-40">
                            <div>
                                <p className="text-[34px] font-black leading-none text-[#041627] lg:text-5xl">{summary.score}</p>
                                <p className="mt-1 text-xs font-medium text-[#44474c]">Skor Keuangan</p>
                            </div>
                        </div>
                    </div>
                    <h1 className="mt-5 text-[28px] font-black tracking-[-0.02em] text-[#041627]">{summary.status}</h1>
                    <p className="mx-auto mt-2 max-w-[270px] text-sm leading-6 text-[#44474c] lg:max-w-[360px]">{summary.statusText}</p>
                    <div className="mt-6 grid grid-cols-2 gap-4 text-left">
                        <div className="rounded-xl bg-[#f0f2f5] p-4">
                            <p className="text-xs font-medium text-[#44474c]">Sisa Uang</p>
                            <p className="mt-2 text-base font-black text-[#041627]">Rp{formatRupiah(summary.remainingMoney)}</p>
                        </div>
                        <div className="rounded-xl bg-[#f0f2f5] p-4">
                            <p className="text-xs font-medium text-[#44474c]">Batas Harian</p>
                            <p className="mt-2 text-base font-black text-[#041627]">Rp{formatRupiah(summary.dailyLimit)}</p>
                        </div>
                    </div>
                </motion.section>

                <motion.section {...cardMotion} animate={motionReady ? cardMotion.animate : { y: 22, scale: 0.98 }} transition={{ ...cardMotion.transition, delay: 0.08 }} className="mt-5 rounded-[18px] bg-white p-6 shadow-[0_14px_32px_rgba(4,22,39,0.08)] ring-1 ring-[#edf1f7] lg:mt-0 lg:p-8">
                    <h2 className="text-base font-black text-[#041627]">Alokasi Pengeluaran</h2>
                    <div className="mt-6 flex items-center gap-6">
                        <div className="grid size-28 shrink-0 place-items-center rounded-full" style={{ background: `conic-gradient(#0051d5 ${dominant.percent * 3.6}deg, #dbe1ff 0deg)` }}>
                            <div className="grid size-20 place-items-center rounded-full bg-white text-[#0051d5]">
                                <Icon name="loader" />
                            </div>
                        </div>
                        <p className="text-sm leading-6 text-[#191c1e]">
                            Kategori <span className="font-black">{dominant.name}</span> mendominasi pengeluaranmu bulan ini.
                        </p>
                    </div>
                    <div className="mt-6 space-y-4">
                        {visibleAllocations.map((item, index) => (
                            <div key={item.name}>
                                <div className="mb-1 flex items-center justify-between text-sm">
                                    <span>{item.name}</span>
                                    <span className="font-black">{item.percent}%</span>
                                </div>
                                <div className="h-2.5 overflow-hidden rounded-full bg-[#e0e3e5]">
                                    <motion.div className={`h-full rounded-full ${index === 2 ? "bg-[#18445b]" : "bg-[#0051d5]"}`} initial={false} animate={{ width: motionReady ? `${item.percent}%` : "8%" }} transition={{ duration: 0.8, ease: "easeOut", delay: 0.18 + index * 0.08 }} />
                                </div>
                            </div>
                        ))}
                    </div>
                </motion.section>

                <motion.section animate={motionReady ? { y: [0, -4, 0] } : { y: 18 }} transition={motionReady ? { duration: 5, repeat: Infinity, ease: "easeInOut" } : { duration: 0.45, ease: "easeOut" }} className="relative mt-5 overflow-hidden rounded-[18px] bg-[#132639] p-6 text-white shadow-[0_18px_38px_rgba(4,22,39,0.22)] lg:col-span-2 lg:mt-0 lg:p-8">
                    <div className="flex items-start gap-4">
                        <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-[#0051d5]">
                            <Icon name="trend" />
                        </span>
                        <div>
                            <h2 className="text-lg font-black">Analisis Anggaran Harian</h2>
                            <p className="mt-1 text-sm leading-6 text-white/65">
                                Rata-rata pengeluaranmu <span className="font-black text-white">Rp{formatRupiah(summary.dailyAverage)}/hari</span>, {summary.dailyAverage <= summary.dailyLimit ? "masih di bawah" : "sudah melewati"} batas harian Rp{formatRupiah(summary.dailyLimit)}.
                            </p>
                        </div>
                    </div>
                    <div className="mt-7">
                        <div className="relative h-2 rounded-full bg-white/25">
                            <motion.div className="h-full rounded-full bg-[#0051d5]" initial={false} animate={{ width: motionReady ? `${dailyPercent}%` : "8%" }} transition={{ duration: 0.8, ease: "easeOut" }} />
                            <span className="absolute -top-2 size-5 rounded-full border-4 border-[#132639] bg-[#0051d5]" style={{ left: `calc(${dailyPercent}% - 10px)` }} />
                        </div>
                        <div className="mt-3 flex items-center justify-between text-[11px] font-bold text-white/65">
                            <span>AWAL HARI</span>
                            <span>LIMIT: {formatRupiah(summary.dailyLimit / 1000)}K</span>
                        </div>
                    </div>
                </motion.section>

                <motion.section {...cardMotion} animate={motionReady ? cardMotion.animate : { y: 22, scale: 0.98 }} transition={{ ...cardMotion.transition, delay: 0.14 }} className="mt-7 lg:col-span-2 lg:mt-2">
                    <h2 className="mb-4 text-base font-black text-[#041627]">Peringatan & Saran</h2>
                    <div className="space-y-4 lg:grid lg:grid-cols-3 lg:gap-4 lg:space-y-0">
                        <AdviceCard tone="danger" icon="warning" title={`Peringatan ${dominant.name}`} text={`Pengeluaran ${dominant.name.toLowerCase()} mengambil ${dominant.percent}% dari transaksi bulan ini.`} />
                        <AdviceCard tone="neutral" icon="cup" title="Saran Efisiensi" text="Kurangi pengeluaran kecil berulang untuk menjaga limit harian tetap longgar." />
                        <AdviceCard tone="neutral" icon="calendar" title="Kontrol Harian" text={`Batasi pengeluaran harian maksimal Rp${formatRupiah(summary.dailyLimit)} untuk beberapa hari ke depan.`} />
                    </div>
                </motion.section>
            </section>

            <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-[#e8edf5] bg-white/95 px-6 py-2.5 backdrop-blur lg:bottom-6 lg:mx-auto lg:w-[520px] lg:rounded-full lg:border lg:shadow-[0_18px_42px_rgba(4,22,39,0.12)]">
                <div className="mx-auto grid max-w-[430px] grid-cols-3 lg:max-w-none">
                    <BottomNavItem href="/dashboard" icon="grid" label="Dashboard" />
                    <BottomNavItem href="/dashboard/tracker" icon="receipt" label="Tracker" />
                    <BottomNavItem active href="/dashboard/analysis" icon="user" label="Analysis" />
                </div>
            </nav>
        </main>
    );
}

function AdviceCard({ tone, icon, title, text }: { tone: "danger" | "neutral"; icon: string; title: string; text: string }) {
    return (
        <div className={`flex gap-4 rounded-[18px] p-5 shadow-[0_10px_24px_rgba(4,22,39,0.06)] ring-1 ${tone === "danger" ? "bg-[#ffe8e6] ring-[#ffcdc7]" : "bg-white ring-[#edf1f7]"}`}>
            <span className={`grid size-12 shrink-0 place-items-center rounded-full ${tone === "danger" ? "bg-[#ffd9d6] text-[#d91515]" : "bg-[#e8efff] text-[#0051d5]"}`}>
                <Icon name={icon} />
            </span>
            <div>
                <h3 className={`text-sm font-black ${tone === "danger" ? "text-[#b31515]" : "text-[#041627]"}`}>{title}</h3>
                <p className={`mt-1 text-sm leading-5 ${tone === "danger" ? "text-[#b31515]" : "text-[#44474c]"}`}>{text}</p>
            </div>
        </div>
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

    if (name === "loader") return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
            <path d="M12 4a8 8 0 1 1-7.2 4.5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
    );

    if (name === "trend") return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
            <path d="m4 10 5 5 4-4 7 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M18 9h2v7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
    );

    if (name === "warning") return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
            <path d="m12 4 9 16H3L12 4Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
            <path d="M12 10v4M12 17h.01" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
    );

    if (name === "cup") return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
            <path d="M6 7h10v6a5 5 0 0 1-10 0V7Z" stroke="currentColor" strokeWidth="2" />
            <path d="M16 9h2a2 2 0 0 1 0 4h-2M5 20h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
    );

    if (name === "calendar") return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
            <path d="M5 5h14v15H5V5Z" stroke="currentColor" strokeWidth="2" />
            <path d="M8 3v4M16 3v4M5 9h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <path d="M10 13h4v4h-4v-4Z" fill="currentColor" />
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

    return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
            <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" stroke="currentColor" strokeWidth="2" />
            <path d="M5 21a7 7 0 0 1 14 0" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
    );
}
