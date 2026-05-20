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
