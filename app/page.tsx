"use client"

import React from "react"

import type { ReactNode } from "react"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Badge } from "@/components/ui/badge"
import {
  Trash2,
  Plus,
  IndianRupee,
  CalendarIcon,
  TrendingDown,
  TrendingUp,
  Wallet,
  PieChart,
  BarChart3,
  Clock,
  Target,
  Filter,
  Eye,
  Crown,
} from "lucide-react"
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth } from "date-fns"

interface Expense {
  id: string
  description: string
  amount: number
  date: string
  timestamp: number
  createdAt: number // Added to track when expense was actually created
}

export default function ExpenseTracker() {
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [description, setDescription] = useState("")
  const [amount, setAmount] = useState("")
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())
  const [calendarOpen, setCalendarOpen] = useState(false)
  const [activeTab, setActiveTab] = useState("daily")
  const [currentTime, setCurrentTime] = useState<Date>(new Date())

  // Update current time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  // Load expenses from localStorage
  useEffect(() => {
    const savedExpenses = localStorage.getItem("expenses")
    if (savedExpenses) {
      setExpenses(JSON.parse(savedExpenses))
    }
  }, [])

  // Save expenses to localStorage
  useEffect(() => {
    localStorage.setItem("expenses", JSON.stringify(expenses))
  }, [expenses])

  const addExpense = () => {
    if (!description.trim() || !amount.trim()) return

    const now = new Date()
    const expense: Expense = {
      id: Date.now().toString(),
      description: description.trim(),
      amount: Number.parseFloat(amount),
      date: format(selectedDate, "yyyy-MM-dd"),
      timestamp: new Date(format(selectedDate, "yyyy-MM-dd")).getTime(),
      createdAt: now.getTime(), // Store the actual creation time
    }

    setExpenses((prev) => [expense, ...prev].sort((a, b) => b.createdAt - a.createdAt))
    setDescription("")
    setAmount("")
  }

  const deleteExpense = (id: string) => {
    setExpenses((prev) => prev.filter((expense) => expense.id !== id))
  }

  // Filter functions
  const getDailyExpenses = (date: Date) => {
    const dateStr = format(date, "yyyy-MM-dd")
    return expenses.filter((expense) => expense.date === dateStr)
  }

  const getWeeklyExpenses = (date: Date) => {
    const weekStart = startOfWeek(date, { weekStartsOn: 1 })
    const weekEnd = endOfWeek(date, { weekStartsOn: 1 })
    return expenses.filter((expense) => {
      if (!expense.timestamp || isNaN(expense.timestamp)) return false
      const expenseDate = new Date(expense.timestamp)
      if (isNaN(expenseDate.getTime())) return false
      return expenseDate >= weekStart && expenseDate <= weekEnd
    })
  }

  const getMonthlyExpenses = (date: Date) => {
    const monthStart = startOfMonth(date)
    const monthEnd = endOfMonth(date)
    return expenses.filter((expense) => {
      if (!expense.timestamp || isNaN(expense.timestamp)) return false
      const expenseDate = new Date(expense.timestamp)
      if (isNaN(expenseDate.getTime())) return false
      return expenseDate >= monthStart && expenseDate <= monthEnd
    })
  }

  const getCurrentExpenses = () => {
    switch (activeTab) {
      case "daily":
        return getDailyExpenses(selectedDate)
      case "weekly":
        return getWeeklyExpenses(selectedDate)
      case "monthly":
        return getMonthlyExpenses(selectedDate)
      default:
        return []
    }
  }

  const currentExpenses = getCurrentExpenses()
  const totalAmount = currentExpenses.reduce((sum, expense) => sum + expense.amount, 0)

  const getDateRangeText = () => {
    switch (activeTab) {
      case "daily":
        return format(selectedDate, "EEEE, MMMM d, yyyy")
      case "weekly":
        const weekStart = startOfWeek(selectedDate, { weekStartsOn: 1 })
        const weekEnd = endOfWeek(selectedDate, { weekStartsOn: 1 })
        return `${format(weekStart, "MMM d")} - ${format(weekEnd, "MMM d, yyyy")}`
      case "monthly":
        return format(selectedDate, "MMMM yyyy")
      default:
        return ""
    }
  }

  const getTabIcon = (tab: string) => {
    switch (tab) {
      case "daily":
        return <Clock className="w-4 h-4" />
      case "weekly":
        return <BarChart3 className="w-4 h-4" />
      case "monthly":
        return <PieChart className="w-4 h-4" />
      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black p-2 sm:p-4">
      <div className="max-w-6xl mx-auto space-y-4 sm:space-y-8">
        {/* Header with Current Time */}
        <div className="text-center space-y-2 sm:space-y-4 py-4 sm:py-8">
          <div className="flex items-center justify-center gap-2 sm:gap-3 mb-2 sm:mb-4">
            <div className="p-2 sm:p-3 rounded-full bg-gradient-to-r from-yellow-500 to-amber-500 shadow-2xl shadow-yellow-500/25">
              <Wallet className="w-6 h-6 sm:w-8 sm:h-8 text-black" />
            </div>
            <h1 className="text-3xl sm:text-5xl font-bold bg-gradient-to-r from-yellow-400 via-amber-400 to-yellow-400 bg-clip-text text-transparent">
              Expense Tracker
            </h1>
            <Crown className="w-6 h-6 sm:w-8 sm:h-8 text-yellow-400 animate-pulse" />
          </div>
          <p className="text-gray-300 text-base sm:text-lg px-4">Track your spending with luxury and precision</p>

          {/* Current Time Display */}
          <div className="flex items-center justify-center gap-2 mt-4">
            <Clock className="w-4 h-4 text-yellow-400" />
            <span className="text-yellow-400 font-medium text-sm sm:text-base">
              {format(currentTime, "EEEE, MMMM d, yyyy 'at' h:mm:ss a")}
            </span>
          </div>
        </div>

        {/* Add Expense Form */}
        <Card className="shadow-2xl border-0 bg-black/80 backdrop-blur-xl border border-yellow-500/20 shadow-yellow-500/10">
          <CardHeader className="pb-3 sm:pb-4">
            <CardTitle className="flex items-center gap-2 sm:gap-3 text-white text-lg sm:text-xl">
              <div className="p-1.5 sm:p-2 rounded-lg bg-gradient-to-r from-yellow-500 to-amber-500">
                <Plus className="w-4 h-4 sm:w-5 sm:h-5 text-black" />
              </div>
              Add New Expense
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 sm:space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              <div className="sm:col-span-2 lg:col-span-2 space-y-2 sm:space-y-3">
                <Label htmlFor="description" className="text-gray-300 font-medium text-sm sm:text-base">
                  Description
                </Label>
                <Textarea
                  id="description"
                  placeholder="What did you spend on?"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="resize-none bg-gray-900/50 border-gray-700 text-white placeholder:text-gray-400 focus:border-yellow-500 focus:ring-yellow-500/20 text-sm sm:text-base"
                  rows={2}
                />
              </div>

              <div className="space-y-2 sm:space-y-3">
                <Label htmlFor="amount" className="text-gray-300 font-medium text-sm sm:text-base">
                  Amount (₹)
                </Label>
                <div className="relative">
                  <IndianRupee className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-yellow-400" />
                  <Input
                    id="amount"
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="pl-10 bg-gray-900/50 border-gray-700 text-white placeholder:text-gray-400 focus:border-yellow-500 focus:ring-yellow-500/20 text-sm sm:text-base"
                  />
                </div>
              </div>

              <div className="space-y-2 sm:space-y-3">
                <Label className="text-gray-300 font-medium text-sm sm:text-base">Date</Label>
                <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="w-full justify-start text-left font-normal bg-gray-900/50 border-gray-700 text-white hover:bg-gray-800/50 hover:border-yellow-500/50 text-sm sm:text-base h-9 sm:h-10"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4 text-yellow-400" />
                      <span className="truncate">{format(selectedDate, "MMM d, yyyy")}</span>
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0 bg-black border-gray-700" align="start">
                    <Calendar
                      mode="single"
                      selected={selectedDate}
                      onSelect={(date) => {
                        if (date) {
                          setSelectedDate(date)
                          setCalendarOpen(false)
                        }
                      }}
                      initialFocus
                      className="text-white"
                    />
                  </PopoverContent>
                </Popover>

                <Button
                  onClick={addExpense}
                  className="w-full bg-gradient-to-r from-yellow-500 to-amber-500 hover:from-yellow-600 hover:to-amber-600 text-black font-semibold shadow-lg hover:shadow-xl hover:shadow-yellow-500/25 transition-all duration-200 text-sm sm:text-base h-9 sm:h-10"
                  disabled={!description.trim() || !amount.trim()}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Expense
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tabs for Different Views */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4 sm:space-y-8">
          <div className="flex flex-col gap-4 sm:gap-8">
            {/* Tab Navigation and Summary - Stack on mobile, side by side on larger screens */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-8">
              <Card className="shadow-2xl border-0 bg-black/80 backdrop-blur-xl border border-yellow-500/20 shadow-yellow-500/10">
                <CardHeader className="pb-3 sm:pb-4">
                  <CardTitle className="flex items-center gap-2 text-white text-lg sm:text-xl">
                    <Filter className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-400" />
                    View Options
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <TabsList className="grid w-full grid-cols-3 sm:grid-cols-1 gap-1 sm:gap-2 bg-gray-900/50 p-1">
                    <TabsTrigger
                      value="daily"
                      className="flex items-center gap-1 sm:gap-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-yellow-500 data-[state=active]:to-amber-500 data-[state=active]:text-black text-gray-300 font-medium text-xs sm:text-sm px-2 sm:px-3"
                    >
                      {getTabIcon("daily")}
                      <span className="hidden sm:inline">Daily View</span>
                      <span className="sm:hidden">Daily</span>
                    </TabsTrigger>
                    <TabsTrigger
                      value="weekly"
                      className="flex items-center gap-1 sm:gap-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-yellow-500 data-[state=active]:to-amber-500 data-[state=active]:text-black text-gray-300 font-medium text-xs sm:text-sm px-2 sm:px-3"
                    >
                      {getTabIcon("weekly")}
                      <span className="hidden sm:inline">Weekly View</span>
                      <span className="sm:hidden">Weekly</span>
                    </TabsTrigger>
                    <TabsTrigger
                      value="monthly"
                      className="flex items-center gap-1 sm:gap-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-yellow-500 data-[state=active]:to-amber-500 data-[state=active]:text-black text-gray-300 font-medium text-xs sm:text-sm px-2 sm:px-3"
                    >
                      {getTabIcon("monthly")}
                      <span className="hidden sm:inline">Monthly View</span>
                      <span className="sm:hidden">Monthly</span>
                    </TabsTrigger>
                  </TabsList>
                </CardContent>
              </Card>

              {/* Summary Card */}
              <Card className="shadow-2xl border-0 bg-black/80 backdrop-blur-xl border border-yellow-500/20 shadow-yellow-500/10">
                <CardHeader className="pb-3 sm:pb-4">
                  <CardTitle className="flex items-center gap-2 text-white text-lg sm:text-xl">
                    <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-400" />
                    Summary
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="p-3 sm:p-4 rounded-lg bg-gradient-to-r from-yellow-500/20 to-amber-500/20 border border-yellow-500/30">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-gray-300 text-xs sm:text-sm font-medium">Total Spent</span>
                      <TrendingUp className="w-3 h-3 sm:w-4 sm:h-4 text-yellow-400" />
                    </div>
                    <div className="flex items-center gap-1 sm:gap-2">
                      <IndianRupee className="w-5 h-5 sm:w-6 sm:h-6 text-yellow-400" />
                      <span className="text-xl sm:text-2xl font-bold text-white">
                        {totalAmount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400 mt-1">
                      {currentExpenses.length} {currentExpenses.length === 1 ? "transaction" : "transactions"}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Main Content */}
            <div className="w-full">
              <TabsContent value="daily" className="mt-0">
                <ExpenseView
                  title="Daily Expenses"
                  subtitle={getDateRangeText()}
                  expenses={currentExpenses}
                  onDelete={deleteExpense}
                  icon={<Clock className="w-5 h-5 sm:w-6 sm:h-6" />}
                  gradientFrom="from-blue-500"
                  gradientTo="to-cyan-500"
                />
              </TabsContent>

              <TabsContent value="weekly" className="mt-0">
                <ExpenseView
                  title="Weekly Expenses"
                  subtitle={getDateRangeText()}
                  expenses={currentExpenses}
                  onDelete={deleteExpense}
                  icon={<BarChart3 className="w-5 h-5 sm:w-6 sm:h-6" />}
                  gradientFrom="from-green-500"
                  gradientTo="to-emerald-500"
                />
              </TabsContent>

              <TabsContent value="monthly" className="mt-0">
                <ExpenseView
                  title="Monthly Expenses"
                  subtitle={getDateRangeText()}
                  expenses={currentExpenses}
                  onDelete={deleteExpense}
                  icon={<PieChart className="w-5 h-5 sm:w-6 sm:h-6" />}
                  gradientFrom="from-orange-500"
                  gradientTo="to-red-500"
                />
              </TabsContent>
            </div>
          </div>
        </Tabs>
      </div>
    </div>
  )
}

interface ExpenseViewProps {
  title: string
  subtitle: string
  expenses: any[]
  onDelete: (id: string) => void
  icon: ReactNode
  gradientFrom: string
  gradientTo: string
}

function ExpenseView({ title, subtitle, expenses, onDelete, icon, gradientFrom, gradientTo }: ExpenseViewProps) {
  return (
    <Card className="shadow-2xl border-0 bg-black/80 backdrop-blur-xl border border-yellow-500/20 shadow-yellow-500/10">
      <CardHeader className="pb-4 sm:pb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-0">
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="p-2 sm:p-3 rounded-lg bg-gradient-to-r from-yellow-500 to-amber-500 shadow-lg shadow-yellow-500/25">
              {React.cloneElement(icon as React.ReactElement, { className: "w-5 h-5 sm:w-6 sm:h-6 text-black" })}
            </div>
            <div>
              <CardTitle className="text-white text-lg sm:text-xl">{title}</CardTitle>
              <p className="text-gray-400 text-xs sm:text-sm mt-1 break-words">{subtitle}</p>
            </div>
          </div>
          <Badge
            variant="outline"
            className="border-yellow-500/50 text-yellow-400 bg-yellow-500/10 self-start sm:self-center"
          >
            <Eye className="w-3 h-3 mr-1" />
            {expenses.length} items
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        {expenses.length === 0 ? (
          <div className="text-center py-12 sm:py-20">
            <div className="w-16 h-16 sm:w-24 sm:h-24 mx-auto mb-4 sm:mb-6 rounded-full bg-gradient-to-r from-yellow-500/20 to-amber-500/20 flex items-center justify-center border border-yellow-500/30">
              <TrendingDown className="w-8 h-8 sm:w-12 sm:h-12 text-yellow-400/60" />
            </div>
            <h3 className="text-lg sm:text-xl font-semibold text-gray-300 mb-2">No expenses found</h3>
            <p className="text-gray-500 text-sm sm:text-base px-4">Add your first expense to get started tracking</p>
          </div>
        ) : (
          <div className="space-y-3 sm:space-y-4">
            {expenses.map((expense, index) => (
              <div
                key={expense.id}
                className="group flex flex-col sm:flex-row sm:items-center justify-between p-3 sm:p-5 rounded-xl bg-gray-900/40 border border-gray-700/50 hover:bg-gray-900/60 hover:border-yellow-500/30 transition-all duration-300 hover:shadow-lg hover:shadow-yellow-500/10 gap-3 sm:gap-0"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="flex items-center gap-3 sm:gap-4 flex-1">
                  <div className="p-1.5 sm:p-2 rounded-lg bg-gradient-to-r from-yellow-500/80 to-amber-500/80 flex-shrink-0">
                    <Target className="w-3 h-3 sm:w-4 sm:h-4 text-black" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-white group-hover:text-yellow-300 transition-colors text-base sm:text-lg break-words">
                      {expense.description}
                    </h4>
                    <div className="text-xs sm:text-sm text-gray-400 mt-1 space-y-1">
                      <p className="break-words">
                        <span className="text-yellow-400">Expense Date:</span>{" "}
                        {expense.timestamp && !isNaN(expense.timestamp)
                          ? format(new Date(expense.timestamp), "PPP")
                          : expense.date}
                      </p>
                      {expense.createdAt && (
                        <p className="break-words">
                          <span className="text-yellow-400">Added:</span>{" "}
                          {format(new Date(expense.createdAt), "PPP 'at' h:mm:ss a")}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 sm:gap-4">
                  <div className="text-left sm:text-right">
                    <div className="flex items-center gap-1 text-red-400 font-bold text-lg sm:text-xl">
                      <IndianRupee className="w-4 h-4 sm:w-5 sm:h-5" />
                      <span className="break-all">
                        {expense.amount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onDelete(expense.id)}
                    className="sm:opacity-0 sm:group-hover:opacity-100 text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-all duration-200 p-2 flex-shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
