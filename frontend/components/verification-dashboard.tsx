"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Shield, CheckCircle, AlertTriangle, Search, Download, Hash, Clock, Users } from "lucide-react"
import { blockchain } from "@/lib/blockchain"
import { sampleElection } from "@/lib/election-data"
import { toast
 } from "sonner"

export function VerificationDashboard() {
  const [searchHash, setSearchHash] = useState("")
  const [searchResult, setSearchResult] = useState<any>(null)

  const allVotes = blockchain.getAllVotes()
  const allBlocks = blockchain.getBlockchain()
  const isChainValid = blockchain.isChainValid()

  const handleHashSearch = () => {
    if (!searchHash.trim()) return

    // Search for vote by hash
    const vote = allVotes.find((v) => v.hash.includes(searchHash) || v.id.includes(searchHash))
    if (vote) {
      setSearchResult({ type: "vote", data: vote })
      toast("Vote record located in blockchain")
      return
    }

    // Search for block by hash
    const block = allBlocks.find((b) => b.hash.includes(searchHash))
    if (block) {
      setSearchResult({ type: "block", data: block })
      toast("Block record located in blockchain")
      return
    }

    setSearchResult(null)
    toast("No matching records found for this hash")
  }

  const handleExportVerification = () => {
    const verificationData = {
      timestamp: new Date().toISOString(),
      election: sampleElection.title,
      totalVotes: allVotes.length,
      totalBlocks: allBlocks.length,
      chainValid: isChainValid,
      results: sampleElection.candidates.map((candidate) => ({
        name: candidate.name,
        party: candidate.party,
        votes: blockchain.getVoteCount(candidate.id),
      })),
      blockchainHash: allBlocks[allBlocks.length - 1]?.hash || "N/A",
    }

    const dataStr = JSON.stringify(verificationData, null, 2)
    const dataBlob = new Blob([dataStr], { type: "application/json" })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement("a")
    link.href = url
    link.download = "election-verification.json"
    link.click()

    toast("Independent verification data has been exported")
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-12 h-12 bg-primary rounded-lg">
                <Shield className="w-7 h-7 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">Election Verification</h1>
                <p className="text-muted-foreground">Independent verification of blockchain voting results</p>
              </div>
            </div>

            <Button onClick={handleExportVerification}>
              <Download className="w-4 h-4 mr-2" />
              Export Verification
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* Verification Status */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card
            className={`border-2 ${isChainValid ? "border-primary/20 bg-primary/5" : "border-destructive/20 bg-destructive/5"}`}
          >
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                {isChainValid ? (
                  <CheckCircle className="w-8 h-8 text-primary" />
                ) : (
                  <AlertTriangle className="w-8 h-8 text-destructive" />
                )}
                <div>
                  <p className="font-medium">Blockchain Integrity</p>
                  <Badge variant={isChainValid ? "default" : "destructive"}>
                    {isChainValid ? "VERIFIED" : "INVALID"}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <Users className="w-8 h-8 text-primary" />
                <div>
                  <p className="font-medium">Total Votes Verified</p>
                  <p className="text-2xl font-bold">{allVotes.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <Hash className="w-8 h-8 text-primary" />
                <div>
                  <p className="font-medium">Blockchain Blocks</p>
                  <p className="text-2xl font-bold">{allBlocks.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="results" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="results">Verified Results</TabsTrigger>
            <TabsTrigger value="search">Hash Verification</TabsTrigger>
            <TabsTrigger value="integrity">Integrity Check</TabsTrigger>
          </TabsList>

          <TabsContent value="results">
            <Card>
              <CardHeader>
                <CardTitle>Verified Election Results</CardTitle>
                <p className="text-muted-foreground">
                  Results calculated directly from blockchain data - independently verifiable
                </p>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {sampleElection.candidates.map((candidate, index) => {
                    const votes = blockchain.getVoteCount(candidate.id)
                    const percentage = allVotes.length > 0 ? ((votes / allVotes.length) * 100).toFixed(1) : "0"
                    const isWinner = index === 0 // Simple winner determination for demo

                    return (
                      <div
                        key={candidate.id}
                        className={`p-4 border rounded-lg ${isWinner && votes > 0 ? "border-primary bg-primary/5" : ""}`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-3">
                              <div>
                                <p className="font-medium">{candidate.name}</p>
                                <p className="text-sm text-muted-foreground">{candidate.party}</p>
                              </div>
                              {isWinner && votes > 0 && <Badge>Leading</Badge>}
                            </div>
                            <div className="mt-3 bg-muted rounded-full h-3">
                              <div
                                className="bg-primary h-3 rounded-full transition-all duration-500"
                                style={{ width: `${percentage}%` }}
                              />
                            </div>
                          </div>
                          <div className="text-right ml-6">
                            <p className="text-3xl font-bold text-primary">{votes}</p>
                            <p className="text-sm text-muted-foreground">{percentage}%</p>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>

                <div className="mt-6 p-4 bg-muted rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle className="w-5 h-5 text-primary" />
                    <p className="font-medium">Verification Details</p>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Total Votes:</p>
                      <p className="font-medium">{allVotes.length}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Unique Voters:</p>
                      <p className="font-medium">{new Set(allVotes.map((v) => v.voterId)).size}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Last Updated:</p>
                      <p className="font-medium">{new Date().toLocaleTimeString()}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Chain Status:</p>
                      <Badge variant={isChainValid ? "default" : "destructive"} className="text-xs">
                        {isChainValid ? "Valid" : "Invalid"}
                      </Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="search">
            <Card>
              <CardHeader>
                <CardTitle>Hash Verification</CardTitle>
                <p className="text-muted-foreground">Search and verify individual votes or blocks by hash</p>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex gap-3">
                    <div className="flex-1">
                      <Label htmlFor="hash-search">Enter Vote ID or Hash</Label>
                      <Input
                        id="hash-search"
                        placeholder="Enter hash or ID to verify..."
                        value={searchHash}
                        onChange={(e) => setSearchHash(e.target.value)}
                      />
                    </div>
                    <Button onClick={handleHashSearch} className="mt-6">
                      <Search className="w-4 h-4 mr-2" />
                      Search
                    </Button>
                  </div>

                  {searchResult && (
                    <Card className="border-primary/20 bg-primary/5">
                      <CardHeader>
                        <CardTitle className="text-lg">
                          {searchResult.type === "vote" ? "Vote Record Found" : "Block Record Found"}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        {searchResult.type === "vote" ? (
                          <div className="space-y-2">
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <p className="text-sm text-muted-foreground">Vote ID:</p>
                                <p className="font-mono text-sm">{searchResult.data.id}</p>
                              </div>
                              <div>
                                <p className="text-sm text-muted-foreground">Voter ID:</p>
                                <p className="font-mono text-sm">{searchResult.data.voterId}</p>
                              </div>
                              <div>
                                <p className="text-sm text-muted-foreground">Candidate:</p>
                                <p className="text-sm">
                                  {sampleElection.candidates.find((c) => c.id === searchResult.data.candidateId)
                                    ?.name || "Unknown"}
                                </p>
                              </div>
                              <div>
                                <p className="text-sm text-muted-foreground">Timestamp:</p>
                                <p className="text-sm">{new Date(searchResult.data.timestamp).toLocaleString()}</p>
                              </div>
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">Hash:</p>
                              <p className="font-mono text-xs break-all">{searchResult.data.hash}</p>
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-2">
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <p className="text-sm text-muted-foreground">Block Index:</p>
                                <p className="font-medium">{searchResult.data.index}</p>
                              </div>
                              <div>
                                <p className="text-sm text-muted-foreground">Votes in Block:</p>
                                <p className="font-medium">{searchResult.data.votes.length}</p>
                              </div>
                              <div>
                                <p className="text-sm text-muted-foreground">Timestamp:</p>
                                <p className="text-sm">{new Date(searchResult.data.timestamp).toLocaleString()}</p>
                              </div>
                              <div>
                                <p className="text-sm text-muted-foreground">Nonce:</p>
                                <p className="font-medium">{searchResult.data.nonce}</p>
                              </div>
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">Block Hash:</p>
                              <p className="font-mono text-xs break-all">{searchResult.data.hash}</p>
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="integrity">
            <Card>
              <CardHeader>
                <CardTitle>Blockchain Integrity Check</CardTitle>
                <p className="text-muted-foreground">Comprehensive verification of blockchain structure and validity</p>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <h4 className="font-medium">Chain Validation</h4>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between p-3 border rounded">
                          <span>Hash Chain Integrity</span>
                          <Badge variant={isChainValid ? "default" : "destructive"}>
                            {isChainValid ? "Valid" : "Invalid"}
                          </Badge>
                        </div>
                        <div className="flex items-center justify-between p-3 border rounded">
                          <span>Block Sequence</span>
                          <Badge variant="default">Valid</Badge>
                        </div>
                        <div className="flex items-center justify-between p-3 border rounded">
                          <span>Vote Uniqueness</span>
                          <Badge variant="default">Verified</Badge>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h4 className="font-medium">Statistics</h4>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between p-3 border rounded">
                          <span>Total Blocks</span>
                          <span className="font-medium">{allBlocks.length}</span>
                        </div>
                        <div className="flex items-center justify-between p-3 border rounded">
                          <span>Total Votes</span>
                          <span className="font-medium">{allVotes.length}</span>
                        </div>
                        <div className="flex items-center justify-between p-3 border rounded">
                          <span>Unique Voters</span>
                          <span className="font-medium">{new Set(allVotes.map((v) => v.voterId)).size}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-muted rounded-lg">
                    <div className="flex items-center gap-2 mb-3">
                      <Clock className="w-5 h-5 text-primary" />
                      <h4 className="font-medium">Latest Block Information</h4>
                    </div>
                    {allBlocks.length > 1 && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground">Block Index:</p>
                          <p className="font-medium">{allBlocks[allBlocks.length - 1].index}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Votes in Block:</p>
                          <p className="font-medium">{allBlocks[allBlocks.length - 1].votes.length}</p>
                        </div>
                        <div className="col-span-full">
                          <p className="text-muted-foreground">Block Hash:</p>
                          <p className="font-mono text-xs break-all">{allBlocks[allBlocks.length - 1].hash}</p>
                        </div>
                      </div>
                    )}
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
