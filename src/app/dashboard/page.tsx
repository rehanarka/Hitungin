"use client";

import { getDashboardData, updateDashboardBudget } from "@/services/dashboard/dashboard";
import { differenceInDays } from "date-fns";
import { motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useState } from "react";
import Header from "../components/header";

type DashboardData = {
    profile: {
        full_name: string | null;
    } | null;
    budget: {
        id: string;
        total_money: number;
        saving_target: number;
        start_date: string;
        end_date: string;
    } | null;
    expenses: {
        id: string;
        name: string;
        amount: number;
    }[];
    transactions: {
        amount: number;
    }[];
};

type EditExpense = {
    localId: number;
    name: string;
    amount: string;
};

const fadeUp = {
    initial: false,
    animate: { y: 0, scale: 1 },
    transition: { duration: 0.45, ease: "easeOut" as const },
};

export default function Dashboard() {
    const [data, setData] = useState<DashboardData | null>(null);
    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");
    const [motionReady, setMotionReady] = useState(false);
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [isSavingEdit, setIsSavingEdit] = useState(false);
    const [editTotalMoney, setEditTotalMoney] = useState("");
    const [editSavingTarget, setEditSavingTarget] = useState("");
    const [editStartDate, setEditStartDate] = useState("");
    const [editEndDate, setEditEndDate] = useState("");
    const [editExpenses, setEditExpenses] = useState<EditExpense[]>([]);

    const totalExpenses = data?.expenses.reduce((total, expense) => total + expense.amount, 0) || 0;
    const totalTransactions = data?.transactions.reduce((total, transaction) => total + transaction.amount, 0) || 0;
    const savingTarget = data?.budget?.saving_target || 0;
    const remainingMoney = data?.budget ? data.budget.total_money - totalExpenses - savingTarget - totalTransactions : 0;
    const totalDays = data?.budget ? Math.max(1, differenceInDays(new Date(data.budget.end_date), new Date(data.budget.start_date)) + 1) : 1;
    const remainingDays = data?.budget ? Math.max(0, differenceInDays(new Date(data.budget.end_date), new Date())) : 0;
    const elapsedDays = data?.budget ? Math.min(totalDays, Math.max(0, totalDays - remainingDays)) : 0;
    const progressPercent = Math.min(100, Math.max(6, (elapsedDays / totalDays) * 100));
    const dailyLimit = Math.max(0, Math.floor(remainingMoney / Math.max(1, remainingDays || totalDays) / 1000) * 1000);
    const topExpenses = data?.expenses.slice(0, 3) || [];
    
    async function loadDashboard() {
        try {
            const dashboardData = await getDashboardData();
            setData(dashboardData);
        } catch (error) {
            setErrorMessage(error instanceof Error ? error.message : "Gagal memuat dashboard.");
        }
    }

    useEffect(() => {
        const timer = window.setTimeout(() => {
            void loadDashboard();
        }, 0);
        return () => window.clearTimeout(timer);
    }, []);

    useEffect(() => {
        const timer = window.setTimeout(() => setMotionReady(true), 80);
        return () => window.clearTimeout(timer);
    }, []);

    const formatrupiah = (number: number) => {
        return new Intl.NumberFormat("id-ID").format(number || 0);
    }

    const expenseIcon = (name: string): IconName => {
        const lowerName = name.toLowerCase();

        if (lowerName.includes("kos") || lowerName.includes("rumah")) return "home";
        if (lowerName.includes("makan") || lowerName.includes("jajan")) return "food";
        if (lowerName.includes("cicil") || lowerName.includes("kredit")) return "card";
        return "wallet";
    };

    const fixedItems = [
        ...topExpenses.map((expense) => ({
            name: expense.name,
            amount: expense.amount,
            description: "Pengeluaran tetap",
            icon: expenseIcon(expense.name),
        })),
        ...(savingTarget ? [{
            name: "Tabungan",
            amount: savingTarget,
            description: "Target bulan ini",
            icon: "saving" as IconName,
        }] : []),
    ];

    function openEditModal() {
        if (!data?.budget) {
            setErrorMessage("Budget belum tersedia untuk diedit.");
            return;
        }

        setEditTotalMoney(String(data.budget.total_money || ""));
        setEditSavingTarget(String(data.budget.saving_target || 0));
        setEditStartDate(data.budget.start_date || "");
        setEditEndDate(data.budget.end_date || "");
        setEditExpenses(
            data.expenses.map((expense, index) => ({
                localId: Date.now() + index,
                name: expense.name,
                amount: String(expense.amount),
            }))
        );
        setIsEditOpen(true);
    }

    function addEditExpense() {
        setEditExpenses((current) => [
            ...current,
            {
                localId: Date.now(),
                name: "",
                amount: "",
            },
        ]);
    }

    function updateEditExpense(localId: number, field: "name" | "amount", value: string) {
        setEditExpenses((current) => current.map((expense) => (
            expense.localId === localId ? { ...expense, [field]: value } : expense
        )));
    }

    function removeEditExpense(localId: number) {
        setEditExpenses((current) => current.filter((expense) => expense.localId !== localId));
    }

    async function handleSaveEdit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setErrorMessage("");
        setSuccessMessage("");

        if (!data?.budget) {
            setErrorMessage("Budget belum tersedia untuk diedit.");
            return;
        }

        const totalMoney = Number(editTotalMoney);
        const saving = Number(editSavingTarget || 0);

        if (!totalMoney || !editStartDate || !editEndDate) {
            setErrorMessage("Total uang, tanggal mulai, dan tanggal selesai harus diisi.");
            return;
        }

        try {
            setIsSavingEdit(true);
            await updateDashboardBudget({
                budget_id: data.budget.id,
                total_money: totalMoney,
                saving_target: saving,
                start_date: editStartDate,
                end_date: editEndDate,
                expenses: editExpenses.map((expense) => ({
                    name: expense.name,
                    amount: Number(expense.amount || 0),
                })),
            });
            setSuccessMessage("Budget berhasil diperbarui.");
            setIsEditOpen(false);
            await loadDashboard();
        } catch (error) {
            setErrorMessage(error instanceof Error ? error.message : "Gagal menyimpan perubahan budget.");
        } finally {
            setIsSavingEdit(false);
        }
    }

    return (
        <main className="min-h-screen bg-[#f7f9fb] text-[#191c1e]">
            <Header />
            <motion.section
                className="mx-auto max-w-[430px] px-3 pb-24 pt-3 lg:grid lg:max-w-6xl lg:grid-cols-[minmax(0,1.08fr)_minmax(360px,0.92fr)] lg:gap-5 lg:px-8 lg:pb-32 lg:pt-8"
            >
                {errorMessage ? (
                    <motion.p {...fadeUp} animate={motionReady ? fadeUp.animate : { y: 14, scale: 0.98 }} className="mb-4 rounded-2xl border border-[#ffdad6] bg-[#fff5f3] px-4 py-3 text-sm font-semibold text-[#93000a] shadow-sm lg:col-span-2 lg:mb-0">
                        {errorMessage}
                    </motion.p>
                ) : null}
                {successMessage ? (
                    <motion.p {...fadeUp} animate={motionReady ? fadeUp.animate : { y: 14, scale: 0.98 }} className="mb-4 rounded-2xl border border-[#b8e6c9] bg-[#effcf4] px-4 py-3 text-sm font-semibold text-[#126b35] shadow-sm lg:col-span-2 lg:mb-0">
                        {successMessage}
                    </motion.p>
                ) : null}

                <motion.div {...fadeUp} animate={motionReady ? fadeUp.animate : { y: 22, scale: 0.98 }} transition={{ ...fadeUp.transition, delay: 0.05 }} className="rounded-[26px] border border-white bg-white p-5 shadow-[0_16px_34px_rgba(4,22,39,0.08)] lg:min-h-[242px] lg:p-7">
                    <div className="flex items-center justify-between">
                        <p className="text-[11px] font-medium text-[#74777d] lg:text-sm">Sisa Uang</p>
                        <button type="button" onClick={openEditModal} className="rounded-full bg-[#eef3ff] px-3 py-1 text-[11px] font-extrabold text-[#0051d5] transition hover:bg-[#dbe1ff]">
                            Edit
                        </button>
                    </div>
                    <div className="mt-1 flex items-end gap-2">
                        <span className="pb-1 text-xl font-extrabold text-[#8ab0f4] lg:text-3xl">Rp</span>
                        <motion.p className="text-[34px] font-black leading-none tracking-[-0.01em] text-[#0051d5] lg:text-6xl" initial={false} animate={{ x: 0 }} transition={{ duration: 0.45, delay: 0.28 }}>
                            {formatrupiah(remainingMoney)}
                        </motion.p>
                    </div>
                    <div className="mt-5 flex items-end justify-between lg:mt-10">
                        <div>
                            <p className="text-[11px] font-semibold text-[#191c1e] lg:text-sm">Total Uang</p>
                            <p className="text-xl font-black tracking-[-0.01em] text-[#041627] lg:text-3xl">
                                Rp{formatrupiah(data?.budget?.total_money || 0)}
                            </p>
                        </div>
                        <span className="rounded-full bg-[#e9ecff] px-4 py-1.5 text-[11px] font-extrabold text-[#316bf3]">
                            Aktif
                        </span>
                    </div> 
                </motion.div>

                <motion.div {...fadeUp} animate={motionReady ? { y: [0, -4, 0], scale: 1 } : { y: 22, scale: 0.98 }} transition={motionReady ? { duration: 5, repeat: Infinity, ease: "easeInOut" } : { ...fadeUp.transition, delay: 0.12 }} className="relative mt-4 overflow-hidden rounded-[22px] bg-gradient-to-br from-[#316bf3] via-[#2163f4] to-[#0051d5] p-5 text-white shadow-[0_18px_34px_rgba(0,81,213,0.28)] lg:mt-0 lg:min-h-[242px] lg:p-7">
                    <motion.div className="absolute -right-4 top-4 h-16 w-20 rounded-2xl bg-white/10 lg:h-28 lg:w-36" animate={{ x: [0, -6, 0], opacity: [0.75, 1, 0.75] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }} />
                    <motion.div className="absolute right-4 top-6 size-9 rounded-full bg-white/15 lg:right-10 lg:top-10 lg:size-16" animate={{ scale: [1, 1.12, 1] }} transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }} />
                    <div className="relative">
                        <div className="flex items-center gap-2">
                            <span className="grid size-5 place-items-center rounded-full border border-white/80">
                                <Icon name="clock" />
                            </span>
                            <p className="text-[12px] font-black uppercase tracking-[0.02em] lg:text-sm">Batas Pengeluaran Harian</p>
                        </div>
                        <p className="mt-3 text-[28px] font-black leading-none lg:mt-5 lg:text-5xl">Rp{formatrupiah(dailyLimit)}</p>
                        <p className="mt-3 max-w-[280px] text-[13px] font-semibold leading-relaxed text-white/90 lg:mt-5 lg:max-w-[360px] lg:text-base">
                            Jaga ritme pengeluaranmu agar aman sampai akhir bulan.
                        </p>
                    </div>
                </motion.div>

                <motion.div {...fadeUp} animate={motionReady ? { y: [0, -3, 0], scale: 1 } : { y: 22, scale: 0.98 }} transition={motionReady ? { duration: 5.5, repeat: Infinity, ease: "easeInOut", delay: 0.35 } : { ...fadeUp.transition, delay: 0.19 }} className="mt-4 rounded-[20px] bg-[#dbe1ff] p-4 shadow-[0_12px_26px_rgba(49,107,243,0.14)] lg:mt-0 lg:min-h-[178px] lg:p-6">
                    <div className="flex gap-3">
                        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#316bf3] text-white shadow-[0_10px_20px_rgba(49,107,243,0.26)] lg:size-14">
                            <Icon name="bulb" />
                        </span>
                        <div>
                            <h2 className="text-xl font-black tracking-[-0.01em] text-[#041627] lg:text-2xl">Insight Menabung</h2>
                            <p className="mt-1 text-[13px] font-semibold leading-relaxed text-[#041627] lg:mt-2 lg:text-sm">
                                Target tabungan <span className="text-[#0051d5]">Rp{formatrupiah(savingTarget)}</span> sudah dihitung, batas harianmu menjadi <span className="text-[#0051d5]">Rp{formatrupiah(dailyLimit)}</span>.
                            </p>
                            <Link href="/dashboard/create/tabungan" className="mt-1 inline-flex text-[13px] font-extrabold text-[#041627]">
                                Sesuaikan Target -&gt;
                            </Link>
                            <button type="button" onClick={openEditModal} className="ml-3 mt-1 inline-flex text-[13px] font-extrabold text-[#0051d5]">
                                Edit
                            </button>
                        </div>
                    </div>
                </motion.div>

                <motion.section {...fadeUp} animate={motionReady ? fadeUp.animate : { y: 22, scale: 0.98 }} transition={{ ...fadeUp.transition, delay: 0.26 }} className="mt-5 lg:mt-0 lg:rounded-[20px] lg:border lg:border-white lg:bg-white lg:p-6 lg:shadow-[0_16px_34px_rgba(4,22,39,0.07)]">
                    <div className="flex items-end justify-between">
                        <h2 className="text-xl font-black tracking-[-0.01em] text-[#041627] lg:text-2xl">Sisa Hari Bulan Ini</h2>
                        <p className="text-[12px] font-bold text-[#041627] lg:text-sm">{remainingDays} Hari Lagi</p>
                    </div>
                    <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-[#e2e8f5]">
                        <motion.div className="h-full rounded-full bg-[#0051d5]" style={{ width: `${progressPercent}%` }} initial={false} animate={{ width: motionReady ? `${progressPercent}%` : "6%" }} transition={{ duration: 0.8, ease: "easeOut", delay: 0.35 }} />
                    </div>
                    <p className="mt-2 text-right text-[11px] font-semibold text-[#74777d]">Gajian dalam {remainingDays} hari</p>
                </motion.section>

                <motion.section {...fadeUp} animate={motionReady ? fadeUp.animate : { y: 22, scale: 0.98 }} transition={{ ...fadeUp.transition, delay: 0.33 }} className="mt-5 lg:col-span-2 lg:mt-0">
                    <div className="mb-3 flex items-center justify-between">
                        <h2 className="text-xl font-black tracking-[-0.01em] text-[#041627] lg:text-2xl">Pengeluaran Tetap</h2>
                        <button type="button" onClick={openEditModal} className="text-[12px] font-extrabold text-[#0051d5]">Edit Semua</button>
                    </div>
                    <div className="space-y-3 lg:grid lg:grid-cols-2 lg:gap-3 lg:space-y-0 xl:grid-cols-4">
                        {fixedItems.length ? fixedItems.map((expense) => (
                            <motion.div key={`${expense.name}-${expense.amount}`} className="flex items-center justify-between rounded-[18px] bg-white/80 p-4 shadow-[0_10px_24px_rgba(4,22,39,0.06)] ring-1 ring-[#edf1f7] lg:min-h-[92px] lg:bg-white" initial={false} animate={motionReady ? { y: 0 } : { y: 12 }} transition={{ duration: 0.35, ease: "easeOut" }} whileHover={{ y: -2 }}>
                                <div className="flex items-center gap-3">
                                    <span className="grid size-11 place-items-center rounded-2xl bg-[#eef4ff] text-[#0051d5]">
                                        <Icon name={expense.icon} />
                                    </span>
                                    <div>
                                        <p className="text-[14px] font-extrabold text-[#041627]">{expense.name}</p>
                                        <p className="text-[10px] font-semibold text-[#74777d]">{expense.description}</p>
                                    </div>
                                </div>
                                <p className="text-[13px] font-bold text-[#041627]">Rp{formatrupiah(expense.amount)}</p>
                            </motion.div>
                        )) : (
                            <div className="rounded-[18px] bg-white p-4 text-sm font-semibold text-[#74777d] shadow-sm ring-1 ring-[#edf1f7]">
                                Belum ada pengeluaran tetap.
                            </div>
                        )}
                    </div>
                </motion.section>
            </motion.section>
            {isEditOpen ? (
                <div className="fixed inset-0 z-40 grid place-items-end bg-[#041627]/35 px-3 py-4 backdrop-blur-sm lg:place-items-center">
                    <motion.form onSubmit={handleSaveEdit} initial={{ y: 24, scale: 0.98 }} animate={{ y: 0, scale: 1 }} className="scrollbar-hidden max-h-[92vh] w-full max-w-[430px] overflow-y-auto rounded-[26px] bg-white p-5 shadow-[0_24px_60px_rgba(4,22,39,0.22)] lg:max-w-[620px] lg:p-6">
                        <div className="mb-5 flex items-start justify-between gap-4">
                            <div>
                                <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#0051d5]">Edit budget</p>
                                <h2 className="mt-1 text-2xl font-black text-[#041627]">Perbaiki Data Budget</h2>
                                <p className="mt-1 text-sm font-medium text-[#74777d]">Ubah total uang, tanggal, target tabungan, atau pengeluaran tetap.</p>
                            </div>
                            <button type="button" onClick={() => setIsEditOpen(false)} className="grid size-10 shrink-0 place-items-center rounded-full bg-[#f0f4f9] text-xl font-bold text-[#041627]">x</button>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label htmlFor="edit-total-money" className="text-sm font-bold text-[#041627]">Total Uang</label>
                                <div className="mt-2 flex items-center rounded-2xl border border-[#b4c5ff] bg-[#f7f9fb] px-4 py-3 focus-within:border-[#316bf3] focus-within:ring-2 focus-within:ring-[#dbe1ff]">
                                    <span className="mr-2 text-xs font-black text-[#0051d5]">Rp</span>
                                    <input id="edit-total-money" type="number" value={editTotalMoney} onChange={(event) => setEditTotalMoney(event.target.value)} className="w-full bg-transparent text-lg font-black outline-none" />
                                </div>
                            </div>

                            <div className="grid gap-3 sm:grid-cols-2">
                                <div>
                                    <label htmlFor="edit-start-date" className="text-sm font-bold text-[#041627]">Mulai</label>
                                    <input id="edit-start-date" type="date" value={editStartDate} onChange={(event) => setEditStartDate(event.target.value)} className="mt-2 w-full rounded-2xl border border-[#e0e3e5] bg-[#f7f9fb] px-4 py-3 text-sm font-semibold outline-none focus:border-[#316bf3] focus:ring-2 focus:ring-[#dbe1ff]" />
                                </div>
                                <div>
                                    <label htmlFor="edit-end-date" className="text-sm font-bold text-[#041627]">Sampai</label>
                                    <input id="edit-end-date" type="date" value={editEndDate} onChange={(event) => setEditEndDate(event.target.value)} className="mt-2 w-full rounded-2xl border border-[#e0e3e5] bg-[#f7f9fb] px-4 py-3 text-sm font-semibold outline-none focus:border-[#316bf3] focus:ring-2 focus:ring-[#dbe1ff]" />
                                </div>
                            </div>

                            <div>
                                <label htmlFor="edit-saving" className="text-sm font-bold text-[#041627]">Target Tabungan</label>
                                <div className="mt-2 flex items-center rounded-2xl border border-[#e0e3e5] bg-[#f7f9fb] px-4 py-3 focus-within:border-[#316bf3] focus-within:ring-2 focus-within:ring-[#dbe1ff]">
                                    <span className="mr-2 text-xs font-black text-[#0051d5]">Rp</span>
                                    <input id="edit-saving" type="number" value={editSavingTarget} onChange={(event) => setEditSavingTarget(event.target.value)} className="w-full bg-transparent text-sm font-bold outline-none" />
                                </div>
                            </div>

                            <div className="rounded-2xl border border-[#edf1f7] bg-[#f7f9fb] p-4">
                                <div className="mb-3 flex items-center justify-between">
                                    <p className="text-sm font-black text-[#041627]">Pengeluaran Tetap</p>
                                    <button type="button" onClick={addEditExpense} className="rounded-full bg-[#dbe1ff] px-3 py-1.5 text-xs font-extrabold text-[#0051d5]">Tambah</button>
                                </div>
                                <div className="space-y-3">
                                    {editExpenses.map((expense) => (
                                        <div key={expense.localId} className="grid gap-2 rounded-2xl bg-white p-3 shadow-sm sm:grid-cols-[1fr_150px_auto]">
                                            <input value={expense.name} onChange={(event) => updateEditExpense(expense.localId, "name", event.target.value)} placeholder="Nama pengeluaran" className="rounded-xl border border-[#e0e3e5] bg-[#f7f9fb] px-3 py-2 text-sm font-semibold outline-none focus:border-[#316bf3]" />
                                            <input type="number" value={expense.amount} onChange={(event) => updateEditExpense(expense.localId, "amount", event.target.value)} placeholder="Nominal" className="rounded-xl border border-[#e0e3e5] bg-[#f7f9fb] px-3 py-2 text-sm font-semibold outline-none focus:border-[#316bf3]" />
                                            <button type="button" onClick={() => removeEditExpense(expense.localId)} className="rounded-xl px-3 py-2 text-xs font-bold text-[#93000a] hover:bg-[#ffdad6]">Hapus</button>
                                        </div>
                                    ))}
                                    {editExpenses.length === 0 ? (
                                        <p className="rounded-2xl border border-dashed border-[#b4c5ff] bg-white p-4 text-center text-sm font-semibold text-[#74777d]">Belum ada pengeluaran tetap.</p>
                                    ) : null}
                                </div>
                            </div>
                        </div>

                        <button type="submit" disabled={isSavingEdit} className="mt-6 w-full rounded-2xl bg-[#041627] px-5 py-3 text-sm font-bold text-white shadow-[0_14px_28px_rgba(4,22,39,0.18)] disabled:opacity-60">
                            {isSavingEdit ? "Menyimpan..." : "Simpan Perubahan"}
                        </button>
                    </motion.form>
                </div>
            ) : null}
            <motion.nav className="fixed inset-x-0 bottom-0 z-30 border-t border-[#e8edf5] bg-white/95 px-6 py-2.5 backdrop-blur lg:bottom-6 lg:mx-auto lg:w-[520px] lg:rounded-full lg:border lg:shadow-[0_18px_42px_rgba(4,22,39,0.12)]" initial={false} animate={motionReady ? { y: 0 } : { y: 64 }} transition={{ duration: 0.45, ease: "easeOut", delay: 0.45 }}>
                <div className="mx-auto grid max-w-[430px] grid-cols-3 lg:max-w-none">
                    <BottomNavItem active href="/dashboard" icon="grid" label="Dashboard" />
                    <BottomNavItem href="/dashboard/tracker" icon="receipt" label="Tracker" />
                    <BottomNavItem href="/dashboard/analysis" icon="user" label="Analysis" />
                </div>
            </motion.nav>
        </main>
    )
}

