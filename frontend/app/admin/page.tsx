"use client"

import { useState } from "react"
import { AdminAuth } from "@/components/admin-auth"
import { AdminDashboard } from "@/components/admin-dashboard"

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  const handleAuthenticate = () => {
    setIsAuthenticated(true)
  }

  const handleLogout = () => {
    setIsAuthenticated(false)
  }

  if (!isAuthenticated) {
    return <AdminAuth onAuthenticate={handleAuthenticate} />
  }

  return <AdminDashboard onLogout={handleLogout} />
}
