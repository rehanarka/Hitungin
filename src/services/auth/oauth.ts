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

    const profilePayload = {
        id: user.id,
        full_name: user.user_metadata?.full_name || user.user_metadata?.name || null,
        username: user.email?.split("@")[0] || null,
        updated_at: new Date().toISOString(),
    };

    const { data: existingProfile } = await supabase
        .from("profiles")
        .select("id")
        .eq("id", user.id)
        .maybeSingle();

    const profileQuery = existingProfile
        ? supabase
            .from("profiles")
            .update({
                full_name: profilePayload.full_name,
                username: profilePayload.username,
                updated_at: profilePayload.updated_at,
            })
            .eq("id", user.id)
        : supabase
            .from("profiles")
            .insert(profilePayload);

    const { error } = await profileQuery;

    if (error) {
        console.warn("Profil OAuth belum bisa disiapkan:", error.message);
    }

    return user;
}

export async function createMissingCurrentProfile() {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        throw new Error("User tidak ditemukan.");
    }

    const { error } = await supabase
        .from("profiles")
        .insert({
            id: user.id,
            full_name: user.user_metadata?.full_name || user.user_metadata?.name || null,
            username: user.email?.split("@")[0] || null,
            avatar_url: null,
        });

    if (error) {
        throw new Error(`Gagal membuat profil: ${error.message}`);
    }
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
