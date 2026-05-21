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
            transactions: [],
        };
    }

    const budgetExpenses = await supabase
        .from("budget_expenses")
        .select("id, name, amount")
        .eq("budget_id", budgetResult.data.id)
        .order("created_at", { ascending: false });

    if (budgetExpenses.error) {
        throw new Error("Gagal mengambil data pengeluaran.");
    }

    const transactionsResult = await supabase
        .from("transactions")
        .select("amount")
        .eq("budget_id", budgetResult.data.id);

    if (transactionsResult.error) {
        throw new Error("Gagal mengambil data transaksi.");
    }

    return {
        profile: profileResult.data,
        budget: budgetResult.data,
        expenses: budgetExpenses.data || [],
        transactions: transactionsResult.data || [],
    };
}

type UpdateDashboardBudgetPayload = {
    budget_id: string;
    total_money: number;
    saving_target: number;
    start_date: string;
    end_date: string;
    expenses: {
        name: string;
        amount: number;
    }[];
};

export async function updateDashboardBudget(payload: UpdateDashboardBudgetPayload) {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        throw new Error("User tidak ditemukan. Silakan login kembali.");
    }

    const { error: budgetError } = await supabase
        .from("budgets")
        .update({
            total_money: payload.total_money,
            saving_target: payload.saving_target,
            start_date: payload.start_date,
            end_date: payload.end_date,
            updated_at: new Date().toISOString(),
        })
        .eq("id", payload.budget_id)
        .eq("user_id", user.id);

    if (budgetError) {
        throw new Error(`Gagal mengubah budget: ${budgetError.message}`);
    }

    const { error: deleteError } = await supabase
        .from("budget_expenses")
        .delete()
        .eq("budget_id", payload.budget_id);

    if (deleteError) {
        throw new Error(`Budget berubah, tapi pengeluaran lama gagal diperbarui: ${deleteError.message}`);
    }

    const validExpenses = payload.expenses.filter((expense) => expense.name && expense.amount > 0);

    if (validExpenses.length > 0) {
        const { error: insertError } = await supabase
            .from("budget_expenses")
            .insert(
                validExpenses.map((expense) => ({
                    budget_id: payload.budget_id,
                    name: expense.name,
                    amount: expense.amount,
                }))
            );

        if (insertError) {
            throw new Error(`Budget berubah, tapi pengeluaran baru gagal disimpan: ${insertError.message}`);
        }
    }

    const { error: profileError } = await supabase
        .from("profiles")
        .update({ saving_target: payload.saving_target })
        .eq("id", user.id);

    if (profileError) {
        throw new Error(`Budget berubah, tapi target profil gagal disinkronkan: ${profileError.message}`);
    }
}
