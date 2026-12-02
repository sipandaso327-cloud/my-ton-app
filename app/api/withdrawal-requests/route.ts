import { NextRequest, NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "crypto";
import { createClient } from "@supabase/supabase-js";

export async function POST(request: NextRequest) {
  try {
    const { initData, amount } = await request.json();

    if (typeof initData !== "string" || !initData) {
      return NextResponse.json(
        { error: "اطلاعات تلگرام معتبر نیست." },
        { status: 401 }
      );
    }

    const parsedAmount = Number(amount);

    if (
      !Number.isFinite(parsedAmount) ||
      parsedAmount < 1000 ||
      parsedAmount > 1_000_000_000
    ) {
      return NextResponse.json(
        { error: "مبلغ درخواست باید حداقل ۱۰۰۰ امتیاز باشد." },
        { status: 400 }
      );
    }

    const botToken = process.env.BOT_TOKEN;
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!botToken || !supabaseUrl || !serviceKey) {
      return NextResponse.json(
        { error: "تنظیمات سرور کامل نیست." },
        { status: 500 }
      );
    }

    const params = new URLSearchParams(initData);
    const receivedHash = params.get("hash");

    if (!receivedHash || !/^[a-f0-9]{64}$/i.test(receivedHash)) {
      return NextResponse.json(
        { error: "اطلاعات تلگرام معتبر نیست." },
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
        { error: "تأیید اطلاعات تلگرام ناموفق بود." },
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
        { error: "اطلاعات تلگرام منقضی شده است." },
        { status: 401 }
      );
    }

    const userData = params.get("user");

    if (!userData) {
      return NextResponse.json(
        { error: "کاربر تلگرام پیدا نشد." },
        { status: 401 }
      );
    }

    const telegramUser = JSON.parse(userData);

    if (
      !Number.isSafeInteger(telegramUser.id) ||
      telegramUser.id <= 0
    ) {
      return NextResponse.json(
        { error: "شناسه کاربر معتبر نیست." },
        { status: 401 }
      );
    }

    const supabase = createClient(supabaseUrl, serviceKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    const { data: user, error: userError } = await supabase
      .from("users")
      .select("id, balance, is_verified")
      .eq("telegram_id", telegramUser.id)     
      .maybeSingle();

    if (userError) {
      console.error("User lookup error:", userError.message);
      return NextResponse.json(
        { error: "خطا در بررسی حساب کاربر." },
        { status: 500 }
      );
    }

    if (!user) {
      return NextResponse.json(
        { error: "حساب کاربری پیدا نشد." },
        { status: 404 }
      );
    }

    if (!user.is_verified) {
      return NextResponse.json(
        { error: "حساب شما هنوز تأیید نشده است." },
        { status: 403 }
      );
    }

    const balance = Number(user.balance ?? 0);

    if (!Number.isFinite(balance) || parsedAmount > balance) {
      return NextResponse.json(
        { error: "موجودی امتیاز کافی نیست." },
        { status: 400 }
      );
    }

    const { data: existingRequest, error: pendingError } = await supabase
      .from("withdrawal_requests")
      .select("id")
      .eq("user_id", user.id)
      .eq("status", "pending")
      .limit(1)
      .maybeSingle();

    if (pendingError) {
      console.error("Pending request lookup error:", pendingError.message);
      return NextResponse.json(
        { error: "بررسی درخواست‌های قبلی ناموفق بود." },
        { status: 500 }
      );
    }

    if (existingRequest) {
      return NextResponse.json(
        { error: "شما یک درخواست در انتظار بررسی دارید." },
        { status: 409 }
      );
    }

    const { data: newRequest, error: insertError } = await supabase
      .from("withdrawal_requests")
      .insert({
        user_id: user.id,
        amount: parsedAmount,
        status: "pending",
      })
      .select("id, amount, status, created_at")
      .single();

    if (insertError) {
      console.error("Request insert error:", insertError.message);
      return NextResponse.json(
        { error: "ثبت درخواست انجام نشد." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      request: newRequest,
      message: "درخواست آزمایشی شما ثبت شد.",
    });
  } catch (error) {
    console.error("Withdrawal request error:", error);
    return NextResponse.json(
      { error: "خطای غیرمنتظره در سرور." },
      { status: 500 }
    );
  }
}
