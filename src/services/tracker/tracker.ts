import { createClient } from "@/app/lib/supabase/client";

function getLocalDate() {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function inferCategoryIcon(category: string) {
    const lowerCategory = category.toLowerCase();

    if (lowerCategory.includes("makan") || lowerCategory.includes("jajan")) return "food";
    if (lowerCategory.includes("transport") || lowerCategory.includes("ojek")) return "transport";
    if (lowerCategory.includes("belanja")) return "shop";
    return "wallet";
}

export async function getTrackerData() {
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
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

    if (categoriesResult.error) {
        throw new Error("Gagal mengambil data kategori.");
    }

    if (!budgetResult.data) {
        return {
            budget: null,
            fixedExpenses: [],
            todayTransactions: [],
            recentTransactions: [],
            categories: categoriesResult.data || [],
        };
    }

    const budgetId = budgetResult.data.id;
    const today = getLocalDate();

    const fixedExpensesResult = await supabase
        .from("budget_expenses")
        .select("amount")
        .eq("budget_id", budgetId);

    if (fixedExpensesResult.error) {
        throw new Error("Gagal mengambil pengeluaran tetap.");
    }

    const todayTransactionsResult = await supabase
        .from("transactions")
        .select("id, title, category, amount, transaction_date, notes, created_at")
        .eq("budget_id", budgetId)
        .eq("transaction_date", today)
        .order("created_at", { ascending: false });

    if (todayTransactionsResult.error) {
        throw new Error("Gagal mengambil transaksi hari ini.");
    }

    const recentTransactionsResult = await supabase
        .from("transactions")
        .select("id, title, category, amount, transaction_date, notes, created_at")
        .eq("budget_id", budgetId)
        .order("created_at", { ascending: false })
        .limit(6);

    if (recentTransactionsResult.error) {
        throw new Error("Gagal mengambil riwayat transaksi.");
    }

    return {
        budget: budgetResult.data,
        fixedExpenses: fixedExpensesResult.data || [],
        todayTransactions: todayTransactionsResult.data || [],
        recentTransactions: recentTransactionsResult.data || [],
        categories: categoriesResult.data || [],
    };
}

type AddTransactionPayload = {
    title: string;
    category: string;
    amount: number;
    transaction_date: string;
    notes?: string;
};

export async function addTransaction(payload: AddTransactionPayload) {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        throw new Error("User tidak ditemukan. Silakan login kembali.");
    }

    const budgetResult = await supabase
        .from("budgets")
        .select("id")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

    if (budgetResult.error) {
        throw new Error("Gagal mengambil budget aktif.");
    }

    if (!budgetResult.data) {
        throw new Error("Budget belum dibuat. Buat budget dulu sebelum menambah transaksi.");
    }

    const categoryName = payload.category.trim() || "Lainnya";
    const existingCategory = await supabase
        .from("categories")
        .select("id")
        .eq("user_id", user.id)
        .ilike("name", categoryName)
        .limit(1)
        .maybeSingle();

    if (existingCategory.error) {
        throw new Error("Gagal mengecek kategori transaksi.");
    }

    if (!existingCategory.data) {
        const { error: categoryError } = await supabase
            .from("categories")
            .insert({
                user_id: user.id,
                name: categoryName,
                icon: inferCategoryIcon(categoryName),
            });

        if (categoryError) {
            throw new Error(`Gagal menyimpan kategori: ${categoryError.message}`);
        }
    }

    const { error } = await supabase
        .from("transactions")
        .insert({
            budget_id: budgetResult.data.id,
            title: payload.title,
            category: categoryName,
            amount: payload.amount,
            transaction_date: payload.transaction_date || getLocalDate(),
            notes: payload.notes || null,
        });

    if (error) {
        throw new Error(`Gagal menambah transaksi: ${error.message}`);
    }
}

export async function deleteTransaction(transactionId: string) {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        throw new Error("User tidak ditemukan. Silakan login kembali.");
    }

    const budgetResult = await supabase
        .from("budgets")
        .select("id")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

    if (budgetResult.error) {
        throw new Error("Gagal mengambil budget aktif.");
    }

    if (!budgetResult.data) {
        throw new Error("Budget aktif tidak ditemukan.");
    }

    const { error } = await supabase
        .from("transactions")
        .delete()
        .eq("id", transactionId)
        .eq("budget_id", budgetResult.data.id);

    if (error) {
        throw new Error(`Gagal menghapus transaksi: ${error.message}`);
    }
}
