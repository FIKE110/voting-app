"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import {
  Shield,
  Users,
  Database,
  Download,
  RefreshCw,
  AlertTriangle,
  CheckCircle,
  Clock,
  LogOut,
  Plus,
  Trash2,
} from "lucide-react"
import { blockchain } from "@/lib/blockchain"
import { sampleElection, isElectionActive, getTimeRemaining } from "@/lib/election-data"
import { toast } from "sonner"

interface AdminDashboardProps {
  onLogout: () => void
}

export function AdminDashboard({ onLogout }: AdminDashboardProps) {
  const [refreshing, setRefreshing] = useState(false)
  const [autoRefresh, setAutoRefresh] = useState(true)
  const [newCandidate, setNewCandidate] = useState({ name: "", party: "", description: "" })
  const [editingElection, setEditingElection] = useState(false)
  const [electionData, setElectionData] = useState(sampleElection)

  useEffect(() => {
    if (autoRefresh) {
      const interval = setInterval(() => {
        handleRefresh(true)
      }, 30000) // Refresh every 30 seconds
      return () => clearInterval(interval)
    }
  }, [autoRefresh])

  const allVotes = blockchain.getAllVotes()
  const allBlocks = blockchain.getBlockchain()
  const isChainValid = blockchain.isChainValid()
  const isActive = isElectionActive(electionData)

  const handleRefresh = async (silent = false) => {
    setRefreshing(true)
    await new Promise((resolve) => setTimeout(resolve, 1000))
    setRefreshing(false)
    if (!silent) {
      toast("All election data has been updated")
    }
  }

  const handleExportResults = (format: "json" | "csv" = "json") => {
    const results = electionData.candidates.map((candidate) => ({
      name: candidate.name,
      party: candidate.party,
      votes: blockchain.getVoteCount(candidate.id),
      percentage:
        allVotes.length > 0 ? ((blockchain.getVoteCount(candidate.id) / allVotes.length) * 100).toFixed(2) : "0",
    }))

    let dataStr: string
    let filename: string
    let mimeType: string

    if (format === "csv") {
      const csvHeader = "Name,Party,Votes,Percentage\n"
      const csvData = results.map((r) => `"${r.name}","${r.party}",${r.votes},${r.percentage}%`).join("\n")
      dataStr = csvHeader + csvData
      filename = "election-results.csv"
      mimeType = "text/csv"
    } else {
      dataStr = JSON.stringify(
        {
          election: electionData,
          results,
          blockchain: {
            totalBlocks: allBlocks.length,
            totalVotes: allVotes.length,
            isValid: isChainValid,
            exportTime: new Date().toISOString(),
          },
        },
        null,
        2,
      )
      filename = "election-results.json"
      mimeType = "application/json"
    }

    const dataBlob = new Blob([dataStr], { type: mimeType })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement("a")
    link.href = url
    link.download = filename
    link.click()

    toast("Results Exported")
  }

  const handleAddCandidate = () => {
    if (!newCandidate.name || !newCandidate.party) {
      toast("Invalid Input: Please fill in all required fields")
      return
    }

    const candidate = {
      id: `candidate-${Date.now()}`,
      ...newCandidate,
    }

    setElectionData((prev) => ({
      ...prev,
      candidates: [...prev.candidates, candidate],
    }))

    setNewCandidate({ name: "", party: "", description: "" })
    toast(`${candidate.name} has been added to the election`)
  }

  const handleRemoveCandidate = (candidateId: string) => {
    const hasVotes = blockchain.getVoteCount(candidateId) > 0
    if (hasVotes) {
      toast("Cannot Remove Candidate: This candidate has received votes and cannot be removed")
      return
    }

    setElectionData((prev) => ({
      ...prev,
      candidates: prev.candidates.filter((c) => c.id !== candidateId),
    }))

      toast("Candidate has been removed from the election")
  }

  const handleValidateBlockchain = () => {
    const isValid = blockchain.isChainValid()
    toast(`${isValid ? "Blockchain Valid" : "Blockchain Invalid"}: ${isValid ? "All blocks are properly linked and valid" : "Blockchain integrity compromised"}`)
  }

  const getVoterStats = () => {
    const uniqueVoters = new Set(allVotes.map((vote) => vote.voterId))
    const registeredVoters = 1000 // This would come from a voter registration system
    return {
      totalVoters: uniqueVoters.size,
      totalVotes: allVotes.length,
      registeredVoters,
      participationRate: uniqueVoters.size > 0 ? ((uniqueVoters.size / registeredVoters) * 100).toFixed(1) : "0",
    }
  }

  const voterStats = getVoterStats()

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 bg-primary rounded-lg">
                <Shield className="w-6 h-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-bold">Election Administration</h1>
                <p className="text-sm text-muted-foreground">Blockchain Voting System Control Panel</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <Label htmlFor="auto-refresh" className="text-sm">
                  Auto-refresh
                </Label>
                <Switch id="auto-refresh" checked={autoRefresh} onCheckedChange={setAutoRefresh} />
              </div>
              <Button variant="outline" onClick={() => handleRefresh()} disabled={refreshing}>
                <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? "animate-spin" : ""}`} />
                Refresh
              </Button>
              <Button variant="outline" onClick={onLogout}>
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Status Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Election Status</p>
                  <p className="text-2xl font-bold">{isActive ? "Active" : "Ended"}</p>
                </div>
                <Clock className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-xs text-muted-foreground mt-2">{getTimeRemaining(electionData)}</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Votes</p>
                  <p className="text-2xl font-bold">{allVotes.length}</p>
                </div>
                <Users className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-xs text-muted-foreground mt-2">{voterStats.participationRate}% participation</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Blockchain Blocks</p>
                  <p className="text-2xl font-bold">{allBlocks.length}</p>
                </div>
                <Database className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-xs text-muted-foreground mt-2">Including genesis block</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Chain Status</p>
                  <Badge variant={isChainValid ? "default" : "destructive"}>{isChainValid ? "Valid" : "Invalid"}</Badge>
                </div>
                {isChainValid ? (
                  <CheckCircle className="w-8 h-8 text-primary" />
                ) : (
                  <AlertTriangle className="w-8 h-8 text-destructive" />
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-2">Blockchain integrity</p>
            </CardContent>
          </Card>
        </div>

        {/* Detailed Tabs */}
        <Tabs defaultValue="results" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="results">Results</TabsTrigger>
            <TabsTrigger value="votes">Vote Details</TabsTrigger>
            <TabsTrigger value="blockchain">Blockchain</TabsTrigger>
            <TabsTrigger value="candidates">Candidates</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="results">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Election Results</CardTitle>
                  <p className="text-muted-foreground">Real-time vote counts and statistics</p>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => handleExportResults("csv")}>
                    <Download className="w-4 h-4 mr-2" />
                    Export CSV
                  </Button>
                  <Button onClick={() => handleExportResults("json")}>
                    <Download className="w-4 h-4 mr-2" />
                    Export JSON
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {electionData.candidates.map((candidate) => {
                    const votes = blockchain.getVoteCount(candidate.id)
                    const percentage = allVotes.length > 0 ? ((votes / allVotes.length) * 100).toFixed(1) : "0"

                    return (
                      <div key={candidate.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex-1">
                          <div className="flex items-center gap-3">
                            <div>
                              <p className="font-medium">{candidate.name}</p>
                              <p className="text-sm text-muted-foreground">{candidate.party}</p>
                            </div>
                          </div>
                          <div className="mt-2 bg-muted rounded-full h-2">
                            <div
                              className="bg-primary h-2 rounded-full transition-all duration-300"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                        <div className="text-right ml-4">
                          <p className="text-2xl font-bold text-primary">{votes}</p>
                          <p className="text-sm text-muted-foreground">{percentage}%</p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="votes">
            <Card>
              <CardHeader>
                <CardTitle>Vote Transaction Log</CardTitle>
                <p className="text-muted-foreground">Detailed view of all votes cast</p>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {allVotes.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8">No votes cast yet</p>
                  ) : (
                    allVotes.map((vote) => {
                      const candidate = electionData.candidates.find((c) => c.id === vote.candidateId)
                      return (
                        <div key={vote.id} className="flex items-center justify-between p-3 border rounded">
                          <div>
                            <p className="font-medium">Voter: {vote.voterId}</p>
                            <p className="text-sm text-muted-foreground">Voted for: {candidate?.name || "Unknown"}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-mono">{vote.hash.substring(0, 8)}...</p>
                            <p className="text-xs text-muted-foreground">{new Date(vote.timestamp).toLocaleString()}</p>
                          </div>
                        </div>
                      )
                    })
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="blockchain">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Blockchain Details</CardTitle>
                  <p className="text-muted-foreground">Block-by-block view of the voting blockchain</p>
                </div>
                <Button variant="outline" onClick={handleValidateBlockchain}>
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Validate Chain
                </Button>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 max-h-96 overflow-y-auto">
                  {allBlocks.map((block) => (
                    <div key={block.index} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-medium">Block #{block.index}</h4>
                        <Badge variant="outline">{block.votes.length} votes</Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground">Hash:</p>
                          <p className="font-mono">{block.hash.substring(0, 16)}...</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Previous Hash:</p>
                          <p className="font-mono">{block.previousHash.substring(0, 16)}...</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Timestamp:</p>
                          <p>{new Date(block.timestamp).toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Nonce:</p>
                          <p>{block.nonce}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="candidates">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Add New Candidate</CardTitle>
                  <p className="text-muted-foreground">Register a new candidate for the election</p>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="candidate-name">Candidate Name *</Label>
                      <Input
                        id="candidate-name"
                        value={newCandidate.name}
                        onChange={(e) => setNewCandidate((prev) => ({ ...prev, name: e.target.value }))}
                        placeholder="Enter candidate name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="candidate-party">Party *</Label>
                      <Input
                        id="candidate-party"
                        value={newCandidate.party}
                        onChange={(e) => setNewCandidate((prev) => ({ ...prev, party: e.target.value }))}
                        placeholder="Enter party name"
                      />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="candidate-description">Description</Label>
                      <Textarea
                        id="candidate-description"
                        value={newCandidate.description}
                        onChange={(e) => setNewCandidate((prev) => ({ ...prev, description: e.target.value }))}
                        placeholder="Enter candidate description"
                        rows={3}
                      />
                    </div>
                  </div>
                  <Button onClick={handleAddCandidate} className="mt-4">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Candidate
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Current Candidates</CardTitle>
                  <p className="text-muted-foreground">Manage existing candidates</p>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {electionData.candidates.map((candidate) => {
                      const votes = blockchain.getVoteCount(candidate.id)
                      return (
                        <div key={candidate.id} className="flex items-center justify-between p-4 border rounded-lg">
                          <div className="flex-1">
                            <div className="flex items-center gap-3">
                              <div>
                                <p className="font-medium">{candidate.name}</p>
                                <p className="text-sm text-muted-foreground">{candidate.party}</p>
                                {candidate.description && (
                                  <p className="text-xs text-muted-foreground mt-1">{candidate.description}</p>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="text-right">
                              <p className="font-medium">{votes} votes</p>
                            </div>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleRemoveCandidate(candidate.id)}
                              disabled={votes > 0}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="settings">
            <Card>
              <CardHeader>
                <CardTitle>Election Settings</CardTitle>
                <p className="text-muted-foreground">Configure election parameters and security</p>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <h4 className="font-medium">Election Information</h4>
                      <div className="space-y-2">
                        <div>
                          <p className="text-sm text-muted-foreground">Title:</p>
                          <p className="font-medium">{electionData.title}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Description:</p>
                          <p className="text-sm">{electionData.description}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Candidates:</p>
                          <p className="font-medium">{electionData.candidates.length}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Registered Voters:</p>
                          <p className="font-medium">{voterStats.registeredVoters}</p>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <h4 className="font-medium">Security Status</h4>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Blockchain Integrity:</span>
                          <Badge variant={isChainValid ? "default" : "destructive"}>
                            {isChainValid ? "Valid" : "Invalid"}
                          </Badge>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Double Vote Protection:</span>
                          <Badge variant="default">Active</Badge>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Vote Encryption:</span>
                          <Badge variant="default">Enabled</Badge>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Auto Refresh:</span>
                          <Badge variant={autoRefresh ? "default" : "secondary"}>
                            {autoRefresh ? "Enabled" : "Disabled"}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t">
                    <h4 className="font-medium mb-3">System Actions</h4>
                    <div className="flex flex-wrap gap-3">
                      <Button variant="outline" onClick={() => handleRefresh()}>
                        <RefreshCw className="w-4 h-4 mr-2" />
                        Refresh Data
                      </Button>
                      <Button variant="outline" onClick={() => handleExportResults("json")}>
                        <Download className="w-4 h-4 mr-2" />
                        Export JSON
                      </Button>
                      <Button variant="outline" onClick={() => handleExportResults("csv")}>
                        <Download className="w-4 h-4 mr-2" />
                        Export CSV
                      </Button>
                      <Button variant="outline" onClick={handleValidateBlockchain}>
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Validate Blockchain
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
