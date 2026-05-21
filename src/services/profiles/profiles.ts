import { createClient } from "@/app/lib/supabase/client";

export async function getProfile(userId: string) {
    const supabase = createClient();
    const { data, error } = await supabase
        .from("profiles")
        .select("full_name, username, avatar_url, monthly_income, saving_target, onboarding_completed")
        .eq("id", userId)
        .single();

    if (error) {
        throw new Error("Gagal mengambil data profil.");
    }

    return data;
}

export async function getCurrentProfile() {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        throw new Error("User tidak ditemukan. Silakan login kembali.");
    }

    const profile = await getProfile(user.id);

    return {
        user,
        profile,
    };
}

type UpdateProfilePayload = {
    full_name: string;
    username: string;
    monthly_income: number;
};

export async function updateProfile(payload: UpdateProfilePayload) {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        throw new Error("User tidak ditemukan. Silakan login kembali.");
    }

    const { error } = await supabase
        .from("profiles")
        .update({
            full_name: payload.full_name || null,
            username: payload.username || null,
            monthly_income: payload.monthly_income || 0,
            updated_at: new Date().toISOString(),
        })
        .eq("id", user.id);

    if (error) {
        throw new Error(`Gagal menyimpan profil: ${error.message}`);
    }
}
