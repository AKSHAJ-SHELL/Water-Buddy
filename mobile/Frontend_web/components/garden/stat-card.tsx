import { Card, CardContent } from "@/components/ui/card"
import { TrendingUp, TrendingDown, Minus } from "lucide-react"
import { cn } from "@/lib/utils"

interface StatCardProps {
  title: string
  value: string
  subtitle?: string
  trend?: "up" | "down" | "neutral"
  trendLabel?: string
  icon?: React.ReactNode
  className?: string
  variant?: "default" | "success" | "primary"
}

export function StatCard({
  title,
  value,
  subtitle,
  trend,
  trendLabel,
  icon,
  className,
  variant = "default"
}: StatCardProps) {
  const TrendIcon = trend === "up" ? TrendingUp : trend === "down" ? TrendingDown : Minus
  
  return (
    <Card className={cn(
      variant === "success" && "bg-accent/10 border-accent/30",
      variant === "primary" && "bg-primary text-primary-foreground",
      className
    )}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <p className={cn(
              "text-xs font-medium",
              variant === "primary" ? "text-primary-foreground/80" : "text-muted-foreground"
            )}>
              {title}
            </p>
            <p className={cn(
              "text-2xl font-bold",
              variant === "primary" ? "text-primary-foreground" : "text-foreground"
            )}>
              {value}
            </p>
            {subtitle && (
              <p className={cn(
                "text-xs",
                variant === "primary" ? "text-primary-foreground/70" : "text-muted-foreground"
              )}>
                {subtitle}
              </p>
            )}
          </div>
          {icon && (
            <div className={cn(
              "flex h-10 w-10 items-center justify-center rounded-lg",
              variant === "primary" ? "bg-primary-foreground/20" : "bg-secondary"
            )}>
              {icon}
            </div>
          )}
        </div>
        {trend && trendLabel && (
          <div className={cn(
            "mt-3 flex items-center gap-1 text-xs font-medium",
            trend === "up" && "text-accent",
            trend === "down" && "text-destructive",
            trend === "neutral" && "text-muted-foreground"
          )}>
            <TrendIcon className="h-3 w-3" />
            <span>{trendLabel}</span>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
