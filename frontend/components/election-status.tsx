import { Clock, Users, CheckCircle } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { type Election, blockchain } from "@/lib/blockchain"
import { getTimeRemaining, isElectionActive } from "@/lib/election-data"

interface ElectionStatusProps {
  election: Election
}

export function ElectionStatus({ election }: ElectionStatusProps) {
  const isActive = isElectionActive(election)
  const timeRemaining = getTimeRemaining(election)
  const totalVotes = blockchain.getAllVotes().length
  const isValid = blockchain.isChainValid()

  return (
    <Card className="mb-6">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-2xl">{election.title}</CardTitle>
          <Badge variant={isActive ? "default" : "secondary"}>{isActive ? "Active" : "Ended"}</Badge>
        </div>
        <p className="text-muted-foreground">{election.description}</p>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-center gap-3">
            <Clock className="w-5 h-5 text-primary" />
            <div>
              <p className="font-medium">Time Remaining</p>
              <p className="text-sm text-muted-foreground">{timeRemaining}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Users className="w-5 h-5 text-primary" />
            <div>
              <p className="font-medium">Total Votes</p>
              <p className="text-sm text-muted-foreground">{totalVotes} votes cast</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <CheckCircle className="w-5 h-5 text-primary" />
            <div>
              <p className="font-medium">Blockchain Status</p>
              <p className="text-sm text-muted-foreground">{isValid ? "Valid & Secure" : "Invalid"}</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
