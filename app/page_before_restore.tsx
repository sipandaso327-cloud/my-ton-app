
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Bell, Globe, Users, Wallet, LockKeyhole,
  UserRoundCog, BookOpen, ShieldCheck, House,
  ChartColumnIncreasing, Trophy, Settings,
  Pickaxe, ChevronLeft, Crown, Timer,
  BadgeCheck, Gift, X,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useTonConnectUI, useTonWallet } from "@tonconnect/ui-react";

const levels = [
  { level: 1, daily: 33, deposit: "رایگان" },
  { level: 2, daily: 54, deposit: "27 JURY" },
  { level: 3, daily: 68, deposit: "34 JURY" },
  { level: 4, daily: 89, deposit: "44.5 JURY" },
  { level: 5, daily: 111, deposit: "55.5 JURY" },
];

const gold = "#e7c47c";

const services = [
  { title: "دعوت دوستان", icon: Users, href: "/friends" },
  { title: "موجودی", icon: Wallet, href: "/wallet" },
  { title: "قفل توکن", icon: LockKeyhole, modal: true },
  { title: "پنل کاربری", icon: UserRoundCog, href: "/menu" },
  { title: "راهنما", icon: BookOpen, href: "/menu" },
  { title: "پنل مدیریت", icon: ShieldCheck, href: "/menu" },
];

function GoldIcon({
  icon: Icon,
  size = 30,
}: {
  icon: any;
  size?: number;
}) {
  return (
    <Icon size={size} strokeWidth={1.8} color={gold} className="shrink-0" />
  );
}

