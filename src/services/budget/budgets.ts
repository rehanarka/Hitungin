import { createClient } from "@/app/lib/supabase/client";

type CreateBudgetExpense = {
    name: string;
    amount: number;
};

type CreateBudgetPayload = {
    total_money: number;
    saving_target: number;
    start_date: string;
    end_date: string;
    expenses: CreateBudgetExpense[];
};

export async function getBudgets(userId: string) {
    const supabase = createClient();
    const {data, error} = await supabase.from("budgets").select("*").eq("user_id", userId).limit(1);
    if (error){
        throw new Error("Gagal mengambil data budget. Pastikan koneksi internet stabil.");
    }
    return {data, error};
}

export async function hasBudget(userId: string) {
    const { data } = await getBudgets(userId);
    return Boolean(data && data.length > 0);
}

export async function createBudget(userId: string, payload: CreateBudgetPayload) {
    const supabase = createClient();

    const { data: budget, error: budgetError } = await supabase
        .from("budgets")
        .insert({
            user_id: userId,
            total_money: payload.total_money,
            saving_target: payload.saving_target,
            start_date: payload.start_date,
            end_date: payload.end_date,
        })
        .select("id")
        .single();

    if (budgetError) {
        throw new Error(`Gagal membuat budget: ${budgetError.message}`);
    }

    if (payload.expenses.length > 0) {
        const { error: expensesError } = await supabase
            .from("budget_expenses")
            .insert(
                payload.expenses.map((expense) => ({
                    budget_id: budget.id,
                    name: expense.name,
                    amount: expense.amount,
                }))
            );

        if (expensesError) {
            throw new Error(`Budget dibuat, tapi pengeluaran gagal disimpan: ${expensesError.message}`);
        }
    }

    await supabase
        .from("profiles")
        .update({
            saving_target: payload.saving_target,
            onboarding_completed: true,
        })
        .eq("id", userId);

    return budget;
}
