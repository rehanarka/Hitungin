"use client";

import { motion } from "framer-motion";
import Link from "next/link";

type IconProps = {
  className?: string;
};

function FoodIcon({ className }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
    >
      <path d="M7 3v8" />
      <path d="M4.5 3v5.5a2.5 2.5 0 0 0 5 0V3" />
      <path d="M7 11v10" />
      <path d="M16 3v18" />
      <path d="M16 3c2.2.7 3.5 2.7 3.5 5.2 0 2.2-1.1 4-3.5 4.8" />
    </svg>
  );
}

function TransportIcon({ className }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
    >
      <path d="M6 17h12" />
      <path d="M6.5 17 5 20" />
      <path d="M17.5 17 19 20" />
      <path d="M5 13V7.5A3.5 3.5 0 0 1 8.5 4h7A3.5 3.5 0 0 1 19 7.5V13a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4Z" />
      <path d="M8 8h8" />
      <path d="M8.5 13h.01" />
      <path d="M15.5 13h.01" />
    </svg>
  );
}

function MoreIcon({ className }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
    >
      <path d="M12 7h.01" />
      <path d="M12 12h.01" />
      <path d="M12 17h.01" />
      <path d="M5 12a7 7 0 1 0 14 0 7 7 0 0 0-14 0Z" />
    </svg>
  );
}

const budgetRows = [
  { label: "Jatah Makan", value: "Rp45.000", icon: FoodIcon },
  { label: "Transportasi", value: "Rp20.000", icon: TransportIcon },
  { label: "Lainnya", value: "Rp10.000", icon: MoreIcon },
];

const steps = [
  "Masukkan uang yang tersedia sampai gajian.",
  "Kurangi pengeluaran tetap yang wajib dibayar.",
  "Dapatkan batas harian dan target nabung yang realistis.",
];

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0 },
};

