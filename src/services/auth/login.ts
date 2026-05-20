import { createClient } from "@/app/lib/supabase/client";

export async function login(email: string, password: string) {
    if (!email || !password) {
        throw new Error("Email dan password harus diisi.");
    }

    const supabase = createClient();

    const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
    });

    if (error) {
        throw new Error("Login gagal. Pastikan email dan password benar.");
    }

    return data;
}