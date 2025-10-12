
"use client";

import * as React from "react";
import {
  RainbowKitProvider,
  getDefaultWallets,
  getDefaultConfig,
  connectorsForWallets,
} from "@rainbow-me/rainbowkit";
import {
  argentWallet,
  trustWallet,
  ledgerWallet,
} from "@rainbow-me/rainbowkit/wallets";
import { createConfig, http, WagmiProvider } from "wagmi";
import {
  mainnet,
  polygon,
  optimism,
  arbitrum,
  base,
  zora,
  sepolia,
} from "wagmi/chains";
import { anvil } from "./anvil";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ContractFunctionZeroDataError } from "viem";



const projectId = 'YOUR_PROJECT_ID';





export const config = createConfig({
  chains: [sepolia],
    transports: {
      // [mainnet.id]: http(),
      // [anvil.id]: http('http://localhost:8545'),
      [sepolia.id]: http('https://ethereum-sepolia-rpc.publicnode.com')},
});



const queryClient = new QueryClient();

export function RainbowKitProviders({ children }: { children: React.ReactNode }) {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider >{children}</RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}
