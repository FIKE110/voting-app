"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Shield, Lock, Eye, CheckCircle, ArrowRight, ArrowLeft } from "lucide-react"

interface OnboardingFlowProps {
  onComplete: () => void
}

export function OnboardingFlow({ onComplete }: OnboardingFlowProps) {
  const [currentStep, setCurrentStep] = useState(0)

  const steps = [
    {
      title: "Welcome to Blockchain Voting",
      icon: Shield,
      content: (
        <div className="space-y-4">
          <p className="text-muted-foreground">
            Experience the future of secure, transparent, and tamper-proof voting using blockchain technology.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="text-center p-4 border rounded-lg">
              <Shield className="w-8 h-8 mx-auto mb-2 text-primary" />
              <h4 className="font-medium">Secure</h4>
              <p className="text-sm text-muted-foreground">Cryptographically protected</p>
            </div>
            <div className="text-center p-4 border rounded-lg">
              <Eye className="w-8 h-8 mx-auto mb-2 text-primary" />
              <h4 className="font-medium">Transparent</h4>
              <p className="text-sm text-muted-foreground">Publicly verifiable</p>
            </div>
            <div className="text-center p-4 border rounded-lg">
              <Lock className="w-8 h-8 mx-auto mb-2 text-primary" />
              <h4 className="font-medium">Immutable</h4>
              <p className="text-sm text-muted-foreground">Cannot be altered</p>
            </div>
          </div>
        </div>
      ),
    },
    {
      title: "How Blockchain Voting Works",
      icon: Lock,
      content: (
        <div className="space-y-4">
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-medium">
                1
              </div>
              <div>
                <h4 className="font-medium">Authenticate Securely</h4>
                <p className="text-sm text-muted-foreground">Verify your identity using your unique voter ID</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-medium">
                2
              </div>
              <div>
                <h4 className="font-medium">Cast Your Vote</h4>
                <p className="text-sm text-muted-foreground">
                  Select your candidate - your choice is encrypted and recorded
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-medium">
                3
              </div>
              <div>
                <h4 className="font-medium">Blockchain Storage</h4>
                <p className="text-sm text-muted-foreground">
                  Your vote is permanently stored on the blockchain - tamper-proof forever
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-medium">
                4
              </div>
              <div>
                <h4 className="font-medium">Verify Results</h4>
                <p className="text-sm text-muted-foreground">
                  Anyone can verify the election results using blockchain verification
                </p>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      title: "Your Vote is Protected",
      icon: CheckCircle,
      content: (
        <div className="space-y-4">
          <p className="text-muted-foreground">
            Every aspect of your voting experience is secured by blockchain technology:
          </p>
          <div className="space-y-3">
            <div className="flex items-center gap-3 p-3 border rounded-lg">
              <CheckCircle className="w-5 h-5 text-green-500" />
              <div>
                <h4 className="font-medium">Anonymous Voting</h4>
                <p className="text-sm text-muted-foreground">Your identity is protected while your vote is verified</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 border rounded-lg">
              <CheckCircle className="w-5 h-5 text-green-500" />
              <div>
                <h4 className="font-medium">No Double Voting</h4>
                <p className="text-sm text-muted-foreground">Blockchain prevents multiple votes from the same person</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 border rounded-lg">
              <CheckCircle className="w-5 h-5 text-green-500" />
              <div>
                <h4 className="font-medium">Permanent Record</h4>
                <p className="text-sm text-muted-foreground">
                  Your vote is stored forever and cannot be deleted or modified
                </p>
              </div>
            </div>
          </div>
        </div>
      ),
    },
  ]

  const currentStepData = steps[currentStep]
  const Icon = currentStepData.icon

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader className="text-center">
          <div className="flex items-center justify-center mb-4">
            <Icon className="w-12 h-12 text-primary" />
          </div>
          <CardTitle className="text-2xl">{currentStepData.title}</CardTitle>
          <div className="flex justify-center gap-2 mt-4">
            {steps.map((_, index) => (
              <div
                key={index}
                className={`w-2 h-2 rounded-full ${index === currentStep ? "bg-primary" : "bg-muted"}`}
              />
            ))}
          </div>
        </CardHeader>
        <CardContent>
          {currentStepData.content}

          <div className="flex justify-between mt-8">
            <Button
              variant="outline"
              onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
              disabled={currentStep === 0}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Previous
            </Button>

            {currentStep < steps.length - 1 ? (
              <Button onClick={() => setCurrentStep(currentStep + 1)}>
                Next
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            ) : (
              <Button onClick={onComplete} className="bg-primary">
                Start Voting
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
