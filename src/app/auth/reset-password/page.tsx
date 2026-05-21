"use client";

import { updateCurrentUserPassword } from "@/services/auth/oauth";
import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

export default function ResetPasswordPage() {
    const router = useRouter();
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setErrorMessage("");
        setSuccessMessage("");

        if (!password || !confirmPassword) {
            setErrorMessage("Password baru dan konfirmasi harus diisi.");
            return;
        }

        if (password !== confirmPassword) {
            setErrorMessage("Password dan konfirmasi password tidak cocok.");
            return;
        }

        try {
            setIsSubmitting(true);
            await updateCurrentUserPassword(password);
            setSuccessMessage("Password berhasil diubah. Silakan login ulang.");
            window.setTimeout(() => router.push("/auth/login"), 1200);
        } catch (error) {
            setErrorMessage(error instanceof Error ? error.message : "Gagal mengubah password.");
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
                    <h1 className="mt-4 text-center text-3xl font-semibold">Password Baru</h1>
                    <p className="mt-2 text-center text-sm leading-6 text-[#6b7280]">Buat password baru untuk akun Hitungin kamu.</p>

                    <form onSubmit={handleSubmit} className="mt-6">
                        <label htmlFor="new-password" className="mb-1 block text-sm font-medium text-[#191c1e]">Password Baru</label>
                        <input id="new-password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Masukkan password baru" className="w-full rounded-md border border-[#b4c5ff] bg-white p-2 text-base focus:outline-none focus:ring-1 focus:ring-blue-500" />
                        <label htmlFor="confirm-new-password" className="mb-1 mt-3 block text-sm font-medium text-[#191c1e]">Konfirmasi Password</label>
                        <input id="confirm-new-password" type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} placeholder="Ulangi password baru" className="w-full rounded-md border border-[#b4c5ff] bg-white p-2 text-base focus:outline-none focus:ring-1 focus:ring-blue-500" />
                        <button type="submit" disabled={isSubmitting} className="mt-4 w-full rounded-lg bg-[#041627] px-4 py-2 text-sm font-semibold text-white shadow-[0_8px_16px_rgba(4,22,39,0.14)] disabled:opacity-60">
                            {isSubmitting ? "Menyimpan..." : "Simpan Password Baru"}
                        </button>
                    </form>

                    {errorMessage ? <p className="mt-4 rounded-lg border border-[#ffdad6] bg-[#fff5f3] px-3 py-2 text-center text-xs font-medium leading-5 text-[#93000a]">{errorMessage}</p> : null}
                    {successMessage ? <p className="mt-4 rounded-lg border border-[#99e6c8] bg-[#eefcf6] px-3 py-2 text-center text-xs font-medium leading-5 text-[#065f46]">{successMessage}</p> : null}

                    <p className="mt-4 text-center text-sm text-[#6b7280]">
                        Kembali ke <Link href="/auth/login" className="font-semibold text-[#0051d5] hover:underline">Login</Link>
                    </p>
                </motion.div>
            </section>
        </main>
    );
}
