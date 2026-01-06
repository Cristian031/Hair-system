"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { UserPlus, Edit, Trash2, Loader2 } from "lucide-react"
import { Switch } from "@/components/ui/switch"

interface Barber {
  id: string
  name: string
  commission_percentage: number
  active: boolean
}

export function AdminView() {
  const [barbers, setBarbers] = useState<Barber[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingBarber, setEditingBarber] = useState<Barber | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    commission_percentage: "50",
  })

  useEffect(() => {
    loadBarbers()
  }, [])

  async function loadBarbers() {
    setIsLoading(true)
    const supabase = createClient()
    const { data } = await supabase.from("barbers").select("*").order("name")
    if (data) setBarbers(data)
    setIsLoading(false)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const supabase = createClient()

    if (editingBarber) {
      await supabase
        .from("barbers")
        .update({
          name: formData.name,
          commission_percentage: Number.parseFloat(formData.commission_percentage),
        })
        .eq("id", editingBarber.id)
    } else {
      await supabase.from("barbers").insert({
        name: formData.name,
        commission_percentage: Number.parseFloat(formData.commission_percentage),
        active: true,
      })
    }

    setIsDialogOpen(false)
    setEditingBarber(null)
    setFormData({ name: "", commission_percentage: "50" })
    loadBarbers()
  }

  async function toggleActive(barber: Barber) {
    const supabase = createClient()
    await supabase.from("barbers").update({ active: !barber.active }).eq("id", barber.id)
    loadBarbers()
  }

  async function deleteBarber(id: string) {
    if (!confirm("¿Estás seguro de eliminar este barbero?")) return
    const supabase = createClient()
    await supabase.from("barbers").delete().eq("id", id)
    loadBarbers()
  }

  function openEditDialog(barber: Barber) {
    setEditingBarber(barber)
    setFormData({
      name: barber.name,
      commission_percentage: barber.commission_percentage.toString(),
    })
    setIsDialogOpen(true)
  }

  function openNewDialog() {
    setEditingBarber(null)
    setFormData({ name: "", commission_percentage: "50" })
    setIsDialogOpen(true)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-blue-700" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-blue-900">Panel de Administrador</h1>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={openNewDialog} className="gap-2 bg-blue-700 hover:bg-blue-800">
              <UserPlus className="h-4 w-4" />
              Nuevo Barbero
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingBarber ? "Editar Barbero" : "Nuevo Barbero"}</DialogTitle>
              <DialogDescription>
                {editingBarber ? "Actualiza la información del barbero" : "Agrega un nuevo barbero al sistema"}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nombre *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  placeholder="Ej: Juan Pérez"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="commission">Porcentaje de Comisión *</Label>
                <Input
                  id="commission"
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  value={formData.commission_percentage}
                  onChange={(e) => setFormData({ ...formData, commission_percentage: e.target.value })}
                  required
                  placeholder="Ej: 50"
                />
              </div>
              <Button type="submit" className="w-full bg-blue-700 hover:bg-blue-800">
                {editingBarber ? "Actualizar" : "Crear"} Barbero
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="border-blue-200 bg-white">
        <CardHeader>
          <CardTitle className="text-blue-900">Barberos Registrados</CardTitle>
          <CardDescription>Gestiona barberos, comisiones y estados</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nombre</TableHead>
                <TableHead>Comisión</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {barbers.map((barber) => (
                <TableRow key={barber.id}>
                  <TableCell className="font-medium">{barber.name}</TableCell>
                  <TableCell>{barber.commission_percentage}%</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Switch checked={barber.active} onCheckedChange={() => toggleActive(barber)} />
                      <span className="text-sm">{barber.active ? "Activo" : "Inactivo"}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" size="sm" onClick={() => openEditDialog(barber)} className="gap-1">
                        <Edit className="h-3 w-3" />
                        Editar
                      </Button>
                      <Button variant="destructive" size="sm" onClick={() => deleteBarber(barber.id)} className="gap-1">
                        <Trash2 className="h-3 w-3" />
                        Eliminar
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
