
"use client";

import * as React from "react";
import {
  RainbowKitProvider,
  connectorsForWallets,
} from "@rainbow-me/rainbowkit";
import {
  injectedWallet,
  walletConnectWallet,
} from "@rainbow-me/rainbowkit/wallets";
import { createConfig, http, WagmiProvider, cookieStorage, createStorage } from "wagmi";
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

const projectId = process.env.NEXT_PUBLIC_PROJECT_ID!;

const connectors = connectorsForWallets(
  [
    {
      groupName: 'Suggested',
      wallets: [injectedWallet, walletConnectWallet],
    },
  ],
  {
    appName: 'Web3 Voting App',
    projectId,
  },
);

const network = process.env.NEXT_PUBLIC_NETWORK || "anvil";

const chains: readonly [any, ...any[]] = network === "anvil" ? [anvil] : [sepolia];
const rpcUrl = process.env.NEXT_PUBLIC_RPC_URL || "http://localhost:8545";
const transports = network === "anvil" ? { [anvil.id]: http(rpcUrl) } : { [sepolia.id]: http(rpcUrl) };

const config = createConfig({
  connectors,
  chains,
  transports: transports as any,
  ssr: true,
  storage: createStorage({
    storage: cookieStorage,
  }),
});

const queryClient = new QueryClient();

export function RainbowKitProviders({ children }: { children: React.ReactNode }) {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider>{children}</RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}
