import { Scissors, DollarSign, TrendingUp, Settings } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-50">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8 text-center">
          <div className="mb-4 flex items-center justify-center gap-3">
            <Scissors className="h-10 w-10 text-amber-700" />
            <h1 className="text-4xl font-bold text-amber-900">The Porfiao</h1>
          </div>
          <p className="text-lg text-amber-700">Sistema de Gestión para Barbería</p>
        </div>

        <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-2">
          <Card className="border-amber-200 bg-white shadow-lg transition-shadow hover:shadow-xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-amber-900">
                <Scissors className="h-5 w-5" />
                Nuevo Servicio
              </CardTitle>
              <CardDescription>Registrar un corte, barba o combo</CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/services/new">
                <Button className="w-full bg-amber-700 hover:bg-amber-800">Agregar Servicio</Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="border-amber-200 bg-white shadow-lg transition-shadow hover:shadow-xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-amber-900">
                <DollarSign className="h-5 w-5" />
                Nuevo Gasto
              </CardTitle>
              <CardDescription>Registrar insumos, limpieza, etc.</CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/expenses/new">
                <Button className="w-full bg-orange-700 hover:bg-orange-800">Agregar Gasto</Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="border-amber-200 bg-white shadow-lg transition-shadow hover:shadow-xl md:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-amber-900">
                <TrendingUp className="h-5 w-5" />
                Dashboard
              </CardTitle>
              <CardDescription>Ver estadísticas y reportes</CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/dashboard">
                <Button className="w-full bg-emerald-700 hover:bg-emerald-800">Ver Dashboard</Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="border-blue-200 bg-white shadow-lg transition-shadow hover:shadow-xl md:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-amber-900">
                <Settings className="h-5 w-5" />
                Panel de Administrador
              </CardTitle>
              <CardDescription>Gestionar barberos y comisiones</CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/admin">
                <Button className="w-full bg-blue-700 hover:bg-blue-800">Ir a Administración</Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
