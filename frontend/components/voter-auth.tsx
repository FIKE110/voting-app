"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { UserCheck } from "lucide-react"

interface VoterAuthProps {
  onAuthenticate: (voterId: string) => void
}

export function VoterAuth({ onAuthenticate }: VoterAuthProps) {
  const [voterId, setVoterId] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!voterId.trim()) return

    setIsLoading(true)
    // Simulate authentication delay
    await new Promise((resolve) => setTimeout(resolve, 1000))
    onAuthenticate(voterId.trim())
    setIsLoading(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 px-4">
      <Card className="w-full max-w-md mx-auto">
        <CardHeader className="text-center px-4 sm:px-6">
          <div className="flex justify-center mb-3 sm:mb-4">
            <div className="flex items-center justify-center w-12 h-12 sm:w-16 sm:h-16 bg-primary rounded-full">
              <UserCheck className="w-6 h-6 sm:w-8 sm:h-8 text-primary-foreground" />
            </div>
          </div>
          <CardTitle className="text-xl sm:text-2xl">Voter Authentication</CardTitle>
          <p className="text-sm sm:text-base text-muted-foreground">
            Enter your voter ID to access the secure voting system
          </p>
        </CardHeader>
        <CardContent className="px-4 sm:px-6">
          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
            <div className="space-y-2">
              <Label htmlFor="voterId" className="text-sm sm:text-base">
                Voter ID
              </Label>
              <Input
                id="voterId"
                type="text"
                placeholder="Enter your voter ID"
                value={voterId}
                onChange={(e) => setVoterId(e.target.value)}
                required
                className="h-11 sm:h-10 text-base sm:text-sm"
              />
            </div>

            <Button
              type="submit"
              className="w-full h-11 sm:h-10 text-base sm:text-sm"
              disabled={isLoading || !voterId.trim()}
            >
              {isLoading ? "Authenticating..." : "Access Voting System"}
            </Button>
          </form>

          <div className="mt-4 sm:mt-6 p-3 sm:p-4 bg-muted rounded-lg">
            <p className="text-xs sm:text-sm text-muted-foreground">
              <strong>Demo IDs:</strong> voter-001, voter-002, voter-003
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
