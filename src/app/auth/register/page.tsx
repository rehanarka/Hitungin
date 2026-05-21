"use client";
import { register } from "@/services/auth/register";
import { loginWithGoogle } from "@/services/auth/oauth";
import { motion } from "framer-motion";
import Link from "next/link";
import { FormEvent, KeyboardEvent, useState } from "react";

function GoogleIcon() {
    return (
        <svg aria-hidden="true" className="size-5" viewBox="0 0 24 24">
            <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09Z"
            />
            <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23Z"
            />
            <path
                fill="#FBBC05"
                d="M5.84 14.1A6.6 6.6 0 0 1 5.5 12c0-.73.12-1.43.34-2.1V7.06H2.18A10.93 10.93 0 0 0 1 12c0 1.77.42 3.45 1.18 4.94l3.66-2.84Z"
            />
            <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06L5.84 9.9C6.71 7.31 9.14 5.38 12 5.38Z"
            />
        </svg>
    );
}

const fadeUp = {
    hidden: { opacity: 0, y: 18 },
    show: { opacity: 1, y: 0 },
};

export default function Register() {
    const [isEmail, setIsEmail] = useState("");
    const [isPassword, setIsPassword] = useState("");
    const [isNama, setIsNama] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");
    const [isConfirmPassword, setIsConfirmPassword] = useState("");
    const [isGoogleLoading, setIsGoogleLoading] = useState(false);
    
    async function handleRegister(event?: FormEvent<HTMLFormElement>) {
        event?.preventDefault();
        try{
            setErrorMessage("");
            setSuccessMessage("");
            if (!isEmail || !isPassword || !isNama || !isConfirmPassword){
                setErrorMessage("Input tidak boleh kosong.")
                return;
            }
            if (isPassword !== isConfirmPassword) {
                setErrorMessage("Password dan konfirmasi password tidak cocok.");
                return;
            }

            await register(isEmail, isPassword, isNama);
            setSuccessMessage("Permintaan daftar berhasil diproses. Jika email belum terdaftar, cek inbox untuk verifikasi akun.");
        }
        catch (error) { if (error instanceof Error) {
                setErrorMessage(error.message);
            } else {
                setErrorMessage("Pendaftaran gagal. Terjadi kesalahan yang tidak terduga.");
            }
        }
    }

    function handleRegisterKeyDown(event: KeyboardEvent<HTMLInputElement>) {
        if (event.key === "Enter") {
            event.preventDefault();
            void handleRegister();
        }
    }

    async function handleGoogleRegister() {
        try {
            setIsGoogleLoading(true);
            setErrorMessage("");
            setSuccessMessage("");
            await loginWithGoogle();
        } catch (error) {
            setErrorMessage(error instanceof Error ? error.message : "Daftar Google gagal.");
            setIsGoogleLoading(false);
        }
    }
    return (
        <main className="min-h-screen overflow-hidden bg-[#f7f9fb] text-[#191c1e]">
            <div className="absolute inset-x-0 top-0 -z-10 h-[620px] bg-[radial-gradient(circle_at_82%_18%,rgba(49,107,243,0.18),transparent_32%),linear-gradient(180deg,#ffffff_0%,#f7f9fb_78%)]" />
            <section className="flex min-h-screen items-center justify-center px-5 py-6">
                <motion.div className="w-full max-w-[400px]" initial="hidden" animate="show" transition={{ staggerChildren: 0.08 }}>
                <motion.div className="flex justify-center" variants={fadeUp} transition={{ duration: 0.5, ease: "easeOut" }}>
                    <p className="grid size-14 place-items-center rounded-xl bg-[#041627] text-2xl font-bold text-white shadow-[0_10px_20px_rgba(4,22,39,0.18)]">
                        H
                    </p>
                </motion.div>
                <motion.h1 className="mt-2 text-center text-3xl font-semibold" variants={fadeUp} transition={{ duration: 0.5, ease: "easeOut" }}>Hitungin</motion.h1>
                <motion.p className="mt-2 text-center text-[#6b7280]" variants={fadeUp} transition={{ duration: 0.5, ease: "easeOut" }}>
                    Buat akun untuk mulai mengatur uang harianmu.
                </motion.p>

                <motion.div className="mt-6 rounded-2xl border border-[#b4c5ff] bg-white p-5 shadow-[0_18px_42px_rgba(4,22,39,0.08),inset_0_1px_0_rgba(255,255,255,0.7)] sm:p-6" variants={fadeUp} transition={{ duration: 0.55, ease: "easeOut" }}>
                    <motion.button
                        type="button"
                        onClick={handleGoogleRegister}
                        disabled={isGoogleLoading}
                        className="flex w-full items-center justify-center gap-3 rounded-lg border border-[#e0e3e5] bg-white px-4 py-2.5 text-sm font-semibold text-[#191c1e] shadow-[0_4px_12px_rgba(4,22,39,0.04)] transition hover:-translate-y-0.5 hover:border-[#b4c5ff] hover:bg-[#f7f9fb]"
                        whileHover={{ y: -2, scale: 1.01 }}
                        whileTap={{ scale: 0.98 }}
                    >
                        <GoogleIcon />
                        {isGoogleLoading ? "Menghubungkan..." : "Daftar dengan Google"}
                    </motion.button>

                    <div className="my-4 flex items-center gap-3">
                        <div className="h-px flex-1 bg-[#e0e3e5]" />
                        <span className="text-xs font-medium text-[#74777d]">
                            atau daftar dengan email
                        </span>
                        <div className="h-px flex-1 bg-[#e0e3e5]" />
                    </div>

                    <form onSubmit={handleRegister}>
                        <label htmlFor="name" className="mb-1 block text-sm font-medium text-[#191c1e]">
                            Nama
                        </label>
                        <input
                            type="text"
                            placeholder="Masukkan nama"
                            id="name"
                            onChange={(e) => setIsNama(e.target.value)}
                            onKeyDown={handleRegisterKeyDown}
                            className="w-full rounded-md border border-[#b4c5ff] bg-white p-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />

                        <label htmlFor="email" className="mb-1 mt-3 block text-sm font-medium text-[#191c1e]">
                            Email
                        </label>
                        <input
                            type="email"
                            placeholder="Masukkan email"
                            id="email"
                            onChange={(e) => setIsEmail(e.target.value)}
                            onKeyDown={handleRegisterKeyDown}
                            className="w-full rounded-md border border-[#b4c5ff] bg-white p-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />

                        <label htmlFor="password" className="mb-1 mt-3 block text-sm font-medium text-[#191c1e]">
                            Password
                        </label>
                        <input
                            type="password"
                            id="password"
                            onChange={(e) => setIsPassword(e.target.value)}
                            onKeyDown={handleRegisterKeyDown}
                            placeholder="Masukkan password"
                            className="w-full rounded-md border border-[#b4c5ff] bg-white p-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />

                        <label htmlFor="confirm-password" className="mb-1 mt-3 block text-sm font-medium text-[#191c1e]">
                            Konfirmasi Password
                        </label>
                        <input
                            type="password"
                            id="confirm-password"
                            onChange={(e) => setIsConfirmPassword(e.target.value)}
                            onKeyDown={handleRegisterKeyDown}
                            placeholder="Ulangi password"
                            className="w-full rounded-md border border-[#b4c5ff] bg-white p-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />

                        <motion.button type="submit" className="mt-4 w-full rounded-lg bg-[#041627] px-4 py-2 text-sm font-semibold text-white shadow-[0_8px_16px_rgba(4,22,39,0.14)] transition hover:cursor-pointer hover:bg-[#1a2b3c]" whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                            Daftar
                        </motion.button>
                    </form>

                    {errorMessage ? (
                        <motion.div className="flex justify-center" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                            <p className="mt-4 w-fit rounded-lg border border-[#ffdad6] bg-[#fff5f3] px-3 py-2 text-center text-xs font-medium leading-5 text-[#93000a]">
                                {errorMessage}
                            </p>
                        </motion.div>
                    ) : null}

                    {successMessage ? (
                        <motion.div className="flex justify-center" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                            <p className="mt-4 w-fit rounded-lg border border-[#99e6c8] bg-[#eefcf6] px-3 py-2 text-center text-xs font-medium leading-5 text-[#065f46]">
                                {successMessage}
                            </p>
                        </motion.div>
                    ) : null}

                    <p className="mt-4 text-center text-sm text-[#6b7280]">
                        Sudah punya akun?{" "}
                        <Link href="/auth/login" className="font-semibold text-[#0051d5] hover:underline">
                            Login
                        </Link>
                    </p>
                </motion.div>
                </motion.div>
            </section>
        </main>
    );
}
