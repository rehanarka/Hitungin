import { createClient } from "@/app/lib/supabase/client";

export async function getAnalysisData() {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        throw new Error("User tidak ditemukan. Silakan login kembali.");
    }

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

    const categoriesResult = await supabase
        .from("categories")
        .select("name, icon")
        .eq("user_id", user.id);

    if (categoriesResult.error) {
        throw new Error("Gagal mengambil data kategori.");
    }

    if (!budgetResult.data) {
        return {
            budget: null,
            expenses: [],
            transactions: [],
            categories: categoriesResult.data || [],
        };
    }

    const expensesResult = await supabase
        .from("budget_expenses")
        .select("name, amount")
        .eq("budget_id", budgetResult.data.id);

    if (expensesResult.error) {
        throw new Error("Gagal mengambil pengeluaran tetap.");
    }

    const transactionsResult = await supabase
        .from("transactions")
        .select("title, category, amount, transaction_date, created_at")
        .eq("budget_id", budgetResult.data.id)
        .order("created_at", { ascending: false });

    if (transactionsResult.error) {
        throw new Error("Gagal mengambil transaksi.");
    }

    return {
        budget: budgetResult.data,
        expenses: expensesResult.data || [],
        transactions: transactionsResult.data || [],
        categories: categoriesResult.data || [],
    };
}
