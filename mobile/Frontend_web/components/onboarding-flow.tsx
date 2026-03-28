"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Progress } from "@/components/ui/progress"
import { Leaf, Home, DollarSign, Cpu, Check, Wifi, Plus } from "lucide-react"
import { cn } from "@/lib/utils"
import { saveOnboarding } from "@/lib/api"

const steps = [
  { id: 1, title: "Tell us about your yard", icon: Home },
  { id: 2, title: "Set up your billing", icon: DollarSign },
  { id: 3, title: "Pair your sensors", icon: Cpu },
]

export function OnboardingFlow() {
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(1)
  
  // Step 1 state
  const [yardSize, setYardSize] = useState("")
  const [numZones, setNumZones] = useState("4")
  const [zipCode, setZipCode] = useState("")
  
  // Step 2 state
  const [monthlyBill, setMonthlyBill] = useState("")
  const [outdoorPercent, setOutdoorPercent] = useState(40)
  const [utilityRate, setUtilityRate] = useState("0.007")
  const [utilityProvider, setUtilityProvider] = useState("")
  
  // Step 3 state
  const [pairedSensors, setPairedSensors] = useState<number[]>([])
  const [pairingSlot, setPairingSlot] = useState<number | null>(null)

  const progress = ((currentStep - 1) / (steps.length - 1)) * 100

  const handleNext = () => {
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1)
    }
  }

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleComplete = async () => {
    try {
      await saveOnboarding({
        zip_code: zipCode || "94607",
        monthly_bill_usd: Number(monthlyBill || "60"),
        outdoor_bill_pct: outdoorPercent,
        water_rate_per_gallon: Number(utilityRate || "0.007"),
      })
    } catch {
      // Let users continue demo flow even if API is unavailable.
    }
    router.push("/")
  }

  const handlePairSensor = (slot: number) => {
    setPairingSlot(slot)
    // Simulate pairing process
    setTimeout(() => {
      setPairedSensors((prev) => [...prev, slot])
      setPairingSlot(null)
    }, 2000)
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card px-4 py-4">
        <div className="mx-auto flex max-w-xl items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary">
            <Leaf className="h-5 w-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="font-semibold text-foreground">Garden Grower</h1>
            <p className="text-xs text-muted-foreground">Setup Wizard</p>
          </div>
        </div>
      </header>

      {/* Progress Bar */}
      <div className="mx-auto max-w-xl px-4 pt-6">
        <Progress value={progress} className="h-2" />
        <div className="mt-4 flex justify-between">
          {steps.map((step) => {
            const StepIcon = step.icon
            const isCompleted = step.id < currentStep
            const isCurrent = step.id === currentStep
            return (
              <div
                key={step.id}
                className={cn(
                  "flex flex-col items-center gap-2",
                  isCurrent ? "text-primary" : isCompleted ? "text-accent" : "text-muted-foreground"
                )}
              >
                <div
                  className={cn(
                    "flex h-10 w-10 items-center justify-center rounded-full border-2 transition-colors",
                    isCurrent
                      ? "border-primary bg-primary text-primary-foreground"
                      : isCompleted
                      ? "border-accent bg-accent text-accent-foreground"
                      : "border-muted bg-muted"
                  )}
                >
                  {isCompleted ? (
                    <Check className="h-5 w-5" />
                  ) : (
                    <StepIcon className="h-5 w-5" />
                  )}
                </div>
                <span className="text-center text-xs font-medium hidden sm:block">
                  {step.title}
                </span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Step Content */}
      <div className="mx-auto max-w-xl px-4 py-8">
        <Card>
          <CardHeader>
            <CardTitle className="text-xl">
              {steps[currentStep - 1].title}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {currentStep === 1 && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="yard-size">Yard Size (sq ft)</Label>
                  <Input
                    id="yard-size"
                    type="number"
                    value={yardSize}
                    onChange={(e) => setYardSize(e.target.value)}
                    placeholder="e.g., 2500"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Number of Zones</Label>
                  <Select value={numZones} onValueChange={setNumZones}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select zones" />
                    </SelectTrigger>
                    <SelectContent>
                      {[1, 2, 3, 4, 5, 6].map((num) => (
                        <SelectItem key={num} value={num.toString()}>
                          {num} zone{num > 1 ? "s" : ""}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="zip-code">ZIP Code</Label>
                  <Input
                    id="zip-code"
                    type="text"
                    value={zipCode}
                    onChange={(e) => setZipCode(e.target.value)}
                    placeholder="e.g., 94102"
                    maxLength={5}
                  />
                  <p className="text-xs text-muted-foreground">
                    Used to get local weather data and water rates
                  </p>
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="monthly-bill">Monthly Water Bill ($)</Label>
                  <Input
                    id="monthly-bill"
                    type="number"
                    value={monthlyBill}
                    onChange={(e) => setMonthlyBill(e.target.value)}
                    placeholder="e.g., 85"
                  />
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label>Outdoor Water Usage</Label>
                    <span className="text-sm font-semibold text-primary">
                      {outdoorPercent}%
                    </span>
                  </div>
                  <Slider
                    value={[outdoorPercent]}
                    onValueChange={([value]) => setOutdoorPercent(value)}
                    max={80}
                    min={10}
                    step={5}
                  />
                  <p className="text-xs text-muted-foreground">
                    Average Bay Area home uses 40% of water outdoors
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="utility-rate">Utility Rate ($/gallon)</Label>
                  <Input
                    id="utility-rate"
                    type="number"
                    step="0.001"
                    value={utilityRate}
                    onChange={(e) => setUtilityRate(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Utility Provider</Label>
                  <Select value={utilityProvider} onValueChange={setUtilityProvider}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select your provider" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ebmud">EBMUD</SelectItem>
                      <SelectItem value="sfpuc">SFPUC</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}

            {currentStep === 3 && (
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Power on your sensors and tap to pair. Each sensor will connect via WiFi and be assigned to a zone.
                </p>
                
                <div className="grid grid-cols-2 gap-3">
                  {Array.from({ length: parseInt(numZones) }).map((_, index) => {
                    const slotNum = index + 1
                    const isPaired = pairedSensors.includes(slotNum)
                    const isPairing = pairingSlot === slotNum
                    
                    return (
                      <button
                        key={slotNum}
                        onClick={() => !isPaired && !isPairing && handlePairSensor(slotNum)}
                        disabled={isPaired || isPairing}
                        className={cn(
                          "flex flex-col items-center gap-2 rounded-xl border-2 border-dashed p-6 transition-all",
                          isPaired
                            ? "border-accent bg-accent/10"
                            : isPairing
                            ? "border-primary bg-primary/5 animate-pulse"
                            : "border-border hover:border-primary hover:bg-secondary/50"
                        )}
                      >
                        <div
                          className={cn(
                            "flex h-12 w-12 items-center justify-center rounded-full",
                            isPaired
                              ? "bg-accent text-accent-foreground"
                              : isPairing
                              ? "bg-primary/20 text-primary"
                              : "bg-muted text-muted-foreground"
                          )}
                        >
                          {isPaired ? (
                            <Check className="h-6 w-6" />
                          ) : isPairing ? (
                            <Wifi className="h-6 w-6 animate-pulse" />
                          ) : (
                            <Plus className="h-6 w-6" />
                          )}
                        </div>
                        <span className="text-sm font-medium text-foreground">
                          Sensor {slotNum}
                        </span>
                        <span
                          className={cn(
                            "text-xs",
                            isPaired
                              ? "text-accent"
                              : isPairing
                              ? "text-primary"
                              : "text-muted-foreground"
                          )}
                        >
                          {isPaired ? "Paired" : isPairing ? "Pairing..." : "Tap to pair"}
                        </span>
                      </button>
                    )
                  })}
                </div>

                <div className="rounded-lg bg-secondary/50 p-4">
                  <h4 className="font-medium text-foreground">Pairing Instructions</h4>
                  <ol className="mt-2 space-y-1 text-sm text-muted-foreground">
                    <li>1. Power on your sensor (green LED will blink)</li>
                    <li>2. Tap the sensor slot above</li>
                    <li>3. Wait for WiFi connection (LED turns solid)</li>
                    <li>4. Assign the sensor to a zone in Settings</li>
                  </ol>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Navigation Buttons */}
        <div className="mt-6 flex justify-between">
          <Button
            variant="outline"
            onClick={handleBack}
            disabled={currentStep === 1}
          >
            Back
          </Button>
          {currentStep < steps.length ? (
            <Button onClick={handleNext}>
              Continue
            </Button>
          ) : (
            <Button onClick={handleComplete} className="gap-2">
              <Leaf className="h-4 w-4" />
              Get Started
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
