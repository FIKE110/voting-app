"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Shield, Network, CheckCircle, Clock, AlertTriangle } from "lucide-react"

interface ConsensusValidatorProps {
  transactionHash: string
  onValidationComplete: (success: boolean) => void
}

export function ConsensusValidator({ transactionHash, onValidationComplete }: ConsensusValidatorProps) {
  const [validationStage, setValidationStage] = useState<"pending" | "validating" | "confirmed" | "failed">("pending")
  const [progress, setProgress] = useState(0)
  const [validators, setValidators] = useState([
    { id: 1, address: "0x1a2b...3c4d", status: "pending" },
    { id: 2, address: "0x5e6f...7g8h", status: "pending" },
    { id: 3, address: "0x9i0j...1k2l", status: "pending" },
    { id: 4, address: "0x3m4n...5o6p", status: "pending" },
    { id: 5, address: "0x7q8r...9s0t", status: "pending" },
  ])
  const [blockNumber, setBlockNumber] = useState<number | null>(null)

  useEffect(() => {
    const runConsensusValidation = async () => {
      setValidationStage("validating")

      // Simulate consensus mechanism validation
      for (let i = 0; i <= 100; i += 10) {
        await new Promise((resolve) => setTimeout(resolve, 300))
        setProgress(i)

        // Update validator statuses
        if (i >= 20) {
          setValidators((prev) => prev.map((v, idx) => (idx === 0 ? { ...v, status: "confirmed" } : v)))
        }
        if (i >= 40) {
          setValidators((prev) => prev.map((v, idx) => (idx === 1 ? { ...v, status: "confirmed" } : v)))
        }
        if (i >= 60) {
          setValidators((prev) => prev.map((v, idx) => (idx === 2 ? { ...v, status: "confirmed" } : v)))
        }
        if (i >= 80) {
          setValidators((prev) => prev.map((v, idx) => (idx === 3 ? { ...v, status: "confirmed" } : v)))
        }
        if (i >= 100) {
          setValidators((prev) => prev.map((v, idx) => (idx === 4 ? { ...v, status: "confirmed" } : v)))
        }
      }

      // Generate block number
      const newBlockNumber = Math.floor(Math.random() * 1000000) + 18500000
      setBlockNumber(newBlockNumber)
      setValidationStage("confirmed")
      onValidationComplete(true)
    }

    runConsensusValidation()
  }, [transactionHash, onValidationComplete])

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "confirmed":
        return <CheckCircle className="w-4 h-4 text-green-600" />
      case "pending":
        return <Clock className="w-4 h-4 text-yellow-600" />
      default:
        return <AlertTriangle className="w-4 h-4 text-red-600" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "confirmed":
        return "bg-green-100 text-green-800 border-green-200"
      case "pending":
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
      default:
        return "bg-red-100 text-red-800 border-red-200"
    }
  }

  return (
    <Card className="border-blue-200 bg-blue-50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-blue-700">
          <Network className="w-5 h-5" />
          Blockchain Consensus Validation
        </CardTitle>
        <p className="text-sm text-blue-600">
          Your vote is being validated through the distributed consensus mechanism
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Validation Progress</span>
            <span className="text-sm text-muted-foreground">{progress}%</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        <div className="bg-white p-4 rounded border space-y-3">
          <div>
            <p className="text-xs text-gray-600 mb-1">Transaction Hash:</p>
            <p className="font-mono text-xs break-all">{transactionHash}</p>
          </div>
          {blockNumber && (
            <div>
              <p className="text-xs text-gray-600 mb-1">Block Number:</p>
              <p className="font-mono text-sm text-blue-600">#{blockNumber.toLocaleString()}</p>
            </div>
          )}
        </div>

        <div className="space-y-3">
          <h4 className="font-semibold text-sm flex items-center gap-2">
            <Shield className="w-4 h-4" />
            Network Validators
          </h4>
          <div className="grid gap-2">
            {validators.map((validator) => (
              <div key={validator.id} className="flex items-center justify-between p-3 bg-white rounded border">
                <div className="flex items-center gap-3">
                  {getStatusIcon(validator.status)}
                  <span className="font-mono text-xs">{validator.address}</span>
                </div>
                <Badge variant="outline" className={`text-xs ${getStatusColor(validator.status)}`}>
                  {validator.status}
                </Badge>
              </div>
            ))}
          </div>
        </div>

        {validationStage === "confirmed" && (
          <div className="text-center p-4 bg-green-100 rounded border border-green-200">
            <CheckCircle className="w-8 h-8 text-green-600 mx-auto mb-2" />
            <p className="font-semibold text-green-700">Consensus Achieved</p>
            <p className="text-xs text-green-600 mt-1">
              Your vote has been validated and permanently recorded in block #{blockNumber?.toLocaleString()}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