function BottomNavItem({ active, href, icon, label }: { active?: boolean; href: string; icon: IconName; label: string }) {
    return (
        <Link href={href} className={`flex flex-col items-center gap-1 text-[10px] font-extrabold ${active ? "text-[#0051d5]" : "text-[#041627]"}`}>
            <Icon name={icon} />
            <span>{label}</span>
        </Link>
    );
}

type IconName = "clock" | "bulb" | "home" | "food" | "card" | "wallet" | "saving" | "grid" | "receipt" | "user";

function Icon({ name }: { name: IconName }) {
    const className = "size-5";

    if (name === "clock") return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
            <path d="M12 7v5l3 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" stroke="currentColor" strokeWidth="2" />
        </svg>
    );

    if (name === "bulb") return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
            <path d="M9 18h6M10 22h4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <path d="M8 14c-1.2-1-2-2.7-2-4.4A6 6 0 0 1 12 4a6 6 0 0 1 6 5.6c0 1.7-.8 3.4-2 4.4-.8.7-1 1.3-1 2H9c0-.7-.2-1.3-1-2Z" fill="currentColor" />
        </svg>
    );

    if (name === "home") return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
            <path d="m4 11 8-7 8 7v8a1 1 0 0 1-1 1h-5v-5h-4v5H5a1 1 0 0 1-1-1v-8Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
        </svg>
    );

    if (name === "food") return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
            <path d="M6 3v8M10 3v8M6 7h4M8 11v10M17 3v18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <path d="M17 3c2 1.4 3 3.3 3 5.5S19 12 17 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
    );

    if (name === "card") return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
            <path d="M4 7h16v10H4V7Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
            <path d="M4 10h16M7 15h4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
    );

    if (name === "saving") return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
            <path d="M5 10.5C5 7.5 7.7 5 11 5h4.5A3.5 3.5 0 0 1 19 8.5V9h1a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1.2a5.8 5.8 0 0 1-1.6 2.5V20h-3v-2H10v2H7v-3.2a6 6 0 0 1-2-4.5v-1.8Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
            <path d="M10 8h4M16.5 10.5h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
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