export default function Home() {
  const remainingDays = 12;
  const totalDays = 30;
  const progress = (remainingDays / totalDays) * 100;

  return (
    <main className="min-h-screen overflow-hidden bg-[#f7f9fb] text-[#191c1e]">
      <section className="relative isolate px-5 py-5 sm:px-8 lg:px-10">
        <div className="absolute inset-x-0 top-0 -z-10 h-[620px] bg-[radial-gradient(circle_at_82%_18%,rgba(49,107,243,0.18),transparent_32%),linear-gradient(180deg,#ffffff_0%,#f7f9fb_78%)]" />

        <motion.nav
          className="fixed left-4 right-4 top-3 z-50 mx-auto flex max-w-[1200px] items-center justify-between rounded-2xl border border-white/80 bg-white/85 px-4 py-3 shadow-[0_14px_40px_rgba(4,22,39,0.10)] backdrop-blur-xl sm:px-5 lg:relative lg:left-auto lg:right-auto lg:top-auto"
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
        >
          <Link href="/" className="flex items-center gap-3" aria-label="Hitungin">
            <span className="grid size-10 place-items-center rounded-xl bg-[#041627] text-sm font-bold text-white shadow-[0_10px_20px_rgba(4,22,39,0.18)]">
              H
            </span>
            <span className="text-base font-bold tracking-[-0.01em] text-[#041627]">
              Hitungin
            </span>
          </Link>

          <div className="flex items-center gap-2">
            <Link
              href="/register"
              className="hidden rounded-lg px-4 py-2 text-sm font-semibold text-[#0051d5] transition hover:bg-[#dbe1ff]/55 sm:inline-flex"
            >
              Daftar
            </Link>
            <Link
              href="/auth/login"
              className="rounded-lg bg-[#041627] px-4 py-2 text-sm font-semibold text-white shadow-[0_8px_16px_rgba(4,22,39,0.14)] transition hover:-translate-y-0.5 hover:bg-[#1a2b3c]"
            >
              Login
            </Link>
          </div>
        </motion.nav>

        <div className="mx-auto grid max-w-[1200px] gap-10 pb-16 pt-28 sm:pt-32 lg:grid-cols-[1fr_0.86fr] lg:items-center lg:gap-16 lg:pb-24 lg:pt-24">
          <motion.div
            className="max-w-2xl text-center lg:text-left"
            initial="hidden"
            animate="show"
            transition={{ staggerChildren: 0.1 }}
          >
            <motion.div
              className="mb-4 inline-flex items-center justify-center rounded-full border border-[#b4c5ff] bg-white px-4 py-2 text-xs font-semibold text-[#003ea8] shadow-[0_8px_20px_rgba(4,22,39,0.06)]"
              variants={fadeUp}
              transition={{ duration: 0.5, ease: "easeOut" }}
            >
              Partner keuangan terbaikmu
            </motion.div>

            <motion.h1
              className="mx-auto text-[34px] font-light leading-[42px] tracking-[-0.02em] text-[#041627] sm:text-[44px] sm:leading-[52px] lg:mx-0 lg:max-w-[620px]"
              variants={fadeUp}
              transition={{ duration: 0.55, ease: "easeOut" }}
            >
              Atur uangmu sampai tanggal gajian berikutnya.
            </motion.h1>

            <motion.p
              className="mx-auto mt-5 text-base leading-7 text-[#44474c] sm:max-w-[600px] sm:text-lg lg:mx-0"
              variants={fadeUp}
              transition={{ duration: 0.55, ease: "easeOut" }}
            >
              Hitungin membantu kamu membagi uang berdasarkan tanggal,
              pengeluaran tetap, dan target nabung agar keuangan harian lebih
              terkontrol.
            </motion.p>

            <motion.div
              className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center lg:justify-start"
              variants={fadeUp}
              transition={{ duration: 0.55, ease: "easeOut" }}
            >
              <motion.div whileHover={{ y: -2, scale: 1.01 }} whileTap={{ scale: 0.98 }}>
                <Link
                  href="/auth/login"
                  className="inline-flex w-full items-center justify-center rounded-xl bg-[#041627] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_14px_28px_rgba(4,22,39,0.18)] transition hover:bg-[#1a2b3c] sm:w-auto"
                >
                  Mulai Hitung
                </Link>
              </motion.div>
              <motion.a
                href="#cara-kerja"
                className="inline-flex items-center justify-center rounded-xl border border-[#316bf3] bg-white px-6 py-3.5 text-sm font-semibold text-[#0051d5] shadow-[0_8px_18px_rgba(4,22,39,0.06)] transition hover:bg-[#dbe1ff]/45 sm:w-auto"
                whileHover={{ y: -2, scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
              >
                Lihat Cara Kerja
              </motion.a>
            </motion.div>
          </motion.div>

          <motion.div
            className="relative rounded-3xl border border-white bg-white p-5 shadow-[0_24px_64px_rgba(4,22,39,0.14)] ring-1 ring-[#e0e3e5] sm:p-6"
            initial={{ opacity: 0, y: 28, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.7, ease: "easeOut", delay: 0.14 }}
          >
            <motion.div
              className="absolute -right-2 -top-3 grid h-10 w-30 place-items-center rounded-full bg-[#3674d6] text-sm font-bold text-white shadow-[0_12px_24px_rgba(49,107,243,0.28)]"
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
            >
              <p>Simulasi</p>
            </motion.div>

            <div className="mb-4 flex items-center justify-between gap-4">
              <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-[#74777d]">
                Budget Harian
              </h2>
            </div>

            <div className="rounded-2xl bg-[#f7f9fb] p-4 ring-1 ring-[#e0e3e5]">
              <h3 className="mb-4 text-4xl font-light tracking-[-0.02em] text-[#0051d5] sm:text-5xl">
                Rp. <span className="font-bold text-[#3674d6]">75.000</span>
              </h3>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#e0e3e5]">
                <motion.div
                  className="h-full rounded-full bg-[#5790ec] shadow-[0_0_18px_rgba(87,144,236,0.45)]"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.9, ease: "easeOut", delay: 0.45 }}
                />
              </div>
            </div>

            <div className="mt-3 flex justify-between gap-4 text-sm font-medium text-[#44474c]">
              <p>Sisa Hari : {remainingDays} Hari</p>
              <p className="text-[#0051d5]">Progress : {progress}%</p>
            </div>

            <motion.div
              className="relative z-10 mx-auto mt-5 rounded-3xl border border-[#dbe1ff] bg-white p-3 shadow-[0_18px_42px_rgba(4,22,39,0.12)]"
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: "easeOut", delay: 0.35 }}
            >
              <div className="mb-3 flex items-center justify-between px-1">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#74777d]">
                  Alokasi
                </p>
                <p className="text-xs font-semibold text-[#0051d5]">Rp75.000</p>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {budgetRows.map((row) => (
                  <motion.div
                    key={row.label}
                    className="rounded-2xl bg-[#f7f9fb] px-3 py-3 text-center ring-1 ring-[#e0e3e5]"
                    whileHover={{ y: -4 }}
                    transition={{ duration: 0.2 }}
                  >
                    <span className="mx-auto mb-2 grid size-9 place-items-center rounded-xl bg-[#dbe1ff] text-[#0051d5]">
                      <row.icon className="size-5" />
                    </span>
                    <span className="block text-[11px] font-semibold leading-4 text-[#44474c]">
                      {row.label}
                    </span>
                    <span className="mt-1 block text-xs font-bold tabular-nums text-[#041627]">
                      {row.value}
                    </span>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            <motion.div
              className="mt-4 rounded-2xl border border-[#b4c5ff] bg-[#eef3ff] p-4 pt-8 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: "easeOut", delay: 0.45 }}
            >
              <p className="text-sm font-semibold leading-6 text-[#00174b]">
                Kalau ingin menabung Rp400.0000, batas harianmu menjadi
                Rp60.000
              </p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <motion.section
        id="cara-kerja"
        className="border-t border-[#e0e3e5] bg-white px-5 py-14 sm:px-8 lg:px-10"
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.25 }}
        transition={{ staggerChildren: 0.1 }}
      >
        <div className="mx-auto max-w-[1200px]">
          <motion.div
            className="mx-auto max-w-2xl text-center"
            variants={fadeUp}
            transition={{ duration: 0.55, ease: "easeOut" }}
          >
            <p className="text-sm font-semibold text-[#0051d5]">Cara kerja</p>
            <h2 className="mt-2 text-2xl font-semibold leading-8 text-[#041627] sm:text-[30px] sm:leading-[38px]">
              Biar uang harian punya batas yang jelas.
            </h2>
          </motion.div>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {steps.map((step, index) => (
              <motion.article
                key={step}
                className="rounded-2xl border border-[#e0e3e5] bg-white p-5 shadow-[0_8px_20px_rgba(4,22,39,0.06)] transition hover:shadow-[0_16px_32px_rgba(4,22,39,0.09)]"
                variants={fadeUp}
                transition={{ duration: 0.55, ease: "easeOut" }}
                whileHover={{ y: -6 }}
              >
                <div className="mb-5 grid size-10 place-items-center rounded-xl bg-[#041627] text-sm font-bold text-white shadow-[0_8px_16px_rgba(4,22,39,0.14)]">
                  {index + 1}
                </div>
                <p className="text-base leading-6 text-[#44474c]">{step}</p>
              </motion.article>
            ))}
          </div>
        </div>
      </motion.section>
    </main>
  );
}
