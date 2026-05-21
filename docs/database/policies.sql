-- Hitungin RLS policies.
-- Jalankan di Supabase SQL Editor setelah tabel dibuat.

alter table profiles enable row level security;
alter table budgets enable row level security;
alter table budget_expenses enable row level security;
alter table transactions enable row level security;
alter table categories enable row level security;

drop policy if exists "profiles_select_own" on profiles;
drop policy if exists "profiles_insert_own" on profiles;
drop policy if exists "profiles_update_own" on profiles;

create policy "profiles_select_own"
on profiles for select
to authenticated
using (auth.uid() = id);

create policy "profiles_insert_own"
on profiles for insert
to authenticated
with check (auth.uid() = id);

create policy "profiles_update_own"
on profiles for update
to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);

drop policy if exists "budgets_select_own" on budgets;
drop policy if exists "budgets_insert_own" on budgets;
drop policy if exists "budgets_update_own" on budgets;
drop policy if exists "budgets_delete_own" on budgets;

create policy "budgets_select_own"
on budgets for select
to authenticated
using (auth.uid() = user_id);

create policy "budgets_insert_own"
on budgets for insert
to authenticated
with check (auth.uid() = user_id);

create policy "budgets_update_own"
on budgets for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "budgets_delete_own"
on budgets for delete
to authenticated
using (auth.uid() = user_id);

drop policy if exists "budget_expenses_select_own_budget" on budget_expenses;
drop policy if exists "budget_expenses_insert_own_budget" on budget_expenses;
drop policy if exists "budget_expenses_update_own_budget" on budget_expenses;
drop policy if exists "budget_expenses_delete_own_budget" on budget_expenses;

create policy "budget_expenses_select_own_budget"
on budget_expenses for select
to authenticated
using (
  exists (
    select 1 from budgets
    where budgets.id = budget_expenses.budget_id
    and budgets.user_id = auth.uid()
  )
);

create policy "budget_expenses_insert_own_budget"
on budget_expenses for insert
to authenticated
with check (
  exists (
    select 1 from budgets
    where budgets.id = budget_expenses.budget_id
    and budgets.user_id = auth.uid()
  )
);

create policy "budget_expenses_update_own_budget"
on budget_expenses for update
to authenticated
using (
  exists (
    select 1 from budgets
    where budgets.id = budget_expenses.budget_id
    and budgets.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from budgets
    where budgets.id = budget_expenses.budget_id
    and budgets.user_id = auth.uid()
  )
);

create policy "budget_expenses_delete_own_budget"
on budget_expenses for delete
to authenticated
using (
  exists (
    select 1 from budgets
    where budgets.id = budget_expenses.budget_id
    and budgets.user_id = auth.uid()
  )
);

drop policy if exists "transactions_select_own_budget" on transactions;
drop policy if exists "transactions_insert_own_budget" on transactions;
drop policy if exists "transactions_update_own_budget" on transactions;
drop policy if exists "transactions_delete_own_budget" on transactions;

create policy "transactions_select_own_budget"
on transactions for select
to authenticated
using (
  exists (
    select 1 from budgets
    where budgets.id = transactions.budget_id
    and budgets.user_id = auth.uid()
  )
);

create policy "transactions_insert_own_budget"
on transactions for insert
to authenticated
with check (
  exists (
    select 1 from budgets
    where budgets.id = transactions.budget_id
    and budgets.user_id = auth.uid()
  )
);

create policy "transactions_update_own_budget"
on transactions for update
to authenticated
using (
  exists (
    select 1 from budgets
    where budgets.id = transactions.budget_id
    and budgets.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from budgets
    where budgets.id = transactions.budget_id
    and budgets.user_id = auth.uid()
  )
);

create policy "transactions_delete_own_budget"
on transactions for delete
to authenticated
using (
  exists (
    select 1 from budgets
    where budgets.id = transactions.budget_id
    and budgets.user_id = auth.uid()
  )
);

drop policy if exists "categories_select_own" on categories;
drop policy if exists "categories_insert_own" on categories;
drop policy if exists "categories_update_own" on categories;
drop policy if exists "categories_delete_own" on categories;

create policy "categories_select_own"
on categories for select
to authenticated
using (auth.uid() = user_id);

create policy "categories_insert_own"
on categories for insert
to authenticated
with check (auth.uid() = user_id);

create policy "categories_update_own"
on categories for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "categories_delete_own"
on categories for delete
to authenticated
using (auth.uid() = user_id);
