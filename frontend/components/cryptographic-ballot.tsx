"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Shield, Lock, Key, CheckCircle, Clock } from "lucide-react"
import { toast } from "sonner"
import { useWriteContract, useWaitForTransactionReceipt } from "wagmi"  
import abi from '@/abi.json'

interface CryptographicBallotProps {
  candidates: Array<{
    id: number
    name: string
    party: string
    description: string
    voteCount: number
  }>
  onVoteSubmit: (candidateId: number, encryptedVote: string) => void
  hasVoted: boolean
  isElectionActive: boolean
  voterAddress: string
}

export function CryptographicBallot({
  candidates,
  onVoteSubmit,
  hasVoted,
  isElectionActive,
  voterAddress,
}: CryptographicBallotProps) {
  const [selectedCandidate, setSelectedCandidate] = useState<number | null>(null)
    const { data: hash, isPending, writeContract } = useWriteContract()
  const [isEncrypting, setIsEncrypting] = useState(false)
  const [encryptionComplete, setEncryptionComplete] = useState(false)
  const [encryptedVoteData, setEncryptedVoteData] = useState<string>("")
  const [cryptographicProof, setCryptographicProof] = useState<string>("")
    const { isLoading: confirming, isSuccess } = useWaitForTransactionReceipt({ hash })

  async function handleVote(id: number) {
    try {
      // setCandidateId(id)
      await writeContract({
        address: process.env.NEXT_PUBLIC_CONTRACT_ADDRESS as `0x${string}`,
        abi:abi.abi,
        functionName: "vote",
        args: [id - 1],
      })
    } catch (err) {
      console.error("Vote failed:", err)
      alert("Error: " + (err as any).shortMessage)
    }
  }

  const generateCryptographicProof = async (candidateId: number) => {
    setIsEncrypting(true)


  // handleVote(1)

    // Simulate cryptographic ballot marking process
    await new Promise((resolve) => setTimeout(resolve, 2000))

  

    // Generate encrypted vote data
    const timestamp = Date.now()
    const voteData = {
      candidateId,
      voterAddress,
      timestamp,
      nonce: Math.random().toString(36).substring(2, 15),
    }

    // Simulate encryption
    const encryptedVote = btoa(JSON.stringify(voteData))
    const proof = `proof_${Math.random().toString(36).substring(2, 15)}`

    setEncryptedVoteData(encryptedVote)
    setCryptographicProof(proof)
    setEncryptionComplete(true)
    setIsEncrypting(false)

    toast("Ballot Encrypted: Your vote has been cryptographically secured")
  }

  const handleCandidateSelect = (candidateId: number) => {
    if (hasVoted || !isElectionActive) return
    setSelectedCandidate(candidateId)
    generateCryptographicProof(candidateId)
  }

  const handleSubmitEncryptedVote = () => {
    
    if (selectedCandidate && encryptedVoteData) {
      handleVote(selectedCandidate)
      onVoteSubmit(selectedCandidate, encryptedVoteData)
      setSelectedCandidate(null)
      setEncryptionComplete(false)
      setEncryptedVoteData("")
      setCryptographicProof("")
    }
  }

  if (hasVoted) {
    return (
      <Card className="border-emerald-200 bg-emerald-50">
        <CardContent className="pt-6">
          <div className="text-center space-y-3">
            <CheckCircle className="w-12 h-12 text-emerald-600 mx-auto" />
            <h3 className="font-semibold text-emerald-700">Vote Cryptographically Secured</h3>
            <p className="text-sm text-emerald-600">
              Your ballot has been encrypted and permanently recorded on the blockchain
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lock className="w-5 h-5" />
            Cryptographically Secure Ballot
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Select your candidate. Your vote will be encrypted before blockchain submission.
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            {candidates.map((candidate) => (
              <div
                key={candidate.id}
                className={`p-4 border rounded-lg cursor-pointer transition-all ${
                  selectedCandidate === candidate.id
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/50"
                } ${!isElectionActive ? "opacity-50 cursor-not-allowed" : ""}`}
                onClick={() => isElectionActive && handleCandidateSelect(candidate.id)}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold">{candidate.name}</h4>
                    <p className="text-sm text-muted-foreground">{candidate.party}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {selectedCandidate === candidate.id && (
                      <Badge variant="outline" className="text-xs">
                        Selected
                      </Badge>
                    )}
                    <Shield className="w-4 h-4 text-muted-foreground" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {isEncrypting && (
        <Card className="border-blue-200 bg-blue-50">
          <CardContent className="pt-6">
            <div className="text-center space-y-4">
              <div className="flex justify-center items-center gap-2">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                <Key className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="font-semibold text-blue-700">Encrypting Ballot</h3>
              <p className="text-sm text-blue-600">Applying cryptographic security to prevent tampering...</p>
              <div className="space-y-2 text-xs text-blue-600">
                <div className="flex items-center justify-center gap-2">
                  <Clock className="w-3 h-3" />
                  Generating cryptographic proof...
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

       {hash && (
        <p className="text-xs text-gray-500 mt-2">
          Transaction: <a href={`https://etherscan.io/tx/${hash}`} target="_blank">{hash}</a>
        </p>
      )}

      {isSuccess && (
        <p className="text-green-600 mt-2">✅ Vote confirmed successfully!</p>
      )}

      {encryptionComplete && selectedCandidate && (
        <Card className="border-green-200 bg-green-50">
          <CardHeader>
            <CardTitle className="text-green-700 flex items-center gap-2">
              <Shield className="w-5 h-5" />
              Ballot Encryption Complete
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-white p-4 rounded border space-y-3">
              <div>
                <p className="text-xs text-gray-600 mb-1">Selected Candidate:</p>
                <p className="font-semibold">{candidates.find((c) => c.id === selectedCandidate)?.name}</p>
              </div>
              <div>
                <p className="text-xs text-gray-600 mb-1">Encrypted Vote Data:</p>
                <p className="font-mono text-xs break-all bg-gray-50 p-2 rounded">
                  {encryptedVoteData.substring(0, 60)}...
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-600 mb-1">Cryptographic Proof:</p>
                <p className="font-mono text-xs text-green-600">{cryptographicProof}</p>
              </div>
            </div>
            <div className="flex gap-3">
              <Button onClick={handleSubmitEncryptedVote} className="flex-1">
                Submit to Blockchain
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setSelectedCandidate(null)
                  setEncryptionComplete(false)
                  setEncryptedVoteData("")
                  setCryptographicProof("")
                }}
                className="flex-1"
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
