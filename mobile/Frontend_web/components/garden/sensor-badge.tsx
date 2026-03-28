import { Battery, BatteryLow, BatteryWarning, Wifi, WifiOff } from "lucide-react"
import { cn } from "@/lib/utils"

interface SensorBadgeProps {
  status: "online" | "offline"
  battery?: number
  className?: string
}

export function SensorBadge({ status, battery, className }: SensorBadgeProps) {
  const isOnline = status === "online"
  
  const getBatteryIcon = (level: number) => {
    if (level <= 20) return BatteryLow
    if (level <= 50) return BatteryWarning
    return Battery
  }

  const BatteryIcon = battery !== undefined ? getBatteryIcon(battery) : Battery

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className={cn(
        "flex items-center gap-1.5 rounded-full px-2 py-1 text-xs font-medium",
        isOnline ? "bg-accent/10 text-accent" : "bg-destructive/10 text-destructive"
      )}>
        <span className={cn(
          "h-2 w-2 rounded-full",
          isOnline ? "bg-accent" : "bg-destructive"
        )} />
        {isOnline ? "Online" : "Offline"}
      </div>
      {battery !== undefined && (
        <div className={cn(
          "flex items-center gap-1 text-xs",
          battery <= 20 ? "text-destructive" : battery <= 50 ? "text-warning" : "text-muted-foreground"
        )}>
          <BatteryIcon className="h-4 w-4" />
          <span>{battery}%</span>
        </div>
      )}
    </div>
  )
}

interface WifiSignalProps {
  strength: number // 0-100
  className?: string
}

export function WifiSignal({ strength, className }: WifiSignalProps) {
  const isConnected = strength > 0
  
  return (
    <div className={cn("flex items-center gap-1 text-xs text-muted-foreground", className)}>
      {isConnected ? (
        <Wifi className={cn(
          "h-4 w-4",
          strength > 70 ? "text-accent" : strength > 30 ? "text-warning" : "text-destructive"
        )} />
      ) : (
        <WifiOff className="h-4 w-4 text-destructive" />
      )}
      <span>{strength}%</span>
    </div>
  )
}
