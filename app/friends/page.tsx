"use client";

import { useEffect, useState } from "react";
import { Copy, Send, Users, Wallet, Crown, Sparkles } from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function Friends() {
  const [user, setUser] = useState<any>(null);
  const [dbUser, setDbUser] = useState<any>(null);
  const [copied, setCopied] = useState(false);
  const [referralsCount, setReferralsCount] = useState(0);
  const [totalCommission, setTotalCommission] = useState(0);

  useEffect(() => {
    if (window.Telegram?.WebApp) {
      const tg = window.Telegram.WebApp;
      tg.ready();
      tg.expand();
      
      if (tg.initDataUnsafe?.user) {
        const tgUser = tg.initDataUnsafe.user;
        setUser(tgUser);

        // گرفتن اطلاعات کاربر و لیست دعوت‌شده‌ها
        const fetchData = async () => {
          // اطلاعات خود کاربر
          const { data: userData } = await supabase.from('users').select('*').eq('id', tgUser.id).single();
          if (userData) setDbUser(userData);

          // تعداد افرادی که این کاربر دعوت کرده
          const { data: refs, count } = await supabase.from('users').select('*', { count: 'exact' }).eq('referrer_id', tgUser.id);
          if (refs) {
            setReferralsCount(refs.length);
            // محاسبه مجموع کمیسیون (۸ درصد از موجودی هر نفر)
            const commission = refs.reduce((acc, curr) => acc + (Number(curr.balance) * 0.08), 0);
            setTotalCommission(commission);
          }
        };
        fetchData();
      }
    }
  }, []);

  const referralCode = user?.id || "123456";
  const inviteLink = `https://t.me/Jurytoken_offcailbot?startapp=${referralCode}`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(inviteLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const shareToTelegram = () => {
    const text = `به Jury Token بپیوند! ⛏️\nMine • Earn • Grow\n${inviteLink}`;
    window.open(`https://t.me/share/url?url=${encodeURIComponent(inviteLink)}&text=${encodeURIComponent(text)}`, '_blank');
  };

  return (
    <main className="flex flex-col items-center pt-6 px-4 pb-28 min-h-screen text-white bg-[#060913]">
      
      {/* هدر */}
      <div className="w-full max-w-md bg-gradient-to-r from-[#1a1500] to-[#0a0a0a] border border-[#E6B333]/40 rounded-2xl p-4 mb-4 flex items-center gap-4 shadow-[0_0_15px_rgba(230,179,51,0.15)]">
        <div className="w-12 h-12 rounded-full bg-[#E6B333]/20 border border-[#E6B333]/40 flex items-center justify-center text-[#E6B333]">
          <Crown size={24} />
        </div>
        <div>
          <h1 className="text-lg font-extrabold text-white flex items-center gap-2">دعوت از دوستان <Sparkles size={14} className="text-[#E6B333]" /></h1>
          <p className="text-[11px] text-gray-400 mt-0.5">دوستان خود را دعوت کنید و پاداش بگیرید</p>
        </div>
      </div>

      {/* کارت کپی لینک */}
      <div className="w-full max-w-md bg-[#111111] border border-[#8A6D1F]/50 rounded-2xl p-4 mb-4">
        <div className="flex gap-2 mb-4">
          <button onClick={copyToClipboard} className="flex-1 bg-[#1A1A1A] hover:bg-[#222] text-white text-xs font-bold py-3 rounded-xl border border-white/5 transition flex items-center justify-center gap-2">
            <Copy size={16} /> {copied ? "کپی شد!" : "کپی لینک"}
          </button>
          <button onClick={shareToTelegram} className="flex-1 bg-gradient-to-r from-[#B8860B] via-[#F5D061] to-[#B8860B] text-black text-xs font-extrabold py-3 rounded-xl shadow-[0_0_15px_rgba(230,179,51,0.3)] transition flex items-center justify-center gap-2">
            <Send size={16} /> اشتراک در تلگرام
          </button>
        </div>

        <div className="bg-black/60 border border-[#8A6D1F]/30 rounded-xl p-4 flex justify-between items-center">
          <div>
            <p className="text-[10px] text-gray-400 mb-1">کد معرف اختصاصی شما</p>
            <p className="text-xl font-extrabold text-white tracking-widest">{referralCode}</p>
          </div>
          <div className="bg-gradient-to-r from-[#E6B333]/20 to-[#8A6D1F]/20 border border-[#E6B333]/30 rounded-lg px-3 py-1.5 text-center">
            <p className="text-[#F5D061] text-[12px] font-extrabold">۸٪</p>
            <p className="text-[8px] text-gray-400">از درآمد دوستان</p>
          </div>
        </div>
      </div>

      {/* آمار */}
      <div className="w-full max-w-md grid grid-cols-2 gap-3 mb-5">
        <div className="bg-[#111111] border border-white/5 rounded-2xl p-4 text-center">
          <p className="text-[10px] text-gray-400 mb-2 flex items-center justify-center gap-1"><Users size={12} className="text-[#E6B333]"/> تعداد دعوت‌ها</p>
          <p className="text-3xl font-extrabold text-white mb-1">{referralsCount}</p>
          <p className="text-[10px] text-green-500 flex items-center justify-center gap-1"><span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span> فعال</p>
        </div>
        
        <div className="bg-[#111111] border border-white/5 rounded-2xl p-4 text-center">
          <p className="text-[10px] text-gray-400 mb-2 flex items-center justify-center gap-1"><Wallet size={12} className="text-[#E6B333]"/> کمیسیون دریافتی</p>
          <p className="text-3xl font-extrabold text-[#E6B333] mb-1">{totalCommission.toFixed(2)}</p>
          <p className="text-[10px] text-gray-500">JURY</p>
        </div>
      </div>

    </main>
  );
}
