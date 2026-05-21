"use client";

import { sendResetPasswordEmail } from "@/services/auth/oauth";
import { motion } from "framer-motion";
import Link from "next/link";
import { FormEvent, useState } from "react";

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setErrorMessage("");
        setSuccessMessage("");

        try {
            setIsSubmitting(true);
            await sendResetPasswordEmail(email);
            setSuccessMessage("Link reset password sudah dikirim. Cek inbox atau folder spam email kamu.");
        } catch (error) {
            setErrorMessage(error instanceof Error ? error.message : "Gagal mengirim reset password.");
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <main className="min-h-screen overflow-hidden bg-[#f7f9fb] text-[#191c1e]">
            <div className="absolute inset-x-0 top-0 -z-10 h-[620px] bg-[radial-gradient(circle_at_82%_18%,rgba(49,107,243,0.18),transparent_32%),linear-gradient(180deg,#ffffff_0%,#f7f9fb_78%)]" />
            <section className="flex min-h-screen items-center justify-center px-5 py-6">
                <motion.div initial={{ y: 18, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="w-full max-w-[400px] rounded-2xl border border-[#b4c5ff] bg-white p-6 shadow-[0_18px_42px_rgba(4,22,39,0.08)]">
                    <div className="mx-auto grid size-14 place-items-center rounded-xl bg-[#041627] text-2xl font-bold text-white">H</div>
                    <h1 className="mt-4 text-center text-3xl font-semibold">Lupa Password</h1>
                    <p className="mt-2 text-center text-sm leading-6 text-[#6b7280]">Masukkan email akunmu, nanti kami kirim link untuk membuat password baru.</p>

                    <form onSubmit={handleSubmit} className="mt-6">
                        <label htmlFor="reset-email" className="mb-1 block text-sm font-medium text-[#191c1e]">Email</label>
                        <input id="reset-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="nama@email.com" className="w-full rounded-md border border-[#b4c5ff] bg-white p-2 text-base focus:outline-none focus:ring-1 focus:ring-blue-500" />
                        <button type="submit" disabled={isSubmitting} className="mt-4 w-full rounded-lg bg-[#041627] px-4 py-2 text-sm font-semibold text-white shadow-[0_8px_16px_rgba(4,22,39,0.14)] disabled:opacity-60">
                            {isSubmitting ? "Mengirim..." : "Kirim Link Reset"}
                        </button>
                    </form>

                    {errorMessage ? <p className="mt-4 rounded-lg border border-[#ffdad6] bg-[#fff5f3] px-3 py-2 text-center text-xs font-medium leading-5 text-[#93000a]">{errorMessage}</p> : null}
                    {successMessage ? <p className="mt-4 rounded-lg border border-[#99e6c8] bg-[#eefcf6] px-3 py-2 text-center text-xs font-medium leading-5 text-[#065f46]">{successMessage}</p> : null}

                    <p className="mt-4 text-center text-sm text-[#6b7280]">
                        Ingat password? <Link href="/auth/login" className="font-semibold text-[#0051d5] hover:underline">Login</Link>
                    </p>
                </motion.div>
            </section>
        </main>
    );
}
