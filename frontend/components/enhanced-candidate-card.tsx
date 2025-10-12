"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"
import { ExternalLink, Twitter, Facebook, Instagram, Info } from "lucide-react"
import { blockchain } from "@/lib/blockchain"
import type { CandidateProfile } from "@/lib/enhanced-blockchain"

interface EnhancedCandidateCardProps {
  candidate: CandidateProfile
  onVote: (candidateId: string) => void
  hasVoted: boolean

  isElectionActive: boolean
}

export function EnhancedCandidateCard({ candidate, onVote, hasVoted, isElectionActive }: EnhancedCandidateCardProps) {
  const voteCount = blockchain.getVoteCount(candidate.id)
  const totalVotes = blockchain.getAllVotes().length
  const percentage = totalVotes > 0 ? ((voteCount / totalVotes) * 100).toFixed(1) : "0"

  return (
    <Card className="h-full">
      <CardHeader className="pb-3 sm:pb-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <CardTitle className="text-lg sm:text-xl truncate">{candidate.name}</CardTitle>
            <Badge variant="outline" className="mt-1 sm:mt-2 text-xs">
              {candidate.party}
            </Badge>
            <div className="mt-2 flex items-center gap-1">
              {candidate.socialMedia?.twitter && (
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0" asChild>
                  <a
                    href={`https://twitter.com/${candidate.socialMedia.twitter}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Twitter className="w-3 h-3 sm:w-4 sm:h-4" />
                  </a>
                </Button>
              )}
              {candidate.socialMedia?.facebook && (
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0" asChild>
                  <a href={candidate.socialMedia.facebook} target="_blank" rel="noopener noreferrer">
                    <Facebook className="w-3 h-3 sm:w-4 sm:h-4" />
                  </a>
                </Button>
              )}
              {candidate.socialMedia?.instagram && (
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0" asChild>
                  <a
                    href={`https://instagram.com/${candidate.socialMedia.instagram}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Instagram className="w-3 h-3 sm:w-4 sm:h-4" />
                  </a>
                </Button>
              )}
            </div>
          </div>
          <div className="text-right flex-shrink-0">
            <p className="text-xl sm:text-2xl font-bold text-primary">{voteCount}</p>
            <p className="text-xs sm:text-sm text-muted-foreground">{percentage}%</p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <p className="text-sm sm:text-base text-muted-foreground mb-3 sm:mb-4 line-clamp-3">{candidate.description}</p>

        <div className="space-y-2 sm:space-y-3">
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" className="w-full h-10 sm:h-9 bg-transparent">
                <Info className="w-4 h-4 mr-2" />
                <span className="text-sm sm:text-base">View Full Profile</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-[95vw] sm:max-w-2xl max-h-[90vh] sm:max-h-none">
              <DialogHeader>
                <DialogTitle className="text-lg sm:text-xl">{candidate.name} - Full Profile</DialogTitle>
              </DialogHeader>
              <ScrollArea className="max-h-[60vh] sm:max-h-96">
                <div className="space-y-3 sm:space-y-4 pr-4">
                  <div>
                    <h4 className="font-medium mb-2 text-sm sm:text-base">Biography</h4>
                    <p className="text-xs sm:text-sm text-muted-foreground">
                      {candidate.biography || "No biography provided."}
                    </p>
                  </div>

                  {candidate.policies && candidate.policies.length > 0 && (
                    <div>
                      <h4 className="font-medium mb-2 text-sm sm:text-base">Policy Positions</h4>
                      <ul className="space-y-1">
                        {candidate.policies.map((policy, index) => (
                          <li key={index} className="text-xs sm:text-sm text-muted-foreground flex items-start">
                            <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-primary rounded-full mt-1.5 sm:mt-2 mr-2 flex-shrink-0" />
                            {policy}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {candidate.campaignWebsite && (
                    <div>
                      <h4 className="font-medium mb-2 text-sm sm:text-base">Campaign Website</h4>
                      <Button variant="outline" size="sm" className="h-9 bg-transparent" asChild>
                        <a href={candidate.campaignWebsite} target="_blank" rel="noopener noreferrer">
                          <ExternalLink className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
                          <span className="text-xs sm:text-sm">Visit Campaign Site</span>
                        </a>
                      </Button>
                    </div>
                  )}

                  <div>
                    <h4 className="font-medium mb-2 text-sm sm:text-base">Registration Date</h4>
                    <p className="text-xs sm:text-sm text-muted-foreground">
                      {candidate.registrationDate
                        ? new Date(candidate.registrationDate).toLocaleDateString()
                        : "Not available"}
                    </p>
                  </div>
                </div>
              </ScrollArea>
            </DialogContent>
          </Dialog>

          <Button
            onClick={() => onVote(candidate.id)}
            disabled={hasVoted || !isElectionActive}
            className="w-full h-11 sm:h-10 text-sm sm:text-base"
          >
            {hasVoted ? "Vote Cast" : "Vote for " + candidate.name}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
