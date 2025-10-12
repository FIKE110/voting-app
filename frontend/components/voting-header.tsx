import { Shield, Vote } from "lucide-react"

export function VotingHeader() {
  return (
    <header className="bg-card border-b border-border sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-3 sm:px-4 py-3 sm:py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 bg-primary rounded-lg">
              <Vote className="w-4 h-4 sm:w-6 sm:h-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-bold text-foreground">SecureVote</h1>
              <p className="text-xs sm:text-sm text-muted-foreground">Blockchain Voting System</p>
            </div>
          </div>

          <div className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm text-muted-foreground">
            <Shield className="w-3 h-3 sm:w-4 sm:h-4 text-primary flex-shrink-0" />
            <span className="hidden sm:inline">Secured by Blockchain</span>
            <span className="sm:hidden">Secure</span>
          </div>
        </div>
      </div>
    </header>
  )
}
