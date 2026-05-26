import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
    const cronSecret = process.env.CRON_SECRET;
    const authHeader = request.headers.get("authorization");

    if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
        return NextResponse.json(
            { ok: false, message: "Unauthorized" },
            { status: 401 }
        );
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey =
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseKey) {
        return NextResponse.json(
            { ok: false, message: "Supabase env belum lengkap." },
            { status: 500 }
        );
    }

    const response = await fetch(`${supabaseUrl}/rest/v1/profiles?select=id&limit=1`, {
        headers: {
            apikey: supabaseKey,
            Authorization: `Bearer ${supabaseKey}`,
        },
        cache: "no-store",
    });

    return NextResponse.json({
        ok: response.ok,
        status: response.status,
        checkedAt: new Date().toISOString(),
    }, {
        status: response.ok ? 200 : 502,
    });
}
