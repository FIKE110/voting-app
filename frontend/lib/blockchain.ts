export interface Vote {
  id: string
  voterId: string
  candidateId: string
  timestamp: number
  hash: string
  previousHash: string
}

export interface Block {
  index: number
  timestamp: number
  votes: Vote[]
  hash: string
  previousHash: string
  nonce: number
}

export interface Candidate {
  id: string
  name: string
  party: string
  description: string
}

export interface Election {
  id: string
  title: string
  description: string
  candidates: Candidate[]
  startTime: number
  endTime: number
  isActive: boolean
}

class BlockchainVoting {
  private chain: Block[] = []
  private difficulty = 2
  private pendingVotes: Vote[] = []

  constructor() {
    this.chain = [this.createGenesisBlock()]
  }

  private createGenesisBlock(): Block {
    return {
      index: 0,
      timestamp: Date.now(),
      votes: [],
      hash: "0",
      previousHash: "",
      nonce: 0,
    }
  }

  private calculateHash(block: Block): string {
    return this.sha256(block.index + block.previousHash + block.timestamp + JSON.stringify(block.votes) + block.nonce)
  }

  private sha256(data: string): string {
    // Simple hash function for demo - in production use crypto.subtle.digest
    let hash = 0
    for (let i = 0; i < data.length; i++) {
      const char = data.charCodeAt(i)
      hash = (hash << 5) - hash + char
      hash = hash & hash // Convert to 32-bit integer
    }
    return Math.abs(hash).toString(16)
  }

  private mineBlock(block: Block): void {
    const target = Array(this.difficulty + 1).join("0")

    while (block.hash.substring(0, this.difficulty) !== target) {
      block.nonce++
      block.hash = this.calculateHash(block)
    }
  }

  public addVote(vote: Vote): boolean {
    // Verify vote hasn't been cast by this voter
    if (this.hasVoterVoted(vote.voterId)) {
      return false
    }

    this.pendingVotes.push(vote)
    return true
  }

  public minePendingVotes(): void {
    const block: Block = {
      index: this.chain.length,
      timestamp: Date.now(),
      votes: this.pendingVotes,
      hash: "",
      previousHash: this.getLatestBlock().hash,
      nonce: 0,
    }

    this.mineBlock(block)
    this.chain.push(block)
    this.pendingVotes = []
  }

  private getLatestBlock(): Block {
    return this.chain[this.chain.length - 1]
  }

  public hasVoterVoted(voterId: string): boolean {
    for (const block of this.chain) {
      for (const vote of block.votes) {
        if (vote.voterId === voterId) {
          return true
        }
      }
    }
    return false
  }

  public getVoteCount(candidateId: string): number {
    let count = 0
    for (const block of this.chain) {
      for (const vote of block.votes) {
        if (vote.candidateId === candidateId) {
          count++
        }
      }
    }
    return count
  }

  public getAllVotes(): Vote[] {
    const allVotes: Vote[] = []
    for (const block of this.chain) {
      allVotes.push(...block.votes)
    }
    return allVotes
  }

  public isChainValid(): boolean {
    for (let i = 1; i < this.chain.length; i++) {
      const currentBlock = this.chain[i]
      const previousBlock = this.chain[i - 1]

      if (currentBlock.hash !== this.calculateHash(currentBlock)) {
        return false
      }

      if (currentBlock.previousHash !== previousBlock.hash) {
        return false
      }
    }
    return true
  }

  public getBlockchain(): Block[] {
    return this.chain
  }
}

// Singleton instance
export const blockchain = new BlockchainVoting()

// Utility functions
export function generateVoteId(): string {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9)
}

export function createVote(voterId: string, candidateId: string): Vote {
  const vote: Vote = {
    id: generateVoteId(),
    voterId,
    candidateId,
    timestamp: Date.now(),
    hash: "",
    previousHash: "",
  }

  // Calculate vote hash
  vote.hash = blockchain["sha256"](vote.id + vote.voterId + vote.candidateId + vote.timestamp)

  return vote
}