export default function Home() {
  const [tonConnectUI] = useTonConnectUI();
  const wallet = useTonWallet();

  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showVault, setShowVault] = useState(false);
  const [seconds, setSeconds] = useState(7 * 3600 + 24 * 60 + 17);

  useEffect(() => {
    async function loadUser() {
      try {
        const tg = (window as any).Telegram?.WebApp;
        tg?.ready();

        const telegramUser = tg?.initDataUnsafe?.user;

        if (!telegramUser?.id) {
          setLoading(false);
          return;
        }

        const { data, error } = await supabase
          .from("users")
          .select("*")
          .eq("telegram_id", telegramUser.id)
          .maybeSingle();

        if (!error && data) setUser(data);
      } catch (error) {
        console.error("User loading error:", error);
      } finally {
        setLoading(false);
      }
    }

    loadUser();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setSeconds((value) => (value > 0 ? value - 1 : 0));
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const currentLevel = Math.min(5, Math.max(1, Number(user?.level) || 1));
  const levelData = levels[currentLevel - 1];
  const balance = Number(user?.balance ?? 0);
  const verified = Boolean(user?.verified);

  const formatTime = (value: number) => {
    const h = Math.floor(value / 3600);
    const m = Math.floor((value % 3600) / 60);
    const s = value % 60;

    return [h, m, s].map((v) => String(v).padStart(2, "0")).join(":");
  };

  function handleMining() {
    if (!wallet) {
      tonConnectUI.openModal();
      return;
    }

    if (!verified) {
      alert("ابتدا باید حساب کاربری خود را تأیید کنید.");
      return;
    }

    alert("سیستم استخراج هنوز در حال توسعه است.");
  }

  return (
    <main
      dir="rtl"
      className="min-h-screen overflow-x-hidden text-white pb-28"
      style={{
        background:
          "radial-gradient(ellipse at 50% 30%, #18243a 0%, #080d18 58%, #03060d 100%)",
      }}
    >
      <div className="max-w-xl mx-auto px-4">

        {/* Header */}
        <header className="flex items-center justify-between pt-6 pb-5">
          <div className="flex items-center gap-3">
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center relative"
              style={{
                color: gold,
                border: `2px solid ${gold}`,
                background: "linear-gradient(145deg,#493719,#080d18)",
                boxShadow: "0 0 20px #d6ad5c55",
              }}
            >
              <Crown size={19} className="absolute -top-1" color={gold} />
              <span className="text-4xl font-black">J</span>
            </div>

            <div>
              <h1 className="text-2xl font-black text-[#e8c47c]">
                JURY TOKEN
              </h1>
              <p className="text-[10px] tracking-[3px] text-[#b99b66]">
                MINE • EARN • GROW
              </p>
            </div>
          </div>

          <div className="flex gap-2">
            <button className="w-11 h-11 rounded-2xl border border-[#8c7045] bg-[#121a28] flex items-center justify-center">
              <GoldIcon icon={Bell} size={22} />
            </button>
            <button className="w-11 h-11 rounded-2xl border border-[#8c7045] bg-[#121a28] flex items-center justify-center">
              <GoldIcon icon={Globe} size={22} />
            </button>
          </div>
        </header>

        {/* Profile */}
        <section className="rounded-3xl border border-[#9d804d] bg-gradient-to-r from-[#222a35] to-[#101725] p-3 flex items-center justify-between shadow-lg">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-14 h-14 shrink-0 rounded-full border-2 border-[#d5ad65] bg-[#080d18] flex items-center justify-center">
              <UserRoundCog size={32} color={gold} />
            </div>

            <div className="min-w-0">
              <div className="font-bold text-sm truncate">
                {loading ? "..." : user?.username || "Player_12345"}
                <BadgeCheck size={16} className="inline mr-1" color={gold} />
              </div>
              <p className="text-[#e4c17b] text-sm mt-1 flex items-center gap-1">
                <Crown size={15} /> Level {currentLevel}
              </p>
            </div>
          </div>

          <Link
            href="/wallet"
            className="shrink-0 rounded-2xl border border-[#8c7045] bg-[#080d17] px-3 py-3 text-xs font-bold text-[#edca80] flex items-center gap-2"
          >
            <Wallet size={19} />
            {balance.toLocaleString("en-US")} JURY
            <ChevronLeft size={16} />
          </Link>
        </section>

        {/* Hero */}
        <section className="relative mt-5 min-h-[390px] overflow-hidden rounded-3xl border border-[#80643d]">
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                "linear-gradient(180deg,rgba(4,8,17,.08),rgba(4,8,17,.35) 45%,rgba(4,8,17,.96)),url('/knight.png')",
              backgroundPosition: "center",
              backgroundSize: "cover",
            }}
          />

          <div className="relative min-h-[390px] p-4 flex flex-col justify-end">
            <div className="flex items-center justify-between gap-3">
              <div className="w-[48%] flex flex-col items-center">
                <div
                  className="w-36 h-36 rounded-full flex items-center justify-center"
                  style={{
                    background:
                      "radial-gradient(circle,#59421e,#17120d 68%,#080b12)",
                    border: "5px solid #d4ad65",
                    boxShadow: "0 0 35px #d4ad6570",
                  }}
                >
                  <div className="text-center">
                    <Crown size={35} color={gold} className="mx-auto" />
                    <span className="text-7xl font-black text-[#e8c47c]">J</span>
                  </div>
                </div>
                <p className="text-[#e8c47c] font-black text-2xl mt-3">JURY</p>
              </div>

              <div className="w-[52%] space-y-3">
                <p className="text-2xl font-black italic">Earn More</p>
                <p className="text-4xl font-black italic text-[#e8c47c]">
                  JURY
                </p>

                <div className="rounded-2xl border border-[#b89558] bg-[#090e19]/90 p-3">
                  <p className="text-xs text-gray-300 flex items-center gap-2">
                    <Pickaxe size={18} color={gold} />
                    درآمد امروز
                  </p>
                  <p className="text-xl font-black text-[#efc978] mt-1">
                    +{levelData.daily} JURY
                  </p>
                </div>

                <div className="rounded-2xl border border-[#b89558] bg-[#090e19]/90 p-3">
                  <p className="text-xs text-gray-300 flex items-center gap-2">
                    <Timer size={17} color={gold} />
                    تا برداشت بعدی:
                  </p>
                  <p className="text-lg font-bold mt-1" dir="ltr">
                    {formatTime(seconds)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Mining */}
        <button
          onClick={handleMining}
          className="w-full mt-5 py-5 rounded-2xl text-xl font-black text-[#211607] border-2 border-[#ffe1a0] active:scale-[.98] transition flex items-center justify-center gap-3"
          style={{
            background:
              "linear-gradient(110deg,#9c7132,#f9d98e,#c3944d,#ffe5a6)",
            boxShadow: "0 5px 25px #c99b4560",
          }}
        >
          <Pickaxe size={27} />
          استخراج JURY
          <ChevronLeft size={25} />
        </button>

        {/* Wallet Verification Banner */}
        {!verified && (
          <Link
            href="/wallet"
            className="mt-4 block rounded-2xl border border-[#c6a66b]/70 bg-gradient-to-r from-[#252019] to-[#111a29] p-4 shadow-lg active:scale-[.99] transition"
          >
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 shrink-0 rounded-xl bg-[#e7c47c]/10 border border-[#e7c47c]/40 flex items-center justify-center">
                <ShieldCheck size={27} color={gold} />
              </div>

              <div className="flex-1">
                <h3 className="font-black text-[#e8c47c] text-sm">
                  Wallet Verification
                </h3>

                <p className="text-xs text-gray-300 leading-6 mt-1">
                  برای فعال‌سازی Claim دوم، کیف پول خود را تأیید کنید.
                </p>

                <p className="text-xs text-[#e8c47c] font-bold mt-1">
                  Verification Fee: 0.1 TON
                </p>
              </div>

              <ChevronLeft size={22} color={gold} />
            </div>

            <div className="mt-3 border-t border-[#c6a66b]/20 pt-3">
              <p className="text-[11px] text-gray-400 leading-5">
                این مبلغ برای جلوگیری از حملات ربات‌ها و ارسال اسپم دریافت می‌شود.
              </p>
            </div>
          </Link>
        )}

        {/* Services */}
        <section className="mt-7">
          <div className="grid grid-cols-3 gap-3">
            {services.map((item) => {
              const Icon = item.icon;

              const card = (
                <>
                  <Icon size={39} strokeWidth={1.7} color={gold} />
                  <span className="text-xs font-bold">{item.title}</span>
                  <ChevronLeft
                    size={15}
                    className="absolute left-2 top-1/2 -translate-y-1/2"
                    color="#b89558"
                  />
                </>
              );

              const className =
                "relative min-h-[112px] rounded-2xl border border-[#a4814d] bg-gradient-to-b from-[#192337] to-[#090e18] flex flex-col items-center justify-center gap-3 shadow-lg active:scale-95 transition";

              return item.href ? (
                <Link key={item.title} href={item.href} className={className}>
                  {card}
                </Link>
              ) : (
                <button
                  key={item.title}
                  onClick={() => setShowVault(true)}
                  className={className}
                >
                  {card}
                </button>
              );
            })}
          </div>
        </section>

        {/* Referral */}
        <Link
          href="/friends"
          className="mt-7 rounded-3xl border border-[#b28c4d] bg-gradient-to-r from-[#111a29] to-[#202536] p-4 flex items-center gap-3 shadow-lg"
        >
          <Gift size={62} strokeWidth={1.5} color={gold} />

          <div className="flex-1">
            <h2 className="font-black text-lg text-[#e9c77f]">
              کمیسیون دعوت
            </h2>
            <p className="text-xs text-gray-300 leading-6 mt-1">
              ۸٪ از استخراج مستقیم دوستان دعوت‌شده
              <br />
              و ۸٪ از واریز یا قفل آن‌ها
            </p>
            <span className="inline-block mt-2 rounded-full border border-[#bd9858] px-3 py-1 text-xs text-[#e8c47c]">
              سطح شما: L{currentLevel}
            </span>
          </div>

          <Users size={27} color={gold} />
        </Link>

        {/* Wallet */}
        <button
          onClick={() => tonConnectUI.openModal()}
          className="w-full mt-5 rounded-2xl border border-[#a4814d] bg-[#111a29] py-4 text-sm font-bold text-[#e8c47c] flex items-center justify-center gap-2"
        >
          <Wallet size={21} />
          {wallet ? "کیف پول متصل است" : "اتصال کیف پول TON"}
        </button>
      </div>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#a4814d] bg-[#080d18]/95 backdrop-blur-xl">
        <div className="max-w-xl mx-auto h-20 px-4 flex items-center justify-between">
          <Link href="/" className="flex flex-col items-center gap-1 text-[#e8c47c]">
            <House size={26} />
            <span className="text-xs">خانه</span>
          </Link>

          <Link href="/menu" className="flex flex-col items-center gap-1 text-[#c4a66c]">
            <ChartColumnIncreasing size={26} />
            <span className="text-xs">آمار</span>
          </Link>

          <Link
            href="/"
            className="w-16 h-16 -mt-8 rounded-full border-2 border-[#e6c17a] bg-gradient-to-br from-[#493719] to-[#080d18] flex items-center justify-center"
            style={{ boxShadow: "0 0 22px #d6ad5c80" }}
          >
            <span className="text-4xl font-black text-[#e9c77f]">J</span>
          </Link>

          <Link href="/friends" className="flex flex-col items-center gap-1 text-[#c4a66c]">
            <Trophy size={26} />
            <span className="text-xs">جوایز</span>
          </Link>

          <Link href="/menu" className="flex flex-col items-center gap-1 text-[#c4a66c]">
            <Settings size={26} />
            <span className="text-xs">تنظیمات</span>
          </Link>
        </div>
      </nav>

      {/* Vault Modal */}
      {showVault && (
        <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl border border-[#c6a66b] bg-[#111a29] p-5">
            <div className="flex justify-between items-center mb-5">
              <h2 className="text-xl font-black text-[#e0bd79]">
                ROYAL VAULT
              </h2>
              <button onClick={() => setShowVault(false)}>
                <X size={25} color={gold} />
              </button>
            </div>

            <div className="space-y-3">
              {levels.map((item) => (
                <div
                  key={item.level}
                  className={`rounded-xl border p-4 flex justify-between items-center ${
                    currentLevel === item.level
                      ? "border-[#d6b574] bg-[#b18b4e]/10"
                      : "border-white/10 bg-white/5"
                  }`}
                >
                  <div>
                    <p className="font-bold">LEVEL {item.level}</p>
                    <p className="text-xs text-gray-400 mt-1">
                      {item.deposit === "رایگان"
                        ? "بدون هزینه"
                        : `قفل: ${item.deposit}`}
                    </p>
                  </div>

                  <div className="text-left">
                    <p className="text-[#e0bd79] font-bold">
                      {item.daily} JURY
                    </p>
                    <p className="text-xs text-gray-500">روزانه</p>
                  </div>
                </div>
              ))}
            </div>

            <p className="text-xs text-gray-500 mt-4 text-center">
              ارتقای سطح در نسخه بعدی فعال خواهد شد.
            </p>
          </div>
        </div>
      )}
    </main>
  );
}
