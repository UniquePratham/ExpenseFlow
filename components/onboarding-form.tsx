"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2 } from "lucide-react"

interface Country {
  name: string
  code: string
  currency: string
  currencyCode: string
}

export function OnboardingForm({ user }: { user: any }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [countries, setCountries] = useState<Country[]>([])
  const [loadingCountries, setLoadingCountries] = useState(true)
  const [formData, setFormData] = useState({
    companyName: "",
    countryCode: "",
    currencyCode: "",
  })

  useEffect(() => {
    // Fetch countries and currencies
    fetch("https://restcountries.com/v3.1/all?fields=name,currencies,cca2")
      .then((res) => res.json())
      .then((data) => {
        const countryList: Country[] = data
          .map((country: any) => {
            const currencyCode = Object.keys(country.currencies || {})[0]
            const currency = country.currencies?.[currencyCode]
            return {
              name: country.name.common,
              code: country.cca2,
              currency: currency?.name || "",
              currencyCode: currencyCode || "",
            }
          })
          .filter((c: Country) => c.currencyCode)
          .sort((a: Country, b: Country) => a.name.localeCompare(b.name))

        setCountries(countryList)
        setLoadingCountries(false)
      })
      .catch((error) => {
        console.error("[v0] Error fetching countries:", error)
        setLoadingCountries(false)
      })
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
      console.error("[v0] Error creating company:", error)
      alert("Failed to create company. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const selectedCountry = countries.find((c) => c.code === formData.countryCode)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Company Information</CardTitle>
        <CardDescription>Tell us about your company to set up your expense management system</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="companyName">Company Name</Label>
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
                <SelectValue placeholder={loadingCountries ? "Loading countries..." : "Select your country"} />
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
              <div className="p-3 bg-muted rounded-md">
                <p className="text-sm font-medium">
                  {selectedCountry.currency} ({selectedCountry.currencyCode})
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  This will be your company's default currency for expense reporting
                </p>
              </div>
            </div>
          )}

          <Button
            type="submit"
            className="w-full"
            size="lg"
            disabled={loading || !formData.companyName || !formData.countryCode}
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creating Company...
              </>
            ) : (
              "Complete Setup"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
