import { createClient } from "@/app/lib/supabase/client";

export async function loginWithGoogle() {
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
            redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback`,
        },
    });

    if (error) {
        throw new Error(`Login Google gagal: ${error.message}`);
    }
}

export async function ensureOAuthProfile() {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        throw new Error("User tidak ditemukan setelah login Google.");
    }

    const { error } = await supabase
        .from("profiles")
        .upsert({
            id: user.id,
            full_name: user.user_metadata?.full_name || user.user_metadata?.name || null,
            username: user.email?.split("@")[0] || null,
            updated_at: new Date().toISOString(),
        }, {
            onConflict: "id",
        });

    if (error) {
        throw new Error(`Login berhasil, tapi profil gagal disiapkan: ${error.message}`);
    }

    return user;
}

export async function sendResetPasswordEmail(email: string) {
    if (!email) {
        throw new Error("Email harus diisi.");
    }

    const supabase = createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback?next=/auth/reset-password&type=recovery`,
    });

    if (error) {
        throw new Error(`Gagal mengirim email reset password: ${error.message}`);
    }
}

export async function updateCurrentUserPassword(password: string) {
    if (!password) {
        throw new Error("Password baru harus diisi.");
    }

    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ password });

    if (error) {
        throw new Error(`Gagal mengubah password: ${error.message}`);
    }
}
