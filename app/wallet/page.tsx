"use client";

import { useState, useEffect } from "react";
import {
  Wallet as WalletIcon,
  ArrowUpRight,
  ShieldCheck,
  CheckCircle2,
  Lock,
} from "lucide-react";
import { TonConnectButton, useTonAddress } from "@tonconnect/ui-react";

export default function Wallet() {
  const userFriendlyAddress = useTonAddress();

  const [isVerified, setIsVerified] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [dbUser, setDbUser] = useState<any>(null);

  const [amount, setAmount] = useState("");
  const [requestLoading, setRequestLoading] = useState(false);
  const [requestMessage, setRequestMessage] = useState("");
  const [requestError, setRequestError] = useState("");

  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    if (!tg) return;

    tg.ready();
    tg.expand();

    const loadUser = async () => {
      try {
        if (!tg.initData) return;

        const response = await fetch("/api/auth/telegram", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ initData: tg.initData }),
        });

        const result = await response.json();

        if (!response.ok) {
          console.error("Wallet user authentication failed:", result.error);
          return;
        }

        setDbUser(result.user);
        setIsVerified(Boolean(result.user.is_verified));
      } catch (error) {
        console.error("Wallet user loading error:", error);
      }
    };

    loadUser();
  }, []);

  const handleVerify = async () => {
    if (!userFriendlyAddress) {
      return alert("لطفاً ابتدا کیف پول خود را متصل کنید!");
    }

    alert(
      "این قابلیت در نسخه آزمایشی است. اتصال کیف پول برقرار است، اما تأیید نهایی هنوز فعال نیست."
    );
  };

  const handleWithdrawalRequest = async () => {
    setRequestMessage("");
    setRequestError("");

    const parsedAmount = Number(amount);

    if (!Number.isFinite(parsedAmount) || parsedAmount < 1000) {
      setRequestError("حداقل مقدار درخواست آزمایشی ۱۰۰۰ امتیاز است.");
      return;
    }

    if (parsedAmount > Number(dbUser?.balance ?? 0)) {
      setRequestError("موجودی امتیاز شما کافی نیست.");
      return;
    }

    const tg = window.Telegram?.WebApp;

    if (!tg?.initData) {
      setRequestError("لطفاً مینی‌اپ را از داخل تلگرام باز کنید.");
      return;
    }

    setRequestLoading(true);

    try {
      const response = await fetch("/api/withdrawal-requests", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          initData: tg.initData,
          amount: parsedAmount,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        setRequestError(result.error || "ثبت درخواست ناموفق بود.");
        return;
      }

      setRequestMessage(
        `درخواست آزمایشی شماره ${result.request.id} ثبت شد و در انتظار بررسی است.`
      );

      setAmount("");
    } catch (error) {
      console.error("Withdrawal request error:", error);
      setRequestError("ارتباط با سرور برقرار نشد.");
    } finally {
      setRequestLoading(false);
    }
  };

  return (
    <main className="flex flex-col items-center pt-6 px-4 pb-28 min-h-screen text-white bg-[#050505]">
      <div className="w-full max-w-md flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-[#E6B333]/10 border border-[#E6B333]/30 flex items-center justify-center text-[#E6B333]">
          <WalletIcon size={24} />
        </div>

        <div>
          <h1 className="text-lg font-bold text-white">
            کیف پول و درخواست‌ها
          </h1>
          <p className="text-xs text-gray-400">
            بخش آزمایشی امتیازهای JURY
          </p>
        </div>
      </div>

      <div className="w-full max-w-md bg-[#111111] border border-[#8A6D1F]/50 rounded-2xl p-5 mb-4">
        <p className="text-xs text-gray-400 mb-1">
          موجودی امتیاز آزمایشی
        </p>

        <p className="text-3xl font-extrabold text-white mb-1">
          {dbUser?.balance ?? "0.00"}{" "}
          <span className="text-lg text-[#E6B333]">JURY</span>
        </p>

        <div className="flex gap-2 mt-4">
          <TonConnectButton className="flex-1" />
        </div>
      </div>

      {!isVerified ? (
        <div className="w-full max-w-md bg-gradient-to-br from-[#1a1500] to-[#111111] border border-[#E6B333]/50 rounded-2xl p-5 mb-4">
          <div className="flex items-center gap-3 mb-3">
            <ShieldCheck size={20} className="text-[#E6B333]" />
            <h2 className="text-sm font-bold text-white">
              تأیید کیف پول
            </h2>
          </div>

          <p className="text-[10px] text-gray-400 mb-4">
            تأیید کیف پول در نسخه آزمایشی فعال نیست.
          </p>

          <button
            onClick={handleVerify}
            disabled={isLoading}
            className="w-full bg-gradient-to-r from-[#B8860B] to-[#F5D061] text-black font-bold text-sm py-3 rounded-xl disabled:opacity-50"
          >
            تأیید کیف پول (آزمایشی)
          </button>
        </div>
      ) : (
        <div className="w-full max-w-md bg-green-500/10 border border-green-500/30 rounded-2xl p-4 mb-4 flex items-center gap-3">
          <CheckCircle2 className="text-green-500" size={24} />
          <p className="text-sm font-bold text-green-500">
            حساب شما تأیید شده است.
          </p>
        </div>
      )}

      <div className="w-full max-w-md bg-[#111111] border border-white/10 rounded-2xl p-4 mb-4">
        <h2 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
          <ArrowUpRight size={16} className="text-[#E6B333]" />
          درخواست برداشت آزمایشی
        </h2>

        <div className="space-y-3 text-xs">
          <div className="flex justify-between">
            <span className="text-gray-400">حداقل درخواست</span>
            <span className="text-white">۱۰۰۰ امتیاز</span>
          </div>

          <div className="flex justify-between">
            <span className="text-gray-400">وضعیت</span>
            <span className="text-[#E6B333]">بررسی دستی مدیر</span>
          </div>
        </div>

        <div className="mt-4 bg-[#E6B333]/10 border border-[#E6B333]/20 rounded-xl p-3 flex items-start gap-2">
          <Lock size={16} className="text-[#E6B333] shrink-0" />
          <p className="text-[10px] text-gray-300">
            این قابلیت صرفاً آزمایشی است. ثبت درخواست به معنی پرداخت یا انتقال
            واقعی توکن نیست.
          </p>
        </div>

        <input
          type="number"
          min="1000"
          step="1"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="مقدار امتیاز مورد درخواست"
          className="w-full mt-4 bg-[#080808] border border-white/10 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-[#E6B333]"
        />

        {requestError && (
          <p className="text-xs text-red-400 mt-3">
            {requestError}
          </p>
        )}

        {requestMessage && (
          <p className="text-xs text-green-400 mt-3">
            {requestMessage}
          </p>
        )}

        <button
          onClick={handleWithdrawalRequest}
          disabled={
            !isVerified ||
            requestLoading ||
            !amount ||
            !dbUser
          }
          className={`w-full font-bold text-sm py-3 rounded-xl mt-4 ${
            isVerified && !requestLoading && amount && dbUser
              ? "bg-[#E6B333] text-black"
              : "bg-[#1A1A1A] text-gray-500"
          }`}
        >
          {requestLoading
            ? "در حال ثبت درخواست..."
            : isVerified
              ? "ثبت درخواست آزمایشی"
              : "درخواست (نیازمند تأیید حساب)"}
        </button>
      </div>
    </main>
  );
}
