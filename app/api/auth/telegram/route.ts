import { NextRequest, NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "crypto";
import { createClient } from "@supabase/supabase-js";


export async function POST(request: NextRequest) {
  try {
    const { initData } = await request.json();

    if (typeof initData !== "string" || !initData) {
      return NextResponse.json(
        { error: "Missing Telegram initData" },
        { status: 400 }
      );
    }

    const botToken = process.env.BOT_TOKEN;
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!botToken || !supabaseUrl || !serviceKey) {
      return NextResponse.json(
        { error: "Server configuration error" },
        { status: 500 }
      );
    }

    const params = new URLSearchParams(initData);
    const receivedHash = params.get("hash");

    if (!receivedHash || !/^[a-f0-9]{64}$/i.test(receivedHash)) {
      return NextResponse.json(
        { error: "Invalid Telegram data" },
        { status: 401 }
      );
    }

    params.delete("hash");

    const dataCheckString = [...params.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, value]) => `${key}=${value}`)
      .join("\n");

    const secretKey = createHmac("sha256", "WebAppData")
      .update(botToken)
      .digest();

    const calculatedHash = createHmac("sha256", secretKey)
      .update(dataCheckString)
      .digest();

    const receivedBuffer = Buffer.from(receivedHash, "hex");

    if (
      receivedBuffer.length !== calculatedHash.length ||
      !timingSafeEqual(receivedBuffer, calculatedHash)
    ) {
      return NextResponse.json(
        { error: "Telegram verification failed" },
        { status: 401 }
      );
    }

    const authDate = Number(params.get("auth_date"));
    const now = Math.floor(Date.now() / 1000);

    if (
      !Number.isFinite(authDate) ||
      authDate > now + 60 ||
      now - authDate > 86400
    ) {
      return NextResponse.json(
        { error: "Telegram data expired" },
        { status: 401 }
      );
    }

    const userData = params.get("user");

    if (!userData) {
      return NextResponse.json(
        { error: "Telegram user missing" },
        { status: 401 }
      );
    }

    const telegramUser = JSON.parse(userData);

    if (!Number.isSafeInteger(telegramUser.id) || telegramUser.id <= 0) {
      return NextResponse.json(
        { error: "Invalid Telegram user" },
        { status: 401 }
      );
    }

    const supabase = createClient(supabaseUrl, serviceKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    const { data, error } = await supabase
      .from("users")
      .select("id, first_name, username, balance, is_verified, referrer_id, created_at")
   .eq("telegram_id", telegramUser.id)
    .maybeSingle();

    if (error) {
      console.error("Supabase user lookup failed:", error.message);
      return NextResponse.json(
        { error: "Database lookup failed" },
        { status: 500 }
      );
    }

    if (!data) {
      return NextResponse.json(
        { error: "User not registered" },
        { status: 404 }
      );
    }

    return NextResponse.json({ user: data });
  } catch (error) {
    console.error("Telegram authentication error:", error);
    return NextResponse.json(
      { error: "Authentication failed" },
      { status: 500 }
    );
  }
}
