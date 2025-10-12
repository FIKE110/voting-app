"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { User, History, Users, UserCheck } from "lucide-react"
import { enhancedBlockchain } from "@/lib/enhanced-blockchain"
import type { VoterProfile } from "@/lib/enhanced-blockchain"

interface VoterDashboardProps {
  voterId: string
}

export function VoterDashboard({ voterId }: VoterDashboardProps) {
  const [voterProfile, setVoterProfile] = useState<VoterProfile | null>(null)
  const [stats, setStats] = useState<any>(null)

  useEffect(() => {
    const profile = enhancedBlockchain.getVoterProfile(voterId)
    const statistics = enhancedBlockchain.getVotingStatistics()

    setVoterProfile(profile || null)
    setStats(statistics)
  }, [voterId])

  if (!voterProfile) {
    return (
      <Card>
        <CardContent className="pt-6">
          <p className="text-center text-muted-foreground">Voter profile not found</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-12 h-12 bg-primary rounded-full">
              <User className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <CardTitle>{voterProfile.name}</CardTitle>
              <p className="text-muted-foreground">Voter ID: {voterProfile.id}</p>
            </div>
            <div className="ml-auto">
              <Badge variant={voterProfile.isEligible ? "default" : "destructive"}>
                {voterProfile.isEligible ? "Eligible" : "Ineligible"}
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-primary">{voterProfile.votingHistory.length}</p>
              <p className="text-sm text-muted-foreground">Elections Participated</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-primary">{new Date(voterProfile.registrationDate).getFullYear()}</p>
              <p className="text-sm text-muted-foreground">Registration Year</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-primary">{voterProfile.delegatedTo ? "Yes" : "No"}</p>
              <p className="text-sm text-muted-foreground">Vote Delegated</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="profile" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="history">Voting History</TabsTrigger>
          <TabsTrigger value="delegation">Delegation</TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          <Card>
            <CardHeader>
              <CardTitle>Voter Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Full Name</p>
                    <p className="font-medium">{voterProfile.name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Email Address</p>
                    <p className="font-medium">{voterProfile.email}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Registration Date</p>
                    <p className="font-medium">{new Date(voterProfile.registrationDate).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Voting Status</p>
                    <Badge variant={voterProfile.isEligible ? "default" : "destructive"}>
                      {voterProfile.isEligible ? "Eligible to Vote" : "Not Eligible"}
                    </Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history">
          <Card>
            <CardHeader>
              <CardTitle>Voting History</CardTitle>
              <p className="text-muted-foreground">Your participation in past elections</p>
            </CardHeader>
            <CardContent>
              {voterProfile.votingHistory.length === 0 ? (
                <div className="text-center py-8">
                  <History className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No voting history yet</p>
                  <p className="text-sm text-muted-foreground">Your participation will appear here after voting</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {voterProfile.votingHistory.map((electionId, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded">
                      <div>
                        <p className="font-medium">Election {electionId}</p>
                        <p className="text-sm text-muted-foreground">Participated</p>
                      </div>
                      <Badge variant="outline">Voted</Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="delegation">
          <Card>
            <CardHeader>
              <CardTitle>Vote Delegation</CardTitle>
              <p className="text-muted-foreground">Delegate your voting power to another eligible voter</p>
            </CardHeader>
            <CardContent>
              {voterProfile.delegatedTo ? (
                <div className="space-y-4">
                  <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg">
                    <div className="flex items-center gap-3">
                      <UserCheck className="w-5 h-5 text-primary" />
                      <div>
                        <p className="font-medium">Vote Delegated</p>
                        <p className="text-sm text-muted-foreground">
                          Your vote is delegated to voter: {voterProfile.delegatedTo}
                        </p>
                      </div>
                    </div>
                  </div>
                  <Button variant="outline" className="w-full bg-transparent">
                    Revoke Delegation
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="text-center py-6">
                    <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No active delegation</p>
                    <p className="text-sm text-muted-foreground">
                      You can delegate your vote to a trusted representative
                    </p>
                  </div>
                  <Button variant="outline" className="w-full bg-transparent" disabled>
                    Set Up Delegation
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
