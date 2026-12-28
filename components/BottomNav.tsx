"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Users, Wallet, Menu } from "lucide-react";

const items = [
  { name: "Home", path: "/", icon: Home },
  { name: "Friends", path: "/friends", icon: Users },
  { name: "Wallet", path: "/wallet", icon: Wallet },
  { name: "Menu", path: "/menu", icon: Menu },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t-2 border-[#168b50] px-3 pb-2">
      <div className="max-w-md mx-auto h-[70px] flex items-center justify-around">
        {items.map((item) => {
          const active = pathname === item.path;
          const Icon = item.icon;

          return (
            <Link
              key={item.path}
              href={item.path}
              className={`flex flex-col items-center justify-center gap-1 min-w-[65px] ${
                active ? "text-[#d92332]" : "text-[#168b50]"
              }`}
            >
              <Icon size={25} strokeWidth={active ? 3 : 2} />
              <span className="text-[11px] font-bold">
                {item.name}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
