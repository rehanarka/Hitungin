import { createClient } from "@/app/lib/supabase/client";

export async function getBudgets(userId: string) {
    const supabase = createClient();
    const {data, error} = await supabase.from("budgets").select("*").eq("user_id", userId).limit(1);
    if (error){
        throw new Error("Gagal mengambil data budget. Pastikan koneksi internet stabil.");
    }
    return {data, error};
}