"use client"

import { useState, useEffect } from "react"
import { VotingHeader } from "@/components/voting-header"
import { WalletConnector } from "@/components/wallet-connector"
import { EligibilityValidator } from "@/components/eligibility-validator"
// import { ElectionStatus } from "@/components/election-status"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart3, Shield, Settings, User, Download } from "lucide-react"
import { sampleElection, isElectionActive } from "@/lib/election-data"
import { toast } from "sonner"
import Link from "next/link"
import { NotificationCenter } from "@/components/notification-center"
import { CandidateRegistration } from "@/components/candidate-registration"
import { VoterDashboard } from "@/components/voter-dashboard"
import { OnboardingFlow } from "@/components/onboarding-flow"
import { VotingProgress } from "@/components/voting-progress"
import { BlockchainExplainer } from "@/components/blockchain-explainer"
import { CryptographicBallot } from "@/components/cryptographic-ballot"
import { ConsensusValidator } from "@/components/consensus-validator"

import { SmartContractService, type Candidate } from "@/lib/smart-contract"
import { useAccount, useDisconnect, usePublicClient, useSwitchChain } from "wagmi"
import abi from "@/abi.json"
import { Capacitor } from '@capacitor/core';

export default function VotingApp() {
  const [showOnboarding, setShowOnboarding] = useState(true)
  const [isEligible, setIsEligible] = useState<boolean | null>(null)
  const [candidates, setCandidates] = useState<Candidate[]>([])
  const [selectedCandidate, setSelectedCandidate] = useState<number | null>(null)
  const [showConfirmation, setShowConfirmation] = useState(false)
  const [isSubmittingVote, setIsSubmittingVote] = useState(false)
  const [voteSubmitted, setVoteSubmitted] = useState(false)
  const [transactionHash, setTransactionHash] = useState<string | null>(null)
  const [hasVoted, setHasVoted] = useState(false)
  const [showResults, setShowResults] = useState(false)
  const [showVoterDashboard, setShowVoterDashboard] = useState(false)
  const [showConsensusValidation, setShowConsensusValidation] = useState(false)
  const [consensusComplete, setConsensusComplete] = useState(false)
  const [isNative, setIsNative] = useState(false);
  const disconnect=useDisconnect()
  const account=useAccount()
  const { chains, switchChain } = useSwitchChain()
  
  const contractService = new SmartContractService()

  useEffect(() => {
    if (account.isConnected && account.chainId !== chains[0].id) {
      switchChain({ chainId: chains[0].id })
    }
  }, [account.isConnected, account.chainId, chains, switchChain]);

  useEffect(() => {
    setIsNative(Capacitor.isNativePlatform());
  }, []);

  useEffect(() => {
    const hasSeenOnboarding = localStorage.getItem("hasSeenOnboarding")
    if (hasSeenOnboarding) {
      setShowOnboarding(false)
    }
  }, [])

  useEffect(() => {
    if (isEligible) {
      loadCandidatesFromContract()
    }
  }, [isEligible])

  const loadCandidatesFromContract = async () => {
    try {
      const contractCandidates = await contractService.loadCandidates()
      setCandidates(contractCandidates)
    } catch (error) {
      toast("Failed to load candidates from smart contract")
    }
  }

  const handleOnboardingComplete = () => {
    setShowOnboarding(false)
    localStorage.setItem("hasSeenOnboarding", "true")
  }


  const handleEligibilityValidated = (eligible: boolean) => {
    setIsEligible(eligible)
    if (eligible) {
      toast("You can now participate in the election")
    }
  }

  const handleCandidateSelect = (candidateId: number) => {
    if (hasVoted || !isEligible) return
    setSelectedCandidate(candidateId)
    setShowConfirmation(true)
  }

  const handleConfirmVote = async () => {
    if (!selectedCandidate || !account.isConnected || hasVoted) return

    setIsSubmittingVote(true)
    setShowConfirmation(false)

    try {
      const result = await contractService.submitVote(selectedCandidate, account.address as string)

      if (result.success && result.txHash) {
        setTransactionHash(result.txHash)
        // Don't set voteSubmitted yet - wait for consensus validation
      } else {
        throw new Error(result.error || "Transaction failed")
      }
    } catch (error) {
      toast(error instanceof Error ? error.message : "Please try again")
      setIsSubmittingVote(false)
      setShowConfirmation(false)
    }
  }

  const handleCryptographicVoteSubmit = async (candidateId: number, encryptedVote: string) => {
    // if (hasVoted) return

    setIsSubmittingVote(true)
    setShowConsensusValidation(true)

    try {
      const result = await contractService.submitVote(candidateId, account.address as string)

      if (result.success && result.txHash) {
        setTransactionHash(result.txHash)
        // Don't set voteSubmitted yet - wait for consensus validation
      } else {
        throw new Error(result.error || "Transaction failed")
      }
    } catch (error) {
      toast(error instanceof Error ? error.message : "Please try again")
      setIsSubmittingVote(false)
      setShowConsensusValidation(false)
    }
  }

  const handleConsensusComplete = (success: boolean) => {
    setIsSubmittingVote(false)
    setShowConsensusValidation(false)
    setConsensusComplete(true)

    if (success && selectedCandidate && transactionHash) {
      setVoteSubmitted(true)
      setHasVoted(true)

      setCandidates((prev) => prev.map((c) => (c.id === selectedCandidate ? { ...c, voteCount: c.voteCount + 1 } : c)))

      toast("Your vote has achieved consensus and is immutably stored on the blockchain")
    }

    setSelectedCandidate(null)
  }

  const exportResults = () => {
    const csvContent = [
      ["Candidate", "Party", "Votes", "Percentage"],
      ...candidates.map((candidate) => {
        const totalVotes = candidates.reduce((sum, c) => sum + c.voteCount, 0)
        const percentage = totalVotes > 0 ? ((candidate.voteCount / totalVotes) * 100).toFixed(1) : "0"
        return [candidate.name, candidate.party, candidate.voteCount.toString(), `${percentage}%`]
      }),
    ]
      .map((row) => row.join(","))
      .join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `election-results-${new Date().toISOString().split("T")[0]}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleLogout = () => {
    setIsEligible(null)
    setHasVoted(false)
    setVoteSubmitted(false)
    setTransactionHash(null)
    setShowResults(false)
    setShowVoterDashboard(false)
    setCandidates([])
  }

  const handleProfileToggle = () => {
    console.log("[v0] Profile toggle clicked, current state:", showVoterDashboard)
    setShowVoterDashboard(!showVoterDashboard)
    console.log("[v0] Profile state will change to:", !showVoterDashboard)
  }

  const getVoterIdFromWallet = (walletAddress: string): string => {
    // Simple mapping based on wallet address to demo voter IDs
    const addressHash = walletAddress.toLowerCase()
    if (addressHash.includes("742d35cc")) return "voter-001"
    if (addressHash.includes("a") || addressHash.includes("b")) return "voter-002"
    return "voter-003"
  }

  if (showOnboarding) {
    return <OnboardingFlow onComplete={handleOnboardingComplete} />
  }

  if (!account.isConnected) {
    return (
      <div className="min-h-screen bg-background">
        <VotingHeader />
        <main className="max-w-6xl mx-auto px-3 sm:px-4 py-4 sm:py-8">
          <div className="flex justify-center">
            <WalletConnector />
          </div>
        </main>
      </div>
    )
  }

  if (isEligible === null) {
    return (
      <div className="min-h-screen bg-background">
        <VotingHeader />
        <main className="max-w-6xl mx-auto px-3 sm:px-4 py-4 sm:py-8">
          <div className="flex justify-center">
            <EligibilityValidator
              walletAddress={account.address as string}
              onValidationComplete={handleEligibilityValidated}
            />
          </div>
        </main>
      </div>
    )
  }

  if (!isEligible) {
    return (
      <div className="min-h-screen bg-background">
        <VotingHeader />
        <main className="max-w-6xl mx-auto px-3 sm:px-4 py-4 sm:py-8">
          <Card className="max-w-md mx-auto border-red-200">
            <CardHeader className="text-center">
              <CardTitle className="text-red-700">Access Denied</CardTitle>
            </CardHeader>
            <CardContent className="text-center space-y-4">
              <p className="text-sm sm:text-base text-muted-foreground">
                You are not eligible to vote in this election.
              </p>
              <Button onClick={handleLogout} variant="outline">
                Try Different Wallet
              </Button>
            </CardContent>
          </Card>
        </main>
      </div>
    )
  }

  const isActive = isElectionActive(sampleElection)
  const totalVotes = candidates.reduce((sum, c) => sum + c.voteCount, 0)

  const getCurrentStep = () => {
    if (!account.isConnected) return "authenticate"
    // if (isEligible === null) return "validate"
    if (!hasVoted && isActive) return "vote"
    if (hasVoted) return "verify"
    return "complete"
    // "authenticate" | "vote" | "verify" | "complete"
  }

  return (
    <div className="min-h-screen bg-background">
      <VotingHeader />

      <main className="max-w-6xl mx-auto px-3 sm:px-4 py-4 sm:py-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-lg sm:text-xl font-medium">
              Connected: {account.address}
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground">
              {hasVoted
                ? "Your vote is secured on the blockchain"
                : "Cast your vote securely using blockchain technology"}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {!isNative && (
              <>
                <NotificationCenter userId={account.address} />
                <Button variant="outline" size="sm" onClick={handleProfileToggle} className="h-9 bg-transparent">
                  <User className="w-4 h-4 mr-2" />
                  <span className="hidden sm:inline">{showVoterDashboard ? "Hide Profile" : "My Profile"}</span>
                  <span className="sm:hidden">Profile</span>
                </Button>
                <Button variant="outline" size="sm" onClick={() => setShowResults(!showResults)} className="h-9">
                  <BarChart3 className="w-4 h-4 mr-2" />
                  <span className="hidden sm:inline">{showResults ? "Hide Results" : "View Results"}</span>
                  <span className="sm:hidden">Results</span>
                </Button>
                {showResults && (
                  <Button variant="outline" size="sm" onClick={exportResults} className="h-9 bg-transparent">
                    <Download className="w-4 h-4 mr-2" />
                    <span className="hidden sm:inline">Export CSV</span>
                    <span className="sm:hidden">Export</span>
                  </Button>
                )}
                <Link href="/verify">
                  <Button variant="outline" size="sm" className="h-9 bg-transparent">
                    <Shield className="w-4 h-4 mr-2" />
                    <span className="hidden sm:inline">Verify Results</span>
                    <span className="sm:hidden">Verify</span>
                  </Button>
                </Link>
                <Link href="/admin">
                  <Button variant="outline" size="sm" className="h-9 bg-transparent">
                    <Settings className="w-4 h-4 mr-2" />
                    <span className="hidden sm:inline">Admin</span>
                    <span className="sm:hidden">Admin</span>
                  </Button>
                </Link>
                <Button variant="outline" size="sm" onClick={()=>disconnect.disconnect()} className="h-9 bg-transparent">
                  <span className="hidden sm:inline">Disconnect</span>
                  <span className="sm:hidden">Exit</span>
                </Button>
              </>
            )}
          </div>
        </div>

        <VotingProgress currentStep={getCurrentStep()} hasVoted={hasVoted} />

        <BlockchainExplainer hasVoted={hasVoted} voterId={account.address} />

        {voteSubmitted && transactionHash && (
          <Card className="mb-6 border-emerald-200 bg-emerald-50">
            <CardContent className="pt-6">
              <div className="text-center space-y-3">
                <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto">
                  <Shield className="w-6 h-6 text-emerald-600" />
                </div>
                <h3 className="font-semibold text-emerald-700">Vote Successfully Recorded</h3>
                <p className="text-sm text-emerald-600">Your vote has been permanently recorded on the blockchain</p>
                <div className="bg-white p-3 rounded border">
                  <p className="text-xs text-gray-600 mb-1">Transaction Hash:</p>
                  <p className="font-mono text-sm break-all">{transactionHash}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {showConfirmation && selectedCandidate && (
          <Card className="mb-6 border-blue-200 bg-blue-50">
            <CardHeader>
              <CardTitle className="text-blue-700">Confirm Your Vote</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {(() => {
                const candidate = candidates.find((c) => c.id === selectedCandidate)
                return candidate ? (
                  <div className="bg-white p-4 rounded border">
                    <h4 className="font-semibold">{candidate.name}</h4>
                    <p className="text-sm text-gray-600">{candidate.party}</p>
                    <p className="text-sm mt-2">{candidate.description}</p>
                  </div>
                ) : null
              })()}
              <div className="flex gap-3">
                <Button onClick={handleConfirmVote} className="flex-1">
                  Confirm Vote
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowConfirmation(false)
                    setSelectedCandidate(null)
                  }}
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {isSubmittingVote && (
          <Card className="mb-6 border-blue-200 bg-blue-50">
            <CardContent className="pt-6">
              <div className="text-center space-y-3">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                <h3 className="font-semibold text-blue-700">Submitting Vote to Blockchain</h3>
                <p className="text-sm text-blue-600">Please wait while your transaction is processed...</p>
              </div>
            </CardContent>
          </Card>
        )}

        {showConsensusValidation && transactionHash && (
          <div className="mb-6">
            <ConsensusValidator transactionHash={transactionHash} onValidationComplete={handleConsensusComplete} />
          </div>
        )}

        {showVoterDashboard && account.isConnected && account.address && (
          <div className="mb-6">
            {/* {console.log("[v0] Rendering VoterDashboard for:", account.address)} */}
            <VoterDashboard voterId={getVoterIdFromWallet(account.address)} />
          </div>
        )}

        <CandidateRegistration />

        {isEligible && (
          <div className="mb-6">
            <CryptographicBallot
              candidates={candidates}
              onVoteSubmit={handleCryptographicVoteSubmit}
              hasVoted={hasVoted}
              isElectionActive={isActive}
              voterAddress={account.address as string}
            />
          </div>
        )}
      </main>
    </div>
  )
}
