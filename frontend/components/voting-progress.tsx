"use client"

import { Card, CardContent } from "@/components/ui/card"
import { CheckCircle, Lock, Vote, BarChart3 } from "lucide-react"

interface VotingProgressProps {
  currentStep: "authenticate" | "vote" | "verify" | "complete"
  hasVoted: boolean
}

export function VotingProgress({ currentStep, hasVoted }: VotingProgressProps) {
  const steps = [
    {
      id: "authenticate",
      title: "Authenticate",
      description: "Verify your voter identity",
      icon: Lock,
      completed: currentStep !== "authenticate",
    },
    {
      id: "vote",
      title: "Cast Vote",
      description: "Select your candidate",
      icon: Vote,
      completed: hasVoted,
    },
    {
      id: "verify",
      title: "Blockchain Storage",
      description: "Vote recorded on blockchain",
      icon: CheckCircle,
      completed: hasVoted,
    },
    {
      id: "complete",
      title: "View Results",
      description: "See election results",
      icon: BarChart3,
      completed: false,
    },
  ]

  return (
    <Card className="mb-6">
      <CardContent className="pt-6">
        <div className="flex items-center justify-between">
          {steps.map((step, index) => {
            const Icon = step.icon
            const isActive = step.id === currentStep
            const isCompleted = step.completed

            return (
              <div key={step.id} className="flex items-center">
                <div className="flex flex-col items-center">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center border-2 ${
                      isCompleted
                        ? "bg-primary border-primary text-primary-foreground"
                        : isActive
                          ? "border-primary text-primary"
                          : "border-muted text-muted-foreground"
                    }`}
                  >
                    {isCompleted ? <CheckCircle className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
                  </div>
                  <div className="text-center mt-2">
                    <p className={`text-sm font-medium ${isActive ? "text-primary" : "text-muted-foreground"}`}>
                      {step.title}
                    </p>
                    <p className="text-xs text-muted-foreground hidden sm:block">{step.description}</p>
                  </div>
                </div>
                {index < steps.length - 1 && (
                  <div className={`flex-1 h-0.5 mx-4 ${steps[index + 1].completed ? "bg-primary" : "bg-muted"}`} />
                )}
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
