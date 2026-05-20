"use client";

import { createClient } from "@/app/lib/supabase/client";
import { motion } from "framer-motion";
import Link from "next/link";
import { FormEvent, KeyboardEvent, useState } from "react";
import { login } from "@/services/auth/login";
import { useRouter } from "next/navigation";
import { getBudgets } from "@/services/budget/budgets";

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

export default function Login() {
    const [isGoogleLoading, setIsGoogleLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const router = useRouter();

    async function handleLogin(event?: FormEvent<HTMLFormElement>){
        event?.preventDefault();
        try {
            setErrorMessage("");
            if (!email || !password) {
                setErrorMessage("Email dan password harus diisi.");
                return;
            }
            await login(email, password);
            const supabase = createClient();
            const { data: { user } } = await supabase.auth.getUser();
            if (!user){
                setErrorMessage("Login gagal. Tidak dapat mengambil informasi pengguna.");
                return;
            }
            if (user){
                const { data: budgets } = await getBudgets(user.id);
                if (budgets && budgets.length > 0) {
                    router.push("/dashboard");
                } else {
                    router.push("/dashboard/create");
                }
            }
        }
        catch (error) { if (error instanceof Error) {
                setErrorMessage(error.message);
            } else {
                setErrorMessage("Login gagal. Terjadi kesalahan yang tidak terduga.");
            }
        }
    }

    function handleLoginKeyDown(event: KeyboardEvent<HTMLFormElement>) {
        if (event.key === "Enter") {
            event.preventDefault();
            void handleLogin();
        }
    }
    
    async function handleGoogleLogin() {
        setIsGoogleLoading(true);
        setErrorMessage("");

        const supabase = createClient();
        const { error } = await supabase.auth.signInWithOAuth({
            provider: "google",
            options: {
                redirectTo: `${window.location.origin}/auth/login`,
            },
        });

        if (error) {
            setErrorMessage("Login Google gagal. Cek konfigurasi provider Google di Supabase.");
            setIsGoogleLoading(false);
        }
    }

    return (
        <main className="min-h-screen overflow-hidden bg-[#f7f9fb] text-[#191c1e]">
            <div className="absolute inset-x-0 top-0 -z-10 h-[620px] bg-[radial-gradient(circle_at_82%_18%,rgba(49,107,243,0.18),transparent_32%),linear-gradient(180deg,#ffffff_0%,#f7f9fb_78%)]" />
            <section className="flex min-h-screen items-center justify-center px-5 py-6">
                <motion.div
                    className="w-full max-w-[400px]"
                    initial="hidden"
                    animate="show"
                    transition={{ staggerChildren: 0.08 }}
                >
                    <motion.div className="flex justify-center" variants={fadeUp} transition={{ duration: 0.5, ease: "easeOut" }}>
                        <p className="grid size-14 place-items-center rounded-xl bg-[#041627] text-2xl font-bold text-white shadow-[0_10px_20px_rgba(4,22,39,0.18)]">H</p>
                    </motion.div>
                    <motion.h1 className="text-3xl text-center font-semibold mt-2" variants={fadeUp} transition={{ duration: 0.5, ease: "easeOut" }}>Hitungin</motion.h1>
                    <motion.p className="text-center mt-2 text-[#6b7280]" variants={fadeUp} transition={{ duration: 0.5, ease: "easeOut" }}>Mulai perjalanan finansial yang tenang mulai hari ini.</motion.p>
                    
                    <motion.div className="mt-7 rounded-2xl border border-[#b4c5ff] bg-white p-5 shadow-[0_18px_42px_rgba(4,22,39,0.08),inset_0_1px_0_rgba(255,255,255,0.7)] sm:p-6" variants={fadeUp} transition={{ duration: 0.55, ease: "easeOut" }}>
                        <motion.button
                            type="button"
                            onClick={handleGoogleLogin}
                            disabled={isGoogleLoading}
                            className="flex w-full items-center justify-center gap-3 rounded-lg border border-[#e0e3e5] bg-white px-4 py-2.5 text-sm font-semibold text-[#191c1e] shadow-[0_4px_12px_rgba(4,22,39,0.04)] transition hover:-translate-y-0.5 hover:border-[#b4c5ff] hover:bg-[#f7f9fb] disabled:cursor-not-allowed disabled:opacity-70"
                            whileHover={{ y: -2, scale: 1.01 }}
                            whileTap={{ scale: 0.98 }}
                        >
                            <GoogleIcon />
                            {isGoogleLoading ? "Menghubungkan..." : "Login dengan Google"}
                        </motion.button>

                        <div className="my-4 flex items-center gap-3">
                            <div className="h-px flex-1 bg-[#e0e3e5]" />
                            <span className="text-xs font-medium text-[#74777d]">atau login dengan email</span>
                            <div className="h-px flex-1 bg-[#e0e3e5]" />
                        </div>


                        <form onSubmit={handleLogin} onKeyDown={handleLoginKeyDown}>
                            <label htmlFor="email" className="block text-sm font-medium text-[#191c1e] mb-1">Email</label>
                            <input type="email" onChange={(e) => setEmail(e.target.value)} placeholder="Masukkan email" id="email" className="bg-white w-full p-2 text-sm rounded-md border border-[#b4c5ff] focus:ring-1 focus:ring-blue-500 focus:outline-none" />
                            <label htmlFor="password" className=" text-sm font-medium text-[#191c1e] mt-3 mb-1">Password</label>
                            <input type="password" onChange={(e) => setPassword(e.target.value)} id="password" placeholder="Masukkan password" className="bg-white w-full p-2 text-sm rounded-md border border-[#b4c5ff] focus:ring-1 focus:ring-blue-500 focus:outline-none" />
                            <div className="flex mt-3 items-center justify-between">
                                <div className="flex gap-1">
                                    <input type="checkbox" />
                                    <span className="text-[#6b7280] text-sm">Ingat saya</span>
                                </div>
                                <Link href="/forgot-password" className=" text-sm text-blue-500 hover:underline">
                                    Lupa Password?
                                </Link>
                            </div>
                            <motion.button type="submit" className="w-full mt-4 rounded-lg bg-[#041627] px-4 py-2 text-sm font-semibold text-white shadow-[0_8px_16px_rgba(4,22,39,0.14)] transition hover:bg-[#1a2b3c] hover:cursor-pointer" whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>Login</motion.button>
                        </form>
                        {errorMessage ? (
                            <motion.div className="flex  justify-center" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                                <p className="mb-4 text-center mt-4 w-fit  rounded-lg border border-[#ffdad6] bg-[#fff5f3] px-3 py-2 text-sm font-medium text-[#93000a]">
                                    {errorMessage}
                                </p>
                            </motion.div>
                        ) : null}
                        <p className="mt-4 text-center text-sm text-[#6b7280]">
                            Belum punya akun?{" "}
                            <Link href="/auth/register" className="font-semibold text-[#0051d5] hover:underline">
                                Daftar
                            </Link>
                        </p>
                    </motion.div>
                </motion.div>
            </section>
        </main>
    )
}
