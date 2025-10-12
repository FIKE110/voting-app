import type { Election, Candidate } from "./blockchain"

export const sampleCandidates: Candidate[] = [
  {
    id: "candidate-1",
    name: "Alice Johnson",
    party: "Progressive Party",
    description: "Focused on healthcare reform and environmental sustainability",
  },
  {
    id: "candidate-2",
    name: "Bob Smith",
    party: "Unity Coalition",
    description: "Advocating for economic growth and education investment",
  },
  {
    id: "candidate-3",
    name: "Carol Davis",
    party: "Independent",
    description: "Promoting transparency and government accountability",
  },
]

export const sampleElection: Election = {
  id: "election-2024",
  title: "2024 Digital Democracy Election",
  description: "A secure blockchain-based election demonstrating the future of digital voting",
  candidates: sampleCandidates,
  startTime: Date.now() - 86400000, // Started 1 day ago
  endTime: Date.now() + 86400000, // Ends in 1 day
  isActive: true,
}

export function isElectionActive(election: Election): boolean {
  const now = Date.now()
  return election.isActive && now >= election.startTime && now <= election.endTime
}

export function getTimeRemaining(election: Election): string {
  const now = Date.now()
  const timeLeft = election.endTime - now

  if (timeLeft <= 0) {
    return "Election ended"
  }

  const hours = Math.floor(timeLeft / (1000 * 60 * 60))
  const minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60))

  return `${hours}h ${minutes}m remaining`
}
