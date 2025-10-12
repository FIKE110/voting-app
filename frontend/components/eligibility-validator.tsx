"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { CheckCircle, AlertCircle, Clock, UserCheck } from "lucide-react"
import { SmartContractService } from "@/lib/smart-contract"

interface EligibilityValidatorProps {
  walletAddress: string
  onValidationComplete: (isEligible: boolean) => void
}

export function EligibilityValidator({ walletAddress, onValidationComplete }: EligibilityValidatorProps) {
  const [isValidating, setIsValidating] = useState(false)
  const [validationResult, setValidationResult] = useState<{
    isRegistered: boolean
    hasVoted: boolean
    isVotingPhase: boolean
    errorMessage?: string
  } | null>(null)
  const [showRetry, setShowRetry] = useState(false)

  const contractService = new SmartContractService()

  useEffect(() => {
    validateEligibility()
  }, [walletAddress])

  const validateEligibility = async () => {
    setIsValidating(true)
    setShowRetry(false)

    try {
      const result = await contractService.validateEligibility(walletAddress)
      setValidationResult(result)

      const isEligible = result.isRegistered && !result.hasVoted && result.isVotingPhase
      onValidationComplete(isEligible)

      if (!isEligible) {
        setShowRetry(true)
      }
    } catch (error) {
      setValidationResult({
        isRegistered: false,
        hasVoted: false,
        isVotingPhase: false,
        errorMessage: "Failed to validate eligibility. Please try again.",
      })
      setShowRetry(true)
    } finally {
      setIsValidating(false)
    }
  }

  if (isValidating) {
    return (
      <Card className="w-full max-w-md mx-auto">
        <CardHeader className="text-center">
          <div className="mx-auto w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-4">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
          </div>
          <CardTitle>Validating Eligibility</CardTitle>
          <CardDescription>Checking your voting eligibility on the blockchain...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center text-sm text-gray-600">
              <Clock className="w-4 h-4 mr-2 animate-pulse" />
              Checking voter registration...
            </div>
            <div className="flex items-center text-sm text-gray-600">
              <Clock className="w-4 h-4 mr-2 animate-pulse" />
              Verifying voting status...
            </div>
            <div className="flex items-center text-sm text-gray-600">
              <Clock className="w-4 h-4 mr-2 animate-pulse" />
              Confirming election phase...
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!validationResult) {
    return null
  }

  const isEligible = validationResult.isRegistered && !validationResult.hasVoted && validationResult.isVotingPhase

  if (isEligible) {
    return (
      <Card className="w-full max-w-md mx-auto border-emerald-200">
        <CardHeader className="text-center">
          <div className="mx-auto w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mb-4">
            <UserCheck className="w-6 h-6 text-emerald-600" />
          </div>
          <CardTitle className="text-emerald-700">Eligibility Confirmed</CardTitle>
          <CardDescription>You are eligible to vote in this election</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center text-sm text-emerald-600">
              <CheckCircle className="w-4 h-4 mr-2" />
              Registered voter ✓
            </div>
            <div className="flex items-center text-sm text-emerald-600">
              <CheckCircle className="w-4 h-4 mr-2" />
              No previous vote recorded ✓
            </div>
            <div className="flex items-center text-sm text-emerald-600">
              <CheckCircle className="w-4 h-4 mr-2" />
              Voting phase active ✓
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="w-full max-w-md mx-auto border-red-200">
      <CardHeader className="text-center">
        <div className="mx-auto w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mb-4">
          <AlertCircle className="w-6 h-6 text-red-600" />
        </div>
        <CardTitle className="text-red-700">Eligibility Check Failed</CardTitle>
        <CardDescription>Unable to proceed with voting</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{validationResult.errorMessage || "Eligibility validation failed"}</AlertDescription>
        </Alert>

        <div className="space-y-2">
          <div className="flex items-center text-sm">
            {validationResult.isRegistered ? (
              <CheckCircle className="w-4 h-4 mr-2 text-emerald-500" />
            ) : (
              <AlertCircle className="w-4 h-4 mr-2 text-red-500" />
            )}
            <span className={validationResult.isRegistered ? "text-emerald-600" : "text-red-600"}>
              Voter Registration
            </span>
          </div>

          <div className="flex items-center text-sm">
            {!validationResult.hasVoted ? (
              <CheckCircle className="w-4 h-4 mr-2 text-emerald-500" />
            ) : (
              <AlertCircle className="w-4 h-4 mr-2 text-red-500" />
            )}
            <span className={!validationResult.hasVoted ? "text-emerald-600" : "text-red-600"}>Voting Status</span>
          </div>

          <div className="flex items-center text-sm">
            {validationResult.isVotingPhase ? (
              <CheckCircle className="w-4 h-4 mr-2 text-emerald-500" />
            ) : (
              <AlertCircle className="w-4 h-4 mr-2 text-red-500" />
            )}
            <span className={validationResult.isVotingPhase ? "text-emerald-600" : "text-red-600"}>Election Phase</span>
          </div>
        </div>

        {showRetry && (
          <Button onClick={validateEligibility} variant="outline" className="w-full bg-transparent">
            Retry Validation
          </Button>
        )}
      </CardContent>
    </Card>
  )
}
