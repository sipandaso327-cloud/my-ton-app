"use client";

import { TonConnectUIProvider } from "@tonconnect/ui-react";

export default function TonProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <TonConnectUIProvider
      manifestUrl="https://my-ton-app.pages.dev/jury-manifest.json"
    >
      {children}
    </TonConnectUIProvider>
  );
}
