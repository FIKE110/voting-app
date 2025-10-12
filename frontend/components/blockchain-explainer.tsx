"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Shield, Eye, Lock, CheckCircle, RefreshCw } from "lucide-react"
import { blockchain } from "@/lib/blockchain"
import { useReadContract } from "wagmi"
import { useEffect } from "react"
import abi from "@/abi.json"
import { Button } from "./ui/button"

interface BlockchainExplainerProps {
  hasVoted: boolean
  voterId?: string
}

export function BlockchainExplainer({ hasVoted, voterId }: BlockchainExplainerProps) {
  const totalBlocks = blockchain.getBlockchain().length
  const isChainValid = blockchain.isChainValid()

  const { data: totalVotes, isLoading, error, refetch } = useReadContract({
    address: process.env.NEXT_PUBLIC_CONTRACT_ADDRESS as `0x${string}`,
    abi: abi.abi,
    functionName: 'getTotalVotes',
  });

  useEffect(() => {
    const interval = setInterval(() => {
      refetch()
    }, 5000)
    return () => clearInterval(interval)
  }, [refetch])

  if (isLoading) return <p>Loading blockchain data...</p>
  if (error) return <p>Error: {error.message}</p>

  return (
    <Card className="mb-6 border-primary/20">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-primary" />
            Blockchain Security Status
          </div>
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
          <div className="text-center p-3 border rounded-lg">
            <p className="text-2xl font-bold text-primary">{totalBlocks}</p>
            <p className="text-sm text-muted-foreground">Blocks</p>
          </div>
          <div className="text-center p-3 border rounded-lg">
            <p className="text-2xl font-bold text-primary">{Number(totalVotes)}</p>
            <p className="text-sm text-muted-foreground">Votes</p>
          </div>
          <div className="text-center p-3 border rounded-lg">
            <Badge variant={isChainValid ? "default" : "destructive"} className="mb-1">
              {isChainValid ? "Secure" : "Error"}
            </Badge>
            <p className="text-sm text-muted-foreground">Chain Status</p>
          </div>
          <div className="text-center p-3 border rounded-lg">
            <Badge variant={hasVoted ? "default" : "secondary"} className="mb-1">
              {hasVoted ? "Voted" : "Pending"}
            </Badge>
            <p className="text-sm text-muted-foreground">Your Status</p>
          </div>
        </div>

        {hasVoted && (
          <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-primary mt-0.5" />
              <div>
                <h4 className="font-medium text-primary">Your Vote is Secured</h4>
                <p className="text-sm text-muted-foreground mt-1">
                  Your vote has been permanently recorded on block #{totalBlocks - 1} of the blockchain. It cannot be
                  altered, deleted, or tampered with by anyone.
                </p>
                {voterId && (
                  <p className="text-xs text-muted-foreground mt-2">
                    Voter ID: {voterId} • Block Hash:{" "}
                    {blockchain.getBlockchain()[totalBlocks - 1]?.hash.substring(0, 16)}...
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4">
          <div className="flex items-center gap-2 text-sm">
            <Shield className="w-4 h-4 text-green-500" />
            <span>Cryptographically Secured</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Eye className="w-4 h-4 text-blue-500" />
            <span>Publicly Verifiable</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Lock className="w-4 h-4 text-purple-500" />
            <span>Immutable Record</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
