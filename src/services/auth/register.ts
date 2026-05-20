import { createClient } from "@/app/lib/supabase/client";

export async function register(email:string, password:string, nama:string) {
    const supabase = createClient();

    try {
        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    full_name: nama,
                },
            },
        })

        if (error) {
            if (error.message.toLowerCase().includes("already registered")) {
                throw new Error("Email sudah terdaftar. Silakan login atau gunakan email lain.");
            }

            throw new Error(
                `[AUTH SIGNUP ERROR] ${error.message} | status: ${error.status ?? "unknown"} | code: ${error.code ?? "unknown"}`
            );
        }

        if (data.user && data.user.identities?.length === 0) {
            throw new Error("Email sudah terdaftar atau sedang menunggu verifikasi. Silakan login atau cek inbox email kamu.");
        }

        return data;
    } catch (error) {
        if (error instanceof Error) {
            throw error;
        }

        throw new Error(
            `[REGISTER UNKNOWN ERROR] ${JSON.stringify(error)}`
        );
    }
}
