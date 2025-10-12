"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Wallet, CheckCircle } from "lucide-react"
import { ConnectButton } from "@rainbow-me/rainbowkit"

interface WalletConnection {
  address: string
  isConnected: boolean
  chainId: number
}

interface WalletConnectorProps {
  onWalletConnected: (connection: WalletConnection) => void
}

export function WalletConnector({ onWalletConnected }: WalletConnectorProps) {
  const [isConnecting, setIsConnecting] = useState(false)
  const [walletConnection, setWalletConnection] = useState<WalletConnection | null>()

  const connectWallet = async () => {
    setIsConnecting(true)

    // Simulate connection delay
    await new Promise((resolve) => setTimeout(resolve, 1500))

    const fakeAddress = "0x" + Math.random().toString(16).substr(2, 40)

    const connection: WalletConnection = {
      address: fakeAddress,
      isConnected: true,
      chainId: 1,
    }

    setWalletConnection(connection)
    onWalletConnected(connection)
    setIsConnecting(false)
  }

  if (walletConnection?.isConnected) {
    return (
      <Card className="w-full max-w-md mx-auto">
        <CardHeader className="text-center">
          <div className="mx-auto w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mb-4">
            <CheckCircle className="w-6 h-6 text-emerald-600" />
          </div>
          <CardTitle className="text-emerald-700">Wallet Connected</CardTitle>
          <CardDescription>Ready to participate in blockchain voting</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-gray-50 p-3 rounded-lg">
            <p className="text-sm text-gray-600 mb-1">Connected Address:</p>
            <p className="font-mono text-sm break-all">{walletConnection.address}</p>
          </div>
          <div className="flex items-center justify-center text-sm text-emerald-600">
            <CheckCircle className="w-4 h-4 mr-2" />
            Authentication Successful
          </div>
        </CardContent>
      </Card>
    )
  }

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

         <ConnectButton showBalance={false} />

        <Button onClick={connectWallet} disabled={isConnecting} className="w-full" size="lg">
          {isConnecting ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              Connecting...
            </>
          ) : (
            <>
              <Wallet className="w-4 h-4 mr-2" />
             
            </>
          )}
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
