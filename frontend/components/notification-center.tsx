"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Bell, X, AlertCircle, Users, Vote } from "lucide-react"
import { enhancedBlockchain } from "@/lib/enhanced-blockchain"
import type { Notification } from "@/lib/enhanced-blockchain"

interface NotificationCenterProps {
  userId?: string
}

export function NotificationCenter({ userId }: NotificationCenterProps) {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    const loadNotifications = () => {
      const allNotifications = enhancedBlockchain.getNotifications(userId)
      setNotifications(allNotifications)
    }

    loadNotifications()
    const interval = setInterval(loadNotifications, 5000) // Refresh every 5 seconds

    return () => clearInterval(interval)
  }, [userId])

  const unreadCount = notifications.filter((n) => !n.read).length

  const handleMarkAsRead = (notificationId: string) => {
    enhancedBlockchain.markNotificationRead(notificationId)
    setNotifications((prev) => prev.map((n) => (n.id === notificationId ? { ...n, read: true } : n)))
  }

  const getNotificationIcon = (type: Notification["type"]) => {
    switch (type) {
      case "vote_cast":
        return <Vote className="w-4 h-4" />
      case "candidate_registered":
        return <Users className="w-4 h-4" />
      case "system_alert":
        return <AlertCircle className="w-4 h-4" />
      default:
        return <Bell className="w-4 h-4" />
    }
  }

  return (
    <div className="relative">
      <Button variant="outline" size="sm" onClick={() => setIsOpen(!isOpen)} className="relative h-9 w-9 p-0">
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <Badge
            variant="destructive"
            className="absolute -top-2 -right-2 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs"
          >
            {unreadCount}
          </Badge>
        )}
      </Button>

      {isOpen && (
        /* Made notification panel more mobile-friendly with responsive width and positioning */
        <Card className="absolute right-0 top-12 w-[90vw] max-w-80 sm:w-80 z-50 shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between pb-3 px-3 sm:px-6">
            <CardTitle className="text-base sm:text-lg">Notifications</CardTitle>
            <Button variant="ghost" size="sm" onClick={() => setIsOpen(false)} className="h-8 w-8 p-0">
              <X className="w-4 h-4" />
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-64 sm:h-80">
              {notifications.length === 0 ? (
                <div className="p-4 text-center text-muted-foreground text-sm">No notifications</div>
              ) : (
                <div className="space-y-1">
                  {notifications.map((notification) => (
                    <div
                      key={notification.id}
                      className={`p-3 border-b hover:bg-muted/50 cursor-pointer transition-colors ${
                        !notification.read ? "bg-primary/5" : ""
                      }`}
                      onClick={() => handleMarkAsRead(notification.id)}
                    >
                      <div className="flex items-start gap-2 sm:gap-3">
                        <div className="mt-1 flex-shrink-0">{getNotificationIcon(notification.type)}</div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-xs sm:text-sm leading-tight">{notification.title}</p>
                          <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">{notification.message}</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {new Date(notification.timestamp).toLocaleString()}
                          </p>
                        </div>
                        {!notification.read && <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0" />}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
