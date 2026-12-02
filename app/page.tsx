"use client";

import { useEffect, useState } from "react";
import { useTonAddress, useTonConnectUI } from "@tonconnect/ui-react";
import { User, Pickaxe, Clock, Zap, Home, Users, Wallet as WalletIcon, Settings } from "lucide-react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function Home() {
  const [user, setUser] = useState<any>(null);
  const [dbUser, setDbUser] = useState<any>(null);
  const [timeLeft, setTimeLeft] = useState("07:59:12");
  const [isMining, setIsMining] = useState(false);
  
  const userFriendlyAddress = useTonAddress();
  const [tonConnectUI] = useTonConnectUI();

  // ۱. گرفتن اطلاعات کاربر از تلگرام و دیتابیس
  useEffect(() => {
    if (window.Telegram?.WebApp) {
      const tg = window.Telegram.WebApp;
      tg.ready();
      tg.expand();
      
      if (tg.initDataUnsafe?.user) {
        const tgUser = tg.initDataUnsafe.user;
        setUser(tgUser);

        const checkUser = async () => {
          const { data } = await supabase.from('users').select('*').eq('id', tgUser.id).single();
          if (data) {
            setDbUser(data);
            // محاسبه زمان باقی‌مانده اگر در حال ماینینگ بود
            if (data.mining_started_at) {
               setIsMining(true);
            }
          } else {
            const { data: newUser } = await supabase.from('users').insert([{ 
              id: tgUser.id, 
              first_name: tgUser.first_name, 
              username: tgUser.username,
              balance: 0 
            }]).select().single();
            if (newUser) setDbUser(newUser);
          }
        };
        checkUser();
      }
    }
  }, []);

  // ۲. تایمر (فعلاً برای نمایش)
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isMining) {
      let time = 28752; // 7 ساعت و 59 دقیقه و 12 ثانیه
      timer = setInterval(() => {
        time -= 1;
        const h = Math.floor(time / 3600).toString().padStart(2, "0");
        const m = Math.floor((time % 3600) / 60).toString().padStart(2, "0");
        const s = (time % 60).toString().padStart(2, "0");
        setTimeLeft(`${h}:${m}:${s}`);
        if (time <= 0) {
          clearInterval(timer);
          setIsMining(false);
        }
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isMining]);

  // ۳. هندل کردن دکمه ماین
  const handleMine = async () => {
    if (!userFriendlyAddress) {
      tonConnectUI.openModal();
      return;
    }
    if (!isMining) {
      setIsMining(true);
      setTimeLeft("08:00:00");
      await supabase.from('users').update({ mining_started_at: new Date().toISOString() }).eq('id', user.id);
    }
  };

  return (
    <main className="flex flex-col items-center justify-between min-h-screen bg-[#060913] text-white pb-20 relative overflow-hidden">
      
      {/* نور پس‌زمینه بالای صفحه */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-[#E6B333]/20 blur-[100px] rounded-full pointer-events-none"></div>

      {/* بخش بالا (لوگو و پروفایل) */}
      <div className="w-full flex flex-col items-center pt-8 z-10">
        
        {/* لوگو Jury Token */}
        <div className="w-24 h-24 rounded-full border-2 border-[#E6B333] bg-black flex items-center justify-center relative shadow-[0_0_30px_rgba(230,179,51,0.4)] mb-4">
          <span className="text-[#F5D061] font-extrabold text-5xl font-serif">J</span>
          <div className="absolute -top-3 text-[#F5D061] text-2xl drop-shadow-[0_0_10px_#E6B333]">👑</div>
        </div>
        
        <h1 className="text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#F5D061] to-[#B8860B] tracking-wide mb-1">
          JURY TOKEN
        </h1>
        <p className="text-[11px] text-gray-400 tracking-widest mb-6">Mine • Earn • Grow</p>

        {/* کارت خوش‌آمدگویی و موجودی */}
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
          <div className="w-8 h-8 rounded-full border border-[#E6B333] flex items-center justify-center text-[#E6B333] font-bold text-xs bg-[#E6B333]/10">
            J
          </div>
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
            onClick={handleMine}
            className="w-full bg-gradient-to-r from-[#F5D061] to-[#B8860B] text-black font-extrabold text-lg py-4 rounded-2xl flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(230,179,51,0.3)] active:scale-95 transition-transform"
          >
            {isMining ? <><Zap size={20} fill="black"/> Claim</> : <><Pickaxe size={20}/> Mine Now</>}
          </button>
        </div>
      </div>

      {/* نوار پایین (Bottom Nav) */}
      <div className="fixed bottom-0 w-full bg-[#0A0D18] border-t border-[#E6B333]/20 pb-safe z-50">
        <div className="flex justify-around items-center h-16 max-w-md mx-auto">
          <Link href="/" className="flex flex-col items-center gap-1 text-[#E6B333]">
            <Home size={22} />
            <span className="text-[10px] font-bold">Home</span>
          </Link>
          <Link href="/friends" className="flex flex-col items-center gap-1 text-gray-500 hover:text-[#E6B333] transition">
            <Users size={22} />
            <span className="text-[10px] font-medium">Friends</span>
          </Link>
          <Link href="/wallet" className="flex flex-col items-center gap-1 text-gray-500 hover:text-[#E6B333] transition">
            <WalletIcon size={22} />
            <span className="text-[10px] font-medium">Wallet</span>
          </Link>
          <Link href="/menu" className="flex flex-col items-center gap-1 text-gray-500 hover:text-[#E6B333] transition">
            <Settings size={22} />
            <span className="text-[10px] font-medium">More</span>
          </Link>
        </div>
      </div>

    </main>
  );
}
