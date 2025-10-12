"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Wallet, CheckCircle } from "lucide-react"
import { useConnectModal } from "@rainbow-me/rainbowkit"

export function WalletConnector() {
  const { openConnectModal } = useConnectModal()

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center">
        <div className="mx-auto w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-4">
          <Wallet className="w-6 h-6 text-blue-600" />
        </div>
        <CardTitle>Connect Your Wallet</CardTitle>
        <CardDescription>Connect your MetaMask wallet to participate in secure blockchain voting</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-3">
          <div className="flex items-center text-sm text-gray-600">
            <CheckCircle className="w-4 h-4 mr-2 text-emerald-500" />
            Secure blockchain authentication
          </div>
          <div className="flex items-center text-sm text-gray-600">
            <CheckCircle className="w-4 h-4 mr-2 text-emerald-500" />
            Cryptographic vote verification
          </div>
          <div className="flex items-center text-sm text-gray-600">
            <CheckCircle className="w-4 h-4 mr-2 text-emerald-500" />
            Transparent and immutable records
          </div>
        </div>

        <Button onClick={openConnectModal} className="w-full" size="lg">
          <Wallet className="w-4 h-4 mr-2" />
          Connect Wallet
        </Button>

        <p className="text-xs text-gray-500 text-center">
          Don't have MetaMask?{" "}
          <a
            href="https://metamask.io"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:underline"
          >
            Install it here
          </a>
        </p>
      </CardContent>
    </Card>
  )
}
