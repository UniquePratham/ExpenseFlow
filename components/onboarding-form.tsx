"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { Loader2 } from "lucide-react"
import { COUNTRIES, type Country } from "@/lib/countries"


export function OnboardingForm({ user }: { user: any }) {
  const router = useRouter()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [countries, setCountries] = useState<Country[]>([])
  const [loadingCountries, setLoadingCountries] = useState(true)
  const [formData, setFormData] = useState({
    companyName: "",
    countryCode: "",
    currencyCode: "",
  })

  useEffect(() => {
    // Countries come from a local list. The previous implementation fetched
    // restcountries.com/v3.1, which is deprecated and now returns
    // `{ success: false }` — leaving the dropdown empty and the setup button
    // permanently disabled.
    setCountries(COUNTRIES)
    setLoadingCountries(false)
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyName: formData.companyName,
          countryCode: formData.countryCode,
          currencyCode: formData.currencyCode,
          userName: user.name || "Admin User",
          userEmail: user.email,
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to create company")
      }

      router.push("/dashboard")
      router.refresh()
    } catch (error) {
      toast({
        title: "Workspace not created",
        description: "The server rejected the request. Try again.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const selectedCountry = countries.find((c) => c.code === formData.countryCode)

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="companyName">Company name</Label>
        <Input
          id="companyName"
          placeholder="Acme Inc."
          value={formData.companyName}
          onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="country">Country</Label>
        <Select
          value={formData.countryCode}
          onValueChange={(value) => {
            const country = countries.find((c) => c.code === value)
            setFormData({
              ...formData,
              countryCode: value,
              currencyCode: country?.currencyCode || "",
            })
          }}
          disabled={loadingCountries}
        >
          <SelectTrigger id="country">
            <SelectValue
              placeholder={loadingCountries ? "Loading countries…" : "Select your country"}
            />
          </SelectTrigger>
          <SelectContent>
            {countries.map((country) => (
              <SelectItem key={country.code} value={country.code}>
                {country.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {selectedCountry && (
        <div className="space-y-2">
          <Label>Currency</Label>
          <div className="rounded-md border bg-muted/50 p-3">
            <p className="text-sm font-medium">
              {selectedCountry.currency} ({selectedCountry.currencyCode})
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Every claim is converted into this currency for reporting.
            </p>
          </div>
        </div>
      )}

      <Button
        type="submit"
        className="w-full"
        disabled={loading || !formData.companyName || !formData.countryCode}
      >
        {loading ? (
          <>
            <Loader2 className="mr-2 size-4 animate-spin" />
            Creating workspace…
          </>
        ) : (
          "Complete setup"
        )}
      </Button>
    </form>
  )
}
