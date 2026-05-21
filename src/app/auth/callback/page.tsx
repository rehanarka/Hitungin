"use client";

import { createClient } from "@/app/lib/supabase/client";
import { getBudgets } from "@/services/budget/budgets";
import { ensureOAuthProfile } from "@/services/auth/oauth";
import { motion } from "framer-motion";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

export default function AuthCallbackPage() {
    return (
        <Suspense fallback={<CallbackShell />}>
            <AuthCallbackContent />
        </Suspense>
    );
}

function AuthCallbackContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [errorMessage, setErrorMessage] = useState("");

    useEffect(() => {
        const timer = window.setTimeout(async () => {
            try {
                const supabase = createClient();
                const code = searchParams.get("code");
                const next = searchParams.get("next");
                const type = searchParams.get("type");

                if (code) {
                    await new Promise((resolve) => window.setTimeout(resolve, 300));

                    const { data: sessionData } = await supabase.auth.getSession();

                    if (!sessionData.session) {
                        const { error } = await supabase.auth.exchangeCodeForSession(code);
                        if (error) {
                            const { data: fallbackSession } = await supabase.auth.getSession();

                            if (!fallbackSession.session) {
                                throw new Error(
                                    error.message.includes("code verifier")
                                        ? "Sesi login Google tidak ditemukan. Coba login ulang dari browser yang sama."
                                        : error.message
                                );
                            }
                        }
                    }
                }

                if (type === "recovery" || next === "/auth/reset-password") {
                    router.replace("/auth/reset-password");
                    return;
                }

                const user = await ensureOAuthProfile();
                const { data: budgets } = await getBudgets(user.id);
                router.replace(budgets && budgets.length > 0 ? "/dashboard" : "/dashboard/create");
            } catch (error) {
                setErrorMessage(error instanceof Error ? error.message : "Autentikasi gagal.");
            }
        }, 0);

        return () => window.clearTimeout(timer);
    }, [router, searchParams]);

    return (
        <main className="grid min-h-screen place-items-center bg-[#f7f9fb] px-5 text-[#191c1e]">
            <motion.div initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="w-full max-w-[400px] rounded-3xl bg-white p-6 text-center shadow-[0_18px_42px_rgba(4,22,39,0.08)] ring-1 ring-[#edf1f7]">
                <div className="mx-auto grid size-14 place-items-center rounded-xl bg-[#041627] text-2xl font-black text-white">H</div>
                <h1 className="mt-4 text-2xl font-black text-[#041627]">Menghubungkan akun...</h1>
                <p className="mt-2 text-sm leading-6 text-[#74777d]">Tunggu sebentar, kami sedang menyiapkan sesi kamu.</p>
                {errorMessage ? (
                    <p className="mt-4 rounded-2xl border border-[#ffdad6] bg-[#fff5f3] px-4 py-3 text-sm font-semibold text-[#93000a]">{errorMessage}</p>
                ) : null}
            </motion.div>
        </main>
    );
}

function CallbackShell() {
    return (
        <main className="grid min-h-screen place-items-center bg-[#f7f9fb] px-5 text-[#191c1e]">
            <div className="w-full max-w-[400px] rounded-3xl bg-white p-6 text-center shadow-[0_18px_42px_rgba(4,22,39,0.08)] ring-1 ring-[#edf1f7]">
                <div className="mx-auto grid size-14 place-items-center rounded-xl bg-[#041627] text-2xl font-black text-white">H</div>
                <h1 className="mt-4 text-2xl font-black text-[#041627]">Menghubungkan akun...</h1>
            </div>
        </main>
    );
}
