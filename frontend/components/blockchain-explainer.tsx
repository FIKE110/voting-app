"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Shield, Eye, Lock, CheckCircle } from "lucide-react"
import { blockchain } from "@/lib/blockchain"
import { useCall } from "wagmi"
import { get } from "http"
import { useEffect, useState } from "react"
import { decodeFunctionResult, encodeFunctionData } from "viem"
import  abi from "@/abi.json"
import { usePublicClient } from "wagmi"

interface BlockchainExplainerProps {
  hasVoted: boolean
  voterId?: string
}

export function BlockchainExplainer({ hasVoted, voterId }: BlockchainExplainerProps) {
  const [totalVotes,setTotalVotes] =useState(null) 
  const totalBlocks = blockchain.getBlockchain().length
  const isChainValid = blockchain.isChainValid()
   const publicClient = usePublicClient()
  const data = encodeFunctionData({
  abi: abi.abi,
  functionName: 'getTotalVotes',
  // args: [0], // e.g. index 0 for "Alice"
})


  const { data: result, isLoading, error ,refetch} = useCall({
    account: "0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266",
    to: "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512",
    data,
  })


  useEffect(() => {
    const interval = setInterval(() => {
      refetch()
    }, 5000)
    return () => clearInterval(interval)
  }, [refetch])

  if (result) {
//   //   const decoded = decodeFunctionResult({
//   // abi: abi.abi,
//   // functionName: 'candidates',  // must match your contract’s function
//   // data: result.data as `0x${string}`,
// })
    // console.log("Decoded data:", decoded)
if(!publicClient) return
    publicClient.readContract({
  address: "0x57Eb6613b2B7F1C32ed1B94D14304dEcd10bb4e4",
  abi: abi.abi,
  functionName: 'getTotalVotes',
}).then((result) => {
  console.log("Total votes from contract:", result)
  setTotalVotes(Number(result) as any)
}).catch((error) => {
  console.error("Error reading contract:", error)
})
  }

  // Reactively render based on call state
  if (isLoading) return <p>Loading blockchain data...</p>
  if (error) return <p>Error: {error.message}</p>

  return (
    <Card className="mb-6 border-primary/20">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-primary" />
          Blockchain Security Status
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
          <div className="text-center p-3 border rounded-lg">
            <p className="text-2xl font-bold text-primary">{totalBlocks}</p>
            <p className="text-sm text-muted-foreground">Blocks</p>
          </div>
          <div className="text-center p-3 border rounded-lg">
            <p className="text-2xl font-bold text-primary">{totalVotes}</p>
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
