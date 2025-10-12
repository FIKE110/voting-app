"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Plus, X, UserPlus } from "lucide-react"
import { enhancedBlockchain } from "@/lib/enhanced-blockchain"
import { toast } from "sonner"

export function CandidateRegistration() {
  const [isOpen, setIsOpen] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    party: "",
    description: "",
    biography: "",
    campaignWebsite: "",
    policies: [""],
    socialMedia: {
      twitter: "",
      facebook: "",
      instagram: "",
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const candidateData = {
      id: `candidate-${Date.now()}`,
      name: formData.name,
      party: formData.party,
      description: formData.description,
      biography: formData.biography,
      campaignWebsite: formData.campaignWebsite,
      policies: formData.policies.filter((p) => p.trim() !== ""),
      endorsements: [],
      socialMedia: formData.socialMedia,
    }

    const success = enhancedBlockchain.registerCandidate(candidateData)

    if (success) {
      toast("Registration Successful")
      setIsOpen(false)
      setFormData({
        name: "",
        party: "",
        description: "",
        biography: "",
        campaignWebsite: "",
        policies: [""],
        socialMedia: { twitter: "", facebook: "", instagram: "" },
      })
    } else {
      toast("This candidate is already registered")
    }
  }

  const addPolicy = () => {
    setFormData((prev) => ({
      ...prev,
      policies: [...prev.policies, ""],
    }))
  }

  const removePolicy = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      policies: prev.policies.filter((_, i) => i !== index),
    }))
  }

  const updatePolicy = (index: number, value: string) => {
    setFormData((prev) => ({
      ...prev,
      policies: prev.policies.map((p, i) => (i === index ? value : p)),
    }))
  }

  if (!isOpen) {
    return (
      <Button onClick={() => setIsOpen(true)} className="mb-4">
        <UserPlus className="w-4 h-4 mr-2" />
        Register as Candidate
      </Button>
    )
  }

  return (
    <Card className="mb-6">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Candidate Registration</CardTitle>
        <Button variant="ghost" size="sm" onClick={() => setIsOpen(false)}>
          <X className="w-4 h-4" />
        </Button>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                required
              />
            </div>
            <div>
              <Label htmlFor="party">Political Party</Label>
              <Input
                id="party"
                value={formData.party}
                onChange={(e) => setFormData((prev) => ({ ...prev, party: e.target.value }))}
                required
              />
            </div>
          </div>

          <div>
            <Label htmlFor="description">Campaign Slogan</Label>
            <Input
              id="description"
              value={formData.description}
              onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
              placeholder="Brief campaign message"
              required
            />
          </div>

          <div>
            <Label htmlFor="biography">Biography</Label>
            <Textarea
              id="biography"
              value={formData.biography}
              onChange={(e) => setFormData((prev) => ({ ...prev, biography: e.target.value }))}
              placeholder="Tell voters about your background and experience"
              rows={3}
            />
          </div>

          <div>
            <Label htmlFor="website">Campaign Website</Label>
            <Input
              id="website"
              type="url"
              value={formData.campaignWebsite}
              onChange={(e) => setFormData((prev) => ({ ...prev, campaignWebsite: e.target.value }))}
              placeholder="https://your-campaign.com"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <Label>Policy Positions</Label>
              <Button type="button" variant="outline" size="sm" onClick={addPolicy}>
                <Plus className="w-4 h-4 mr-1" />
                Add Policy
              </Button>
            </div>
            <div className="space-y-2">
              {formData.policies.map((policy, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    value={policy}
                    onChange={(e) => updatePolicy(index, e.target.value)}
                    placeholder="Policy position or promise"
                  />
                  {formData.policies.length > 1 && (
                    <Button type="button" variant="outline" size="sm" onClick={() => removePolicy(index)}>
                      <X className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div>
            <Label>Social Media (Optional)</Label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2 mt-2">
              <Input
                placeholder="Twitter handle"
                value={formData.socialMedia.twitter}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    socialMedia: { ...prev.socialMedia, twitter: e.target.value },
                  }))
                }
              />
              <Input
                placeholder="Facebook page"
                value={formData.socialMedia.facebook}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    socialMedia: { ...prev.socialMedia, facebook: e.target.value },
                  }))
                }
              />
              <Input
                placeholder="Instagram handle"
                value={formData.socialMedia.instagram}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    socialMedia: { ...prev.socialMedia, instagram: e.target.value },
                  }))
                }
              />
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="submit" className="flex-1">
              Register Candidate
            </Button>
            <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
