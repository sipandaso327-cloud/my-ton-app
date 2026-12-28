"use client";

import { useEffect, useState } from "react";
import { useTonAddress, useTonConnectUI } from "@tonconnect/ui-react";
import { User, Pickaxe, Clock, Zap, Home as HomeIcon, Users, Wallet as WalletIcon, Settings, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function Home() {
  const [tgUser, setTgUser] = useState<any>(null);
  const [dbUser, setDbUser] = useState<any>(null);
  const [timeLeft, setTimeLeft] = useState("00:00:00");
  const [isMining, setIsMining] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const userFriendlyAddress = useTonAddress();
  const [tonConnectUI] = useTonConnectUI();

  // ۱. گرفتن اطلاعات کاربر و اتصال به دیتابیس
  useEffect(() => {
    if (window.Telegram?.WebApp) {
      const tg = window.Telegram.WebApp;
      tg.ready();
      tg.expand();
      
      if (tg.initDataUnsafe?.user) {
        const user = tg.initDataUnsafe.user;
        setTgUser(user);
        const startParam = tg.initDataUnsafe.start_param;

        const checkUser = async () => {
          const { data } = await supabase.from('users').select('*').eq('id', user.id).single();

          if (data) {
            setDbUser(data);
            // محاسبه زمان باقی‌مانده ماینینگ
            if (data.mining_started_at) {
              const startTime = new Date(data.mining_started_at).getTime();
              const now = new Date().getTime();
              const elapsed = Math.floor((now - startTime) / 1000);
              if (elapsed < 28800) { // 8 ساعت = 28800 ثانیه
                setIsMining(true);
                startTimer(28800 - elapsed);
              }
            }
          } else {
            // ساخت کاربر جدید
            const { data: newUser } = await supabase
              .from('users')
              .insert([{ 
                id: user.id, 
                first_name: user.first_name, 
                username: user.username, 
                balance: 0,
                is_verified: false,
                referrer_id: startParam ? parseInt(startParam) : null 
              }])
              .select()
              .single();
            if (newUser) setDbUser(newUser);
          }
          setIsLoading(false);
        };
        checkUser();
      } else {
        setIsLoading(false);
      }
    } else {
      setIsLoading(false);
    }
  }, []);

  // ۲. تایمر ماینینگ
  const startTimer = (seconds: number) => {
    let time = seconds;
    const interval = setInterval(() => {
      time -= 1;
      if (time <= 0) {
        clearInterval(interval);
        setIsMining(false);
        setTimeLeft("00:00:00");
      } else {
        const h = Math.floor(time / 3600).toString().padStart(2, "0");
        const m = Math.floor((time % 3600) / 60).toString().padStart(2, "0");
        const s = (time % 60).toString().padStart(2, "0");
        setTimeLeft(`${h}:${m}:${s}`);
      }
    }, 1000);
  };

  // ۳. دکمه شروع ماینینگ
  const handleMine = async () => {
    if (!userFriendlyAddress) return tonConnectUI.openModal();
    if (!isMining && tgUser) {
      const now = new Date().toISOString();
      await supabase.from('users').update({ mining_started_at: now }).eq('id', tgUser.id);
      setIsMining(true);
      startTimer(28800);
    }
  };

  // ۴. دکمه Claim (دریافت پاداش)
  const handleClaim = async () => {
    if (isMining && tgUser) {
      const reward = 33; // پاداش Level 1
      const newBalance = (Number(dbUser.balance) || 0) + reward;
      
      await supabase.from('users').update({ 
        balance: newBalance,
        mining_started_at: null 
      }).eq('id', tgUser.id);

      // کمیسیون ۸ درصد برای معرف
      if (dbUser.referrer_id) {
        const commission = reward * 0.08;
        // برای سادگی فعلاً لاگ می‌کنیم، بعداً به دیتابیس اضافه می‌شه
        console.log(`Commission of ${commission} JURY to ${dbUser.referrer_id}`);
      }

      setDbUser({ ...dbUser, balance: newBalance });
      setIsMining(false);
      setTimeLeft("00:00:00");
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#060913] text-white">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#E6B333]"></div>
      </div>
    );
  }

  return (
    <main className="flex flex-col items-center justify-between min-h-screen bg-[#060913] text-white pb-20 relative overflow-hidden">
      
      {/* نور پس‌زمینه */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-[#E6B333]/20 blur-[100px] rounded-full pointer-events-none"></div>

      <div className="w-full flex flex-col items-center pt-8 z-10">
        
        {/* لوگو */}
        <div className="w-24 h-24 rounded-full border-2 border-[#E6B333] bg-black flex items-center justify-center relative shadow-[0_0_30px_rgba(230,179,51,0.4)] mb-4">
          <span className="text-[#F5D061] font-extrabold text-5xl font-serif">J</span>
          <div className="absolute -top-3 text-[#F5D061] text-2xl drop-shadow-[0_0_10px_#E6B333]">👑</div>
        </div>
        
        <h1 className="text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#F5D061] to-[#B8860B] tracking-wide mb-1">
          JURY TOKEN
        </h1>
        <p className="text-[11px] text-gray-400 tracking-widest mb-6">Mine • Earn • Grow</p>

        {/* کارت موجودی */}
        <div className="w-[90%] max-w-md bg-[#0F1322] border border-[#E6B333]/20 rounded-2xl p-4 flex items-center justify-between shadow-lg">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-[#1A1F35] flex items-center justify-center text-[#E6B333]">
              <User size={24} />
            </div>
            <div>
              <p className="text-[11px] text-gray-400">Welcome Back!</p>
              <p className="text-xl font-bold text-white">
                {dbUser?.balance?.toLocaleString() || "0"} <span className="text-sm text-[#E6B333]">JURY</span>
              </p>
            </div>
          </div>
          <div className="w-8 h-8 rounded-full border border-[#E6B333] flex items-center justify-center text-[#E6B333] font-bold text-xs bg-[#E6B333]/10">J</div>
        </div>

        {/* بخش تایمر و دکمه */}
        <div className="w-[90%] max-w-md mt-6">
          {isMining ? (
             <div className="bg-[#0F1322] border border-[#E6B333]/20 rounded-2xl p-4 mb-4">
                <div className="flex justify-between items-center mb-3">
                  <p className="text-xs text-gray-400 flex items-center gap-1"><Clock size={14}/> Next Claim</p>
                  <p className="text-sm font-bold text-[#E6B333] font-mono">{timeLeft}</p>
                </div>
                <div className="flex justify-between items-center">
                  <p className="text-xs text-gray-400 flex items-center gap-1"><Zap size={14}/> Mining Level</p>
                  <p className="text-sm font-bold text-white">Level 1</p>
                </div>
             </div>
          ) : null}

          <button 
            onClick={isMining ? handleClaim : handleMine}
            className="w-full bg-gradient-to-r from-[#F5D061] to-[#B8860B] text-black font-extrabold text-lg py-4 rounded-2xl flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(230,179,51,0.3)] active:scale-95 transition-transform"
          >
            {isMining ? <><Zap size={20} fill="black"/> Claim</> : <><Pickaxe size={20}/> Mine Now</>}
          </button>
        </div>
      </div>

      {/* نوار پایین */}
      <div className="fixed bottom-0 w-full bg-[#0A0D18] border-t border-[#E6B333]/20 pb-safe z-50">
        <div className="flex justify-around items-center h-16 max-w-md mx-auto">
          <Link href="/" className="flex flex-col items-center gap-1 text-[#E6B333]"><HomeIcon size={22} /><span className="text-[10px] font-bold">Home</span></Link>
          <Link href="/friends" className="flex flex-col items-center gap-1 text-gray-500 hover:text-[#E6B333] transition"><Users size={22} /><span className="text-[10px] font-medium">Friends</span></Link>
          <Link href="/wallet" className="flex flex-col items-center gap-1 text-gray-500 hover:text-[#E6B333] transition"><WalletIcon size={22} /><span className="text-[10px] font-medium">Wallet</span></Link>
          <Link href="/menu" className="flex flex-col items-center gap-1 text-gray-500 hover:text-[#E6B333] transition"><Settings size={22} /><span className="text-[10px] font-medium">More</span></Link>
        </div>
      </div>
    </main>
  );
}
