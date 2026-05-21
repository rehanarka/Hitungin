import { createClient } from "@/app/lib/supabase/client";

export async function getDashboardData() {
    const supabase = createClient();
    const { data: {user} } = await supabase.auth.getUser();
    if (!user){
        throw new Error("User tidak ditemukan. Silakan login kembali.");
    }

    const profileResult = await supabase
        .from("profiles")
        .select("full_name, username, avatar_url, monthly_income, saving_target")
        .eq("id", user.id)
        .single();

    const budgetResult = await supabase
        .from("budgets")
        .select("id, total_money, saving_target, start_date, end_date")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

    if (budgetResult.error) {
        throw new Error("Gagal mengambil data budget.");
    }

    if (!budgetResult.data) {
        return {
            profile: profileResult.data,
            budget: null,
            expenses: [],
        };
    }

    const budgetExpenses = await supabase
        .from("budget_expenses")
        .select("name, amount")
        .eq("budget_id", budgetResult.data.id)
        .order("created_at", { ascending: false });

    if (budgetExpenses.error) {
        throw new Error("Gagal mengambil data pengeluaran.");
    }

    return {
        profile: profileResult.data,
        budget: budgetResult.data,
        expenses: budgetExpenses.data || [],
    };
}
