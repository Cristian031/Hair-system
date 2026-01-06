"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Scissors, Loader2 } from "lucide-react"

interface Barber {
  id: string
  name: string
}

export function NewServiceForm() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [barbers, setBarbers] = useState<Barber[]>([])
  const [formData, setFormData] = useState({
    customer_name: "",
    service_type: "",
    barber_id: "",
    price: "",
    payment_method: "",
  })

  useEffect(() => {
    async function loadBarbers() {
      const supabase = createClient()
      const { data } = await supabase.from("barbers").select("id, name").eq("active", true).order("name")

      if (data) setBarbers(data)
    }
    loadBarbers()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    const supabase = createClient()
    const { error } = await supabase.from("services").insert({
      customer_name: formData.customer_name || null,
      service_type: formData.service_type,
      barber_id: formData.barber_id,
      price: Number.parseFloat(formData.price),
      payment_method: formData.payment_method,
      date: new Date().toISOString(),
    })

    setIsLoading(false)

    if (!error) {
      router.push("/")
    }
  }

  return (
    <Card className="mx-auto max-w-md border-amber-200 bg-white shadow-xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-2xl text-amber-900">
          <Scissors className="h-6 w-6" />
          Nuevo Servicio
        </CardTitle>
        <CardDescription>Registra un nuevo corte, barba o combo</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="customer_name">Nombre del Cliente (Opcional)</Label>
            <Input
              id="customer_name"
              placeholder="Ej: Juan Pérez"
              value={formData.customer_name}
              onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="service_type">Tipo de Servicio *</Label>
            <Select
              value={formData.service_type}
              onValueChange={(value) => setFormData({ ...formData, service_type: value })}
              required
            >
              <SelectTrigger>
                <SelectValue placeholder="Seleccionar servicio" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Corte">Corte</SelectItem>
                <SelectItem value="Barba">Barba</SelectItem>
                <SelectItem value="Combo">Combo</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="barber_id">Barbero *</Label>
            <Select
              value={formData.barber_id}
              onValueChange={(value) => setFormData({ ...formData, barber_id: value })}
              required
            >
              <SelectTrigger>
                <SelectValue placeholder="Seleccionar barbero" />
              </SelectTrigger>
              <SelectContent>
                {barbers.map((barber) => (
                  <SelectItem key={barber.id} value={barber.id}>
                    {barber.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="price">Precio *</Label>
            <Input
              id="price"
              type="number"
              step="0.01"
              placeholder="Ej: 150.00"
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: e.target.value })}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="payment_method">Método de Pago *</Label>
            <Select
              value={formData.payment_method}
              onValueChange={(value) => setFormData({ ...formData, payment_method: value })}
              required
            >
              <SelectTrigger>
                <SelectValue placeholder="Seleccionar método" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Efectivo">Efectivo</SelectItem>
                <SelectItem value="Tarjeta">Tarjeta</SelectItem>
                <SelectItem value="Transferencia">Transferencia</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button type="submit" className="w-full bg-amber-700 hover:bg-amber-800" disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Guardando...
              </>
            ) : (
              "Guardar Servicio"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
