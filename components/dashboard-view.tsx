"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { DollarSign, TrendingUp, Scissors, TrendingDown, Loader2, Download } from "lucide-react"
import { Line, LineChart, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip } from "recharts"

interface Stats {
  totalRevenue: number
  totalExpenses: number
  totalServices: number
  netProfit: number
  barberStats: Array<{
    barber_name: string
    services_count: number
    total_revenue: number
    commission: number
  }>
}

interface ChartData {
  date: string
  profit: number
}

export function DashboardView() {
  const [timeRange, setTimeRange] = useState("today")
  const [stats, setStats] = useState<Stats | null>(null)
  const [chartData, setChartData] = useState<ChartData[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function loadStats() {
      setIsLoading(true)
      const supabase = createClient()

      // Calculate date range
      const now = new Date()
      let startDate: Date

      if (timeRange === "today") {
        startDate = new Date(now.setHours(0, 0, 0, 0))
      } else if (timeRange === "week") {
        startDate = new Date(now.setDate(now.getDate() - 7))
      } else {
        startDate = new Date(now.setDate(now.getDate() - 30))
      }

      // Fetch services
      const { data: services } = await supabase
        .from("services")
        .select("*, barbers(name, commission_percentage)")
        .gte("date", startDate.toISOString())

      // Fetch expenses
      const { data: expenses } = await supabase.from("expenses").select("*").gte("date", startDate.toISOString())

      // Calculate stats
      const totalRevenue = services?.reduce((sum, s) => sum + Number(s.price), 0) || 0
      const totalExpenses = expenses?.reduce((sum, e) => sum + Number(e.amount), 0) || 0
      const totalServices = services?.length || 0

      // Calculate barber stats
      const barberMap = new Map()
      services?.forEach((service) => {
        const barberId = service.barber_id
        const barberName = service.barbers?.name || "Desconocido"
        const commissionRate = service.barbers?.commission_percentage || 50
        const revenue = Number(service.price)
        const commission = (revenue * commissionRate) / 100

        if (barberMap.has(barberId)) {
          const existing = barberMap.get(barberId)
          existing.services_count += 1
          existing.total_revenue += revenue
          existing.commission += commission
        } else {
          barberMap.set(barberId, {
            barber_name: barberName,
            services_count: 1,
            total_revenue: revenue,
            commission: commission,
          })
        }
      })

      const barberStats = Array.from(barberMap.values())
      const totalCommissions = barberStats.reduce((sum, b) => sum + b.commission, 0)
      const netProfit = totalRevenue - totalExpenses - totalCommissions

      setStats({
        totalRevenue,
        totalExpenses,
        totalServices,
        netProfit,
        barberStats,
      })

      const dailyData = new Map<string, { revenue: number; expenses: number; commissions: number }>()

      services?.forEach((service) => {
        const date = new Date(service.date).toLocaleDateString("es-AR")
        const revenue = Number(service.price)
        const commissionRate = service.barbers?.commission_percentage || 50
        const commission = (revenue * commissionRate) / 100

        if (dailyData.has(date)) {
          const existing = dailyData.get(date)!
          existing.revenue += revenue
          existing.commissions += commission
        } else {
          dailyData.set(date, { revenue, expenses: 0, commissions: commission })
        }
      })

      expenses?.forEach((expense) => {
        const date = new Date(expense.date).toLocaleDateString("es-AR")
        const amount = Number(expense.amount)

        if (dailyData.has(date)) {
          dailyData.get(date)!.expenses += amount
        } else {
          dailyData.set(date, { revenue: 0, expenses: amount, commissions: 0 })
        }
      })

      const chartDataArray = Array.from(dailyData.entries())
        .map(([date, data]) => ({
          date,
          profit: data.revenue - data.expenses - data.commissions,
        }))
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())

      setChartData(chartDataArray)
      setIsLoading(false)
    }

    loadStats()
  }, [timeRange])

  function exportToExcel() {
    if (!stats) return

    const rows = [
      ["Reporte de The Porfiao", "", "", ""],
      ["Período", timeRange === "today" ? "Hoy" : timeRange === "week" ? "Esta Semana" : "Este Mes", "", ""],
      ["", "", "", ""],
      ["Resumen General", "", "", ""],
      ["Ingresos Totales", `$${stats.totalRevenue.toFixed(2)}`, "", ""],
      ["Gastos Totales", `$${stats.totalExpenses.toFixed(2)}`, "", ""],
      ["Total Servicios", stats.totalServices.toString(), "", ""],
      ["Ganancia Neta", `$${stats.netProfit.toFixed(2)}`, "", ""],
      ["", "", "", ""],
      ["Estadísticas por Barbero", "", "", ""],
      ["Nombre", "Servicios", "Ingresos", "Comisión"],
      ...stats.barberStats.map((b) => [
        b.barber_name,
        b.services_count.toString(),
        `$${b.total_revenue.toFixed(2)}`,
        `$${b.commission.toFixed(2)}`,
      ]),
    ]

    const csvContent = rows.map((row) => row.join(",")).join("\n")
    const blob = new Blob(["\ufeff" + csvContent], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    const url = URL.createObjectURL(blob)
    link.setAttribute("href", url)
    link.setAttribute("download", `reporte_${new Date().toISOString().split("T")[0]}.csv`)
    link.click()
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-amber-700" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-amber-900">Dashboard</h1>
        <div className="flex gap-3">
          <Button onClick={exportToExcel} variant="outline" className="gap-2 bg-transparent">
            <Download className="h-4 w-4" />
            Exportar Excel
          </Button>
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="today">Hoy</SelectItem>
              <SelectItem value="week">Esta Semana</SelectItem>
              <SelectItem value="month">Este Mes</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-emerald-200 bg-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ingresos Totales</CardTitle>
            <DollarSign className="h-4 w-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-700">
              ${stats?.totalRevenue.toLocaleString("es-AR", { minimumFractionDigits: 2 })}
            </div>
          </CardContent>
        </Card>

        <Card className="border-orange-200 bg-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Gastos Totales</CardTitle>
            <TrendingDown className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-700">
              ${stats?.totalExpenses.toLocaleString("es-AR", { minimumFractionDigits: 2 })}
            </div>
          </CardContent>
        </Card>

        <Card className="border-amber-200 bg-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Servicios</CardTitle>
            <Scissors className="h-4 w-4 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-700">{stats?.totalServices}</div>
          </CardContent>
        </Card>

        <Card className="border-blue-200 bg-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ganancia Neta</CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-700">
              ${stats?.netProfit.toLocaleString("es-AR", { minimumFractionDigits: 2 })}
            </div>
          </CardContent>
        </Card>
      </div>

      {chartData.length > 0 && (
        <Card className="border-amber-200 bg-white">
          <CardHeader>
            <CardTitle className="text-amber-900">Tendencia de Ganancias</CardTitle>
            <CardDescription>Ganancia neta por día</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="date" fontSize={12} tickLine={false} axisLine={false} stroke="#6b7280" />
                  <YAxis
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(value) => `$${value}`}
                    stroke="#6b7280"
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "white",
                      border: "1px solid #e5e7eb",
                      borderRadius: "8px",
                      padding: "8px 12px",
                    }}
                    formatter={(value: number) => [
                      `$${value.toLocaleString("es-AR", { minimumFractionDigits: 2 })}`,
                      "Ganancia",
                    ]}
                    labelStyle={{ color: "#78350f", fontWeight: 600 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="profit"
                    stroke="#f59e0b"
                    strokeWidth={2}
                    dot={{ fill: "#f59e0b", r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="border-amber-200 bg-white">
        <CardHeader>
          <CardTitle className="text-amber-900">Estadísticas por Barbero</CardTitle>
          <CardDescription>Servicios realizados y comisiones</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {stats?.barberStats.map((barber, index) => (
              <div key={index} className="flex items-center justify-between border-b pb-3 last:border-0">
                <div>
                  <p className="font-medium text-amber-900">{barber.barber_name}</p>
                  <p className="text-sm text-muted-foreground">
                    {barber.services_count} servicio{barber.services_count !== 1 ? "s" : ""}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-medium text-emerald-700">
                    ${barber.total_revenue.toLocaleString("es-AR", { minimumFractionDigits: 2 })}
                  </p>
                  <p className="text-sm text-amber-600">
                    Comisión: ${barber.commission.toLocaleString("es-AR", { minimumFractionDigits: 2 })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
