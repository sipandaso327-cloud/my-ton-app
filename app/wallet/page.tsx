"use client";

import { useState, useEffect } from "react";
import { Wallet as WalletIcon, ArrowUpRight, ArrowDownLeft, Clock, ShieldCheck, CheckCircle2, Lock } from "lucide-react";
import { TonConnectButton, useTonConnectUI, useTonAddress } from "@tonconnect/ui-react";
import { supabase } from "@/lib/supabase";

export default function Wallet() {
  const [tonConnectUI] = useTonConnectUI();
  const userFriendlyAddress = useTonAddress();
  const [isVerified, setIsVerified] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [dbUser, setDbUser] = useState<any>(null);
  const [tgUser, setTgUser] = useState<any>(null);

  useEffect(() => {
    if (window.Telegram?.WebApp) {
      const tg = window.Telegram.WebApp;
      tg.ready(); tg.expand();
      if (tg.initDataUnsafe?.user) {
        const user = tg.initDataUnsafe.user;
        setTgUser(user);
        const fetchUser = async () => {
          const { data } = await supabase.from('users').select('*').eq('id', user.id).single();
          if (data) {
            setDbUser(data);
            setIsVerified(data.is_verified);
          }
        };
        fetchUser();
      }
    }
  }, []);

  const handleVerify = async () => {
    if (!userFriendlyAddress) return alert("لطفا ابتدا کیف پول خود را متصل کنید!");
    if (!tgUser) return;

    try {
      setIsLoading(true);
      const transaction = {
        validUntil: Math.floor(Date.now() / 1000) + 60,
        messages: [{ address: "UQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA", amount: "100000000" }],
      };
      await tonConnectUI.sendTransaction(transaction);
      
      await supabase.from('users').update({ is_verified: true }).eq('id', tgUser.id);
      setIsVerified(true);
      alert("ولت شما با موفقیت تایید شد! 🎉");
    } catch (e) {
      alert("تراکنش لغو شد یا با خطا مواجه شد.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="flex flex-col items-center pt-6 px-4 pb-28 min-h-screen text-white bg-[#050505]">
      <div className="w-full max-w-md flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-[#E6B333]/10 border border-[#E6B333]/30 flex items-center justify-center text-[#E6B333]">
          <WalletIcon size={24} />
        </div>
        <div>
          <h1 className="text-lg font-bold text-white">کیف پول و برداشت</h1>
          <p className="text-xs text-gray-400">برداشت مستقیم JURY به کیف پول TON</p>
        </div>
      </div>

      <div className="w-full max-w-md bg-[#111111] border border-[#8A6D1F]/50 rounded-2xl p-5 mb-4">
        <p className="text-xs text-gray-400 mb-1">موجودی آماده برداشت</p>
        <p className="text-3xl font-extrabold text-white mb-1">
          {dbUser?.balance || "0.00"} <span className="text-lg text-[#E6B333]">JURY</span>
        </p>
        <div className="flex gap-2 mt-4"><TonConnectButton className="flex-1" /></div>
      </div>

      {!isVerified ? (
        <div className="w-full max-w-md bg-gradient-to-br from-[#1a1500] to-[#111111] border border-[#E6B333]/50 rounded-2xl p-5 mb-4">
          <div className="flex items-center gap-3 mb-3">
            <ShieldCheck size={20} className="text-[#E6B333]" />
            <h2 className="text-sm font-bold text-white">تایید کیف پول (Verification)</h2>
          </div>
          <p className="text-[10px] text-gray-400 mb-4">هزینه تایید: <span className="text-[#E6B333] font-bold">0.1 TON</span></p>
          <button onClick={handleVerify} disabled={isLoading} className="w-full bg-gradient-to-r from-[#B8860B] to-[#F5D061] text-black font-bold text-sm py-3 rounded-xl disabled:opacity-50">
            {isLoading ? "در حال پردازش..." : "پرداخت 0.1 TON و تایید ولت"}
          </button>
        </div>
      ) : (
        <div className="w-full max-w-md bg-green-500/10 border border-green-500/30 rounded-2xl p-4 mb-4 flex items-center gap-3">
          <CheckCircle2 className="text-green-500" size={24} />
          <p className="text-sm font-bold text-green-500">کیف پول شما تایید شده است!</p>
        </div>
      )}

      <div className="w-full max-w-md bg-[#111111] border border-white/10 rounded-2xl p-4 mb-4">
        <h2 className="text-sm font-bold text-white mb-3 flex items-center gap-2"><ArrowUpRight size={16} className="text-[#E6B333]" /> درخواست برداشت</h2>
        <div className="space-y-3 text-xs">
          <div className="flex justify-between"><span className="text-gray-400">حداقل برداشت</span><span className="text-white">۱۰۰۰ JURY</span></div>
          <div className="flex justify-between"><span className="text-gray-400">کارمزد</span><span className="text-white">۵٪</span></div>
        </div>
        <div className="mt-4 bg-[#E6B333]/10 border border-[#E6B333]/20 rounded-xl p-3 flex items-start gap-2">
          <Lock size={16} className="text-[#E6B333]" />
          <p className="text-[10px] text-gray-300">برای برداشت، باید حداقل ۸۸ توکن JURY هولد کنید.</p>
        </div>
        <button disabled={!isVerified} className={`w-full font-bold text-sm py-3 rounded-xl mt-4 ${isVerified ? "bg-[#E6B333] text-black" : "bg-[#1A1A1A] text-gray-500"}`}>
          {isVerified ? "ثبت درخواست برداشت" : "برداشت (نیاز به تایید ولت)"}
        </button>
      </div>
    </main>
  );
}
