export interface VoterProfile {
  id: string
  name: string
  email: string
  registrationDate: number
  votingHistory: string[]
  isEligible: boolean
  delegatedTo?: string
}

interface Candidate {
  id: string
  name: string
}

export interface CandidateProfile extends Candidate {
  registrationDate: number
  campaignWebsite?: string
   party:string
   description:string
  biography: string
  policies: string[]
  endorsements: string[]
  socialMedia: {
    twitter?: string
    facebook?: string
    instagram?: string
  }
}

interface Election {
  id: string
  name: string
}

export interface ElectionConfig extends Election {
  allowDelegation: boolean
  requireEmailVerification: boolean
  maxVotesPerVoter: number
  votingMethod: "single" | "ranked" | "approval"
  categories: string[]
}

export interface Notification {
  id: string
  type: "vote_cast" | "election_started" | "election_ended" | "candidate_registered" | "system_alert"
  title: string
  message: string
  timestamp: number
  read: boolean
  userId?: string
}

export interface AuditLog {
  id: string
  action: string
  userId: string
  timestamp: number
  details: any
  ipAddress?: string
}

class EnhancedBlockchainVoting {
  private voters: Map<string, VoterProfile> = new Map()
  private candidates: Map<string, CandidateProfile> = new Map()
  private elections: Map<string, ElectionConfig> = new Map()
  private notifications: Notification[] = []
  private auditLogs: AuditLog[] = []
  private delegations: Map<string, string> = new Map()

  constructor() {
    this.initializeSampleData()
  }

  private initializeSampleData() {
    // Initialize sample voters
    const sampleVoters: VoterProfile[] = [
      {
        id: "voter-001",
        name: "John Doe",
        email: "john@example.com",
        registrationDate: Date.now() - 86400000 * 30,
        votingHistory: [],
        isEligible: true,
      },
      {
        id: "voter-002",
        name: "Jane Smith",
        email: "jane@example.com",
        registrationDate: Date.now() - 86400000 * 25,
        votingHistory: [],
        isEligible: true,
      },
      {
        id: "voter-003",
        name: "Bob Johnson",
        email: "bob@example.com",
        registrationDate: Date.now() - 86400000 * 20,
        votingHistory: [],
        isEligible: true,
      },
    ]

    sampleVoters.forEach((voter) => this.voters.set(voter.id, voter))
  }

  public registerVoter(voter: Omit<VoterProfile, "registrationDate" | "votingHistory">): boolean {
    if (this.voters.has(voter.id)) {
      return false
    }

    const newVoter: VoterProfile = {
      ...voter,
      registrationDate: Date.now(),
      votingHistory: [],
    }

    this.voters.set(voter.id, newVoter)
    this.addAuditLog("voter_registered", voter.id, { voterName: voter.name })
    this.addNotification("system_alert", "New Voter Registered", `${voter.name} has registered to vote`)

    return true
  }

  public registerCandidate(candidate: Omit<CandidateProfile, "registrationDate">): boolean {
    if (this.candidates.has(candidate.id)) {
      return false
    }

    const newCandidate: CandidateProfile = {
      ...candidate,
      registrationDate: Date.now(),
    }

    this.candidates.set(candidate.id, newCandidate)
    this.addAuditLog("candidate_registered", "system", { candidateName: candidate.name })
    this.addNotification(
      "candidate_registered",
      "New Candidate Registered",
      `${candidate.name} is now running for office`,
    )

    return true
  }

  public delegateVote(voterId: string, delegateToId: string): boolean {
    const voter = this.voters.get(voterId)
    const delegate = this.voters.get(delegateToId)

    if (!voter || !delegate || !voter.isEligible || !delegate.isEligible) {
      return false
    }

    this.delegations.set(voterId, delegateToId)
    voter.delegatedTo = delegateToId
    this.voters.set(voterId, voter)

    this.addAuditLog("vote_delegated", voterId, { delegatedTo: delegateToId })
    this.addNotification("system_alert", "Vote Delegated", `Your vote has been delegated to ${delegate.name}`)

    return true
  }

  public getVoterProfile(voterId: string): VoterProfile | undefined {
    return this.voters.get(voterId)
  }

  public getCandidateProfile(candidateId: string): CandidateProfile | undefined {
    return this.candidates.get(candidateId)
  }

  public getAllCandidates(): CandidateProfile[] {
    return Array.from(this.candidates.values())
  }

  public getAllVoters(): VoterProfile[] {
    return Array.from(this.voters.values())
  }

  public getNotifications(userId?: string): Notification[] {
    return this.notifications
      .filter((n) => !userId || !n.userId || n.userId === userId)
      .sort((a, b) => b.timestamp - a.timestamp)
  }

  public markNotificationRead(notificationId: string): void {
    const notification = this.notifications.find((n) => n.id === notificationId)
    if (notification) {
      notification.read = true
    }
  }

  public getAuditLogs(): AuditLog[] {
    return this.auditLogs.sort((a, b) => b.timestamp - a.timestamp)
  }

  private addNotification(type: Notification["type"], title: string, message: string, userId?: string): void {
    const notification: Notification = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      type,
      title,
      message,
      timestamp: Date.now(),
      read: false,
      userId,
    }
    this.notifications.push(notification)
  }

  private addAuditLog(action: string, userId: string, details: any): void {
    const log: AuditLog = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      action,
      userId,
      timestamp: Date.now(),
      details,
    }
    this.auditLogs.push(log)
  }

  public getVotingStatistics() {
    const totalVoters = this.voters.size
    const eligibleVoters = Array.from(this.voters.values()).filter((v) => v.isEligible).length
    const totalDelegations = this.delegations.size
    const totalCandidates = this.candidates.size

    return {
      totalVoters,
      eligibleVoters,
      totalDelegations,
      totalCandidates,
      participationRate: totalVoters > 0 ? ((eligibleVoters / totalVoters) * 100).toFixed(1) : "0",
    }
  }
}

export const enhancedBlockchain = new EnhancedBlockchainVoting()
