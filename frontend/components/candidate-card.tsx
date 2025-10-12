"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { type Candidate, blockchain } from "@/lib/blockchain"

interface CandidateCardProps {
  candidate: Candidate
  onVote: (candidateId: string) => void
  hasVoted: boolean
  isElectionActive: boolean
}

export function CandidateCard({ candidate, onVote, hasVoted, isElectionActive }: CandidateCardProps) {
  const voteCount = blockchain.getVoteCount(candidate.id)

  return (
    <Card className="h-full">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-xl">{candidate.name}</CardTitle>
            <Badge variant="outline" className="mt-2">
              {candidate.party}
            </Badge>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-primary">{voteCount}</p>
            <p className="text-sm text-muted-foreground">votes</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground mb-4">{candidate.description}</p>

        <Button
          onClick={() => onVote(candidate.id)}
          disabled={hasVoted || !isElectionActive}
          className="w-full"
          size="lg"
        >
          {hasVoted ? "Vote Cast" : "Vote for " + candidate.name}
        </Button>
      </CardContent>
    </Card>
  )
}
