"use client";

import { createClient } from "@/app/lib/supabase/client";
import { getProfile } from "@/services/profiles/profiles";
import { useEffect, useState } from "react";

export default function CreateDashboard() {
    const [nama, setNama] = useState("User");

    useEffect(() => {
        async function loadProfile() {
            const supabase = createClient();
            const { data: { user } } = await supabase.auth.getUser();

            if (!user) {
                return;
            }

            try {
                const profile = await getProfile(user.id);
                setNama(profile.full_name || "User");
            } catch {
                setNama(user.user_metadata.full_name || "User");
            }
        }

        loadProfile();
    }, []);

    return (
        <main className="min-h-screen bg-[#f7f9fb] px-5 py-6 text-[#191c1e]">
            <div className="absolute inset-x-0 top-0 -z-10 h-[460px] bg-[radial-gradient(circle_at_75%_10%,rgba(49,107,243,0.18),transparent_30%),linear-gradient(180deg,#ffffff_0%,#f7f9fb_88%)]" />

            <section className="mx-auto flex min-h-[calc(100vh-48px)] w-full max-w-[520px] flex-col justify-center">
                <div className="mb-6">
                    <div className="mb-3 flex items-center justify-between gap-4">
                        <p className="text-sm font-semibold text-[#0051d5]">
                            Langkah 1 dari 3
                        </p>
                        <p className="text-sm font-medium text-[#74777d]">
                            Atur saldo dan waktu
                        </p>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#e0e3e5]">
                        <div className="h-full rounded-full bg-[#316bf3] shadow-[0_0_18px_rgba(49,107,243,0.35)]" style={{ width: "33%" }} />
                    </div>
                </div>

                <div className="mb-6">
                    <div className="mb-4 inline-flex rounded-full border border-[#b4c5ff] bg-white px-3 py-1.5 text-xs font-semibold text-[#003ea8] shadow-[0_4px_8px_rgba(4,22,39,0.04)]">
                        Setup budget pertama
                    </div>
                    <h1 className="text-[32px] font-bold leading-10 tracking-[-0.02em] text-[#041627]">
                        Berapa anggaranmu?
                    </h1>
                    <p className="mt-3 text-sm leading-6 text-[#44474c]">
                        Tentukan jumlah uang yang ingin kamu kelola beserta rentang waktunya.
                    </p>
                </div>

                <div className="rounded-3xl border border-[#e0e3e5] bg-white p-5 shadow-[0_18px_42px_rgba(4,22,39,0.08)] sm:p-6">
                    <div className="rounded-2xl bg-[#eef3ff] p-4 ring-1 ring-[#dbe1ff]">
                        <p className="text-sm font-semibold leading-6 text-[#00174b]">
                            Halo, {nama}! Untuk memulai, kita akan atur dulu anggaran bulananmu.
                        </p>
                    </div>

                    <div className="mt-6">
                        <label htmlFor="budget" className="block text-sm font-semibold text-[#041627]">
                            Anggaran Bulanan
                        </label>
                        <div className="mt-2 flex items-center rounded-2xl border border-[#b4c5ff] bg-[#f7f9fb] px-4 py-3 transition focus-within:border-[#316bf3] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#dbe1ff]">
                            <span className="mr-3 text-sm font-bold text-[#0051d5]">Rp</span>
                            <input
                                type="number"
                                id="budget"
                                placeholder="2.500.000"
                                className="w-full bg-transparent text-2xl font-bold tabular-nums text-[#041627] outline-none placeholder:text-[#a1a8b3]"
                            />
                        </div>
                    </div>

                    <div className="mt-5 grid grid-cols-2 gap-3">
                        <div>
                            <label htmlFor="start-date" className="block text-sm font-semibold text-[#041627]">
                                Mulai
                            </label>
                            <input
                                type="date"
                                id="start-date"
                                className="mt-2 w-full rounded-xl border border-[#e0e3e5] bg-[#f7f9fb] px-3 py-2 text-sm font-medium text-[#44474c] outline-none focus:border-[#316bf3] focus:ring-2 focus:ring-[#dbe1ff]"
                            />
                        </div>
                        <div>
                            <label htmlFor="end-date" className="block text-sm font-semibold text-[#041627]">
                                Sampai
                            </label>
                            <input
                                type="date"
                                id="end-date"
                                className="mt-2 w-full rounded-xl border border-[#e0e3e5] bg-[#f7f9fb] px-3 py-2 text-sm font-medium text-[#44474c] outline-none focus:border-[#316bf3] focus:ring-2 focus:ring-[#dbe1ff]"
                            />
                        </div>
                    </div>

                    <button className="mt-6 w-full rounded-xl bg-[#041627] px-5 py-3 text-sm font-semibold text-white shadow-[0_12px_24px_rgba(4,22,39,0.16)] transition hover:-translate-y-0.5 hover:bg-[#1a2b3c]">
                        Lanjutkan
                    </button>
                </div>
            </section>
        </main>
    );
}
