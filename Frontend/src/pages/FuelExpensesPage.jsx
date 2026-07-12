import { useEffect, useState } from "react";
import { Plus, Fuel as FuelIcon, Receipt, AlertCircle } from "lucide-react";
import { getFuelLogs, addFuelLog, getExpenses, addExpense, getVehicles, getFuelPrices, updateFuelPrices } from "@/services/api";
import { useSortableData } from "@/hooks/useSortableData";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useAuth } from "@/context/AuthContext";

export default function FuelExpensesPage() {
  const { user } = useAuth();
  const [fuelLogs, setFuelLogs] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [fuelPrices, setFuelPrices] = useState({ petrol: 105, diesel: 95 });
  const [fuelOpen, setFuelOpen] = useState(false);
  const [expenseOpen, setExpenseOpen] = useState(false);
  const [editingPrices, setEditingPrices] = useState(false);
  const [tempPetrol, setTempPetrol] = useState("");
  const [tempDiesel, setTempDiesel] = useState("");
  const [fuelError, setFuelError] = useState(null);
  const [expenseError, setExpenseError] = useState(null);

  const [fuelForm, setFuelForm] = useState({ vehicleId: "", liters: "", cost: "", date: new Date().toISOString().slice(0, 10) });
  const [expenseForm, setExpenseForm] = useState({ vehicleId: "", type: "Toll", amount: "", date: new Date().toISOString().slice(0, 10) });

  function load() {
    getFuelLogs().then(setFuelLogs);
    getExpenses().then(setExpenses);
    getVehicles().then(setVehicles);
    getFuelPrices().then(setFuelPrices);
  }
  useEffect(() => {
    if (user) load();
  }, [user]);

  const { items: sortedFuelLogs, requestSort: requestFuelSort, sortConfig: fuelSortConfig } = useSortableData(fuelLogs);
  const { items: sortedExpenses, requestSort: requestExpenseSort, sortConfig: expenseSortConfig } = useSortableData(expenses);

  function vehicleLabel(id) {
    const v = vehicles.find((v) => v.id === id);
    return v ? `${v.name} (${v.regNo})` : id;
  }

  async function handleAddFuel(e) {
    e.preventDefault();
    setFuelError(null);
    try {
      await addFuelLog({ ...fuelForm, liters: Number(fuelForm.liters), cost: Number(fuelForm.cost) });
      setFuelOpen(false);
      setFuelForm({ vehicleId: "", liters: "", cost: "", date: new Date().toISOString().slice(0, 10) });
      load();
    } catch (err) {
      setFuelError(err.message);
    }
  }

  async function handleAddExpense(e) {
    e.preventDefault();
    setExpenseError(null);
    try {
      await addExpense({ ...expenseForm, amount: Number(expenseForm.amount) });
      setExpenseOpen(false);
      setExpenseForm({ vehicleId: "", type: "Toll", amount: "", date: new Date().toISOString().slice(0, 10) });
      load();
    } catch (err) {
      setExpenseError(err.message);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-text">Fuel & Expenses</h1>
          <p className="text-sm text-text-muted">Fuel logs and other operational expenses like tolls.</p>
        </div>

        {/* Fuel Prices Configuration Card */}
        <Card className="p-4 flex items-center gap-4 bg-surface border border-hairline">
          <div>
            <p className="text-xs text-text-muted font-medium uppercase tracking-wide">Active Fuel Rates</p>
            <div className="flex items-center gap-3 mt-1.5 text-sm">
              <span className="font-mono text-text"><strong className="text-teal">Petrol:</strong> ₹{fuelPrices.petrol}/L</span>
              <span className="h-3 w-px bg-hairline" />
              <span className="font-mono text-text"><strong className="text-amber">Diesel:</strong> ₹{fuelPrices.diesel}/L</span>
            </div>
          </div>
          {(user?.role === "Financial Analyst" || user?.role === "Fleet Manager") && (
            <Dialog open={editingPrices} onOpenChange={(o) => {
              if (o) {
                setTempPetrol(fuelPrices.petrol.toString());
                setTempDiesel(fuelPrices.diesel.toString());
              }
              setEditingPrices(o);
            }}>
              <DialogTrigger asChild>
                <Button size="xs" variant="secondary">Configure</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>Configure Fuel Prices</DialogTitle></DialogHeader>
                <form onSubmit={async (e) => {
                  e.preventDefault();
                  try {
                    const updated = await updateFuelPrices({ petrol: Number(tempPetrol), diesel: Number(tempDiesel) });
                    setFuelPrices(updated);
                    setEditingPrices(false);
                  } catch (err) {
                    alert(err.message);
                  }
                }} className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label>Petrol Price (₹/L)</Label>
                      <Input required type="number" step="0.01" value={tempPetrol} onChange={(e) => setTempPetrol(e.target.value)} />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Diesel Price (₹/L)</Label>
                      <Input required type="number" step="0.01" value={tempDiesel} onChange={(e) => setTempDiesel(e.target.value)} />
                    </div>
                  </div>
                  <DialogFooter><Button type="submit">Save Rates</Button></DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          )}
        </Card>
      </div>

      <Tabs defaultValue="fuel">
        <TabsList>
          <TabsTrigger value="fuel"><FuelIcon className="mr-1.5 h-3.5 w-3.5 inline" /> Fuel Logs</TabsTrigger>
          <TabsTrigger value="expenses"><Receipt className="mr-1.5 h-3.5 w-3.5 inline" /> Expenses</TabsTrigger>
        </TabsList>

        <TabsContent value="fuel">
          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle>Fuel Logs</CardTitle>
              <Dialog open={fuelOpen} onOpenChange={(val) => { setFuelOpen(val); if (!val) setFuelError(null); }}>
                <DialogTrigger asChild><Button size="sm"><Plus className="h-3.5 w-3.5" /> Add fuel log</Button></DialogTrigger>
                <DialogContent>
                  <DialogHeader><DialogTitle>Add fuel log</DialogTitle></DialogHeader>
                  <form onSubmit={handleAddFuel} className="space-y-4">
                    <div className="space-y-1.5">
                      <Label>Vehicle</Label>
                      <select required className="h-10 w-full rounded-lg border border-hairline bg-surface-raised px-3 text-sm text-text"
                        value={fuelForm.vehicleId} onChange={(e) => {
                          const vId = e.target.value;
                          const vehicle = vehicles.find(v => v.id === vId);
                          const fType = (vehicle?.fuelType || "Diesel").toLowerCase();
                          const price = fuelPrices[fType] || 95;
                          const calculatedCost = fuelForm.liters ? Math.round(Number(fuelForm.liters) * price) : "";
                          setFuelForm({ ...fuelForm, vehicleId: vId, cost: calculatedCost });
                        }}>
                        <option value="">Select vehicle</option>
                        {vehicles.map((v) => <option key={v.id} value={v.id}>{v.name} ({v.regNo}) — {v.fuelType || "Diesel"}</option>)}
                      </select>
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      <div className="space-y-1.5">
                        <Label>Liters</Label>
                        <Input required type="number" value={fuelForm.liters} onChange={(e) => {
                          const lts = e.target.value;
                          const vehicle = vehicles.find(v => v.id === fuelForm.vehicleId);
                          const fType = (vehicle?.fuelType || "Diesel").toLowerCase();
                          const price = fuelPrices[fType] || 95;
                          const calculatedCost = lts ? Math.round(Number(lts) * price) : "";
                          setFuelForm({ ...fuelForm, liters: lts, cost: calculatedCost });
                        }} />
                      </div>
                      <div className="space-y-1.5"><Label>Cost (₹)</Label><Input required type="number" value={fuelForm.cost} onChange={(e) => setFuelForm({ ...fuelForm, cost: e.target.value })} /></div>
                      <div className="space-y-1.5"><Label>Date</Label><Input required type="date" value={fuelForm.date} onChange={(e) => setFuelForm({ ...fuelForm, date: e.target.value })} /></div>
                    </div>
                    {fuelError && (
                      <div className="flex items-start gap-2 rounded-lg border border-danger/30 bg-danger-dim px-3 py-2 text-sm text-danger">
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        {fuelError}
                      </div>
                    )}
                    <DialogFooter><Button type="submit">Save log</Button></DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="cursor-pointer select-none hover:text-text transition-colors" onClick={() => requestFuelSort("vehicleId")}>
                      Vehicle {fuelSortConfig?.key === "vehicleId" ? (fuelSortConfig.direction === "ascending" ? "▲" : "▼") : ""}
                    </TableHead>
                    <TableHead className="cursor-pointer select-none hover:text-text transition-colors" onClick={() => requestFuelSort("liters")}>
                      Liters {fuelSortConfig?.key === "liters" ? (fuelSortConfig.direction === "ascending" ? "▲" : "▼") : ""}
                    </TableHead>
                    <TableHead className="cursor-pointer select-none hover:text-text transition-colors" onClick={() => requestFuelSort("cost")}>
                      Cost {fuelSortConfig?.key === "cost" ? (fuelSortConfig.direction === "ascending" ? "▲" : "▼") : ""}
                    </TableHead>
                    <TableHead className="cursor-pointer select-none hover:text-text transition-colors" onClick={() => requestFuelSort("date")}>
                      Date {fuelSortConfig?.key === "date" ? (fuelSortConfig.direction === "ascending" ? "▲" : "▼") : ""}
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedFuelLogs.map((f) => (
                    <TableRow key={f.id}>
                      <TableCell>{vehicleLabel(f.vehicleId)}</TableCell>
                      <TableCell className="font-mono">{f.liters} L</TableCell>
                      <TableCell className="font-mono">₹{f.cost.toLocaleString()}</TableCell>
                      <TableCell>{new Date(f.date).toLocaleDateString()}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="expenses">
          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle>Other Expenses</CardTitle>
              <Dialog open={expenseOpen} onOpenChange={(val) => { setExpenseOpen(val); if (!val) setExpenseError(null); }}>
                <DialogTrigger asChild><Button size="sm"><Plus className="h-3.5 w-3.5" /> Add expense</Button></DialogTrigger>
                <DialogContent>
                  <DialogHeader><DialogTitle>Add expense</DialogTitle></DialogHeader>
                  <form onSubmit={handleAddExpense} className="space-y-4">
                    <div className="space-y-1.5">
                      <Label>Vehicle</Label>
                      <select required className="h-10 w-full rounded-lg border border-hairline bg-surface-raised px-3 text-sm text-text"
                        value={expenseForm.vehicleId} onChange={(e) => setExpenseForm({ ...expenseForm, vehicleId: e.target.value })}>
                        <option value="">Select vehicle</option>
                        {vehicles.map((v) => <option key={v.id} value={v.id}>{v.name} ({v.regNo})</option>)}
                      </select>
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      <div className="space-y-1.5">
                        <Label>Type</Label>
                        <select className="h-10 w-full rounded-lg border border-hairline bg-surface-raised px-3 text-sm text-text"
                          value={expenseForm.type} onChange={(e) => setExpenseForm({ ...expenseForm, type: e.target.value })}>
                          {["Toll", "Parking", "Permit", "Other"].map((t) => <option key={t}>{t}</option>)}
                        </select>
                      </div>
                      <div className="space-y-1.5"><Label>Amount (₹)</Label><Input required type="number" value={expenseForm.amount} onChange={(e) => setExpenseForm({ ...expenseForm, amount: e.target.value })} /></div>
                      <div className="space-y-1.5"><Label>Date</Label><Input required type="date" value={expenseForm.date} onChange={(e) => setExpenseForm({ ...expenseForm, date: e.target.value })} /></div>
                    </div>
                    {expenseError && (
                      <div className="flex items-start gap-2 rounded-lg border border-danger/30 bg-danger-dim px-3 py-2 text-sm text-danger">
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        {expenseError}
                      </div>
                    )}
                    <DialogFooter><Button type="submit">Save expense</Button></DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="cursor-pointer select-none hover:text-text transition-colors" onClick={() => requestExpenseSort("vehicleId")}>
                      Vehicle {expenseSortConfig?.key === "vehicleId" ? (expenseSortConfig.direction === "ascending" ? "▲" : "▼") : ""}
                    </TableHead>
                    <TableHead className="cursor-pointer select-none hover:text-text transition-colors" onClick={() => requestExpenseSort("type")}>
                      Type {expenseSortConfig?.key === "type" ? (expenseSortConfig.direction === "ascending" ? "▲" : "▼") : ""}
                    </TableHead>
                    <TableHead className="cursor-pointer select-none hover:text-text transition-colors" onClick={() => requestExpenseSort("amount")}>
                      Amount {expenseSortConfig?.key === "amount" ? (expenseSortConfig.direction === "ascending" ? "▲" : "▼") : ""}
                    </TableHead>
                    <TableHead className="cursor-pointer select-none hover:text-text transition-colors" onClick={() => requestExpenseSort("date")}>
                      Date {expenseSortConfig?.key === "date" ? (expenseSortConfig.direction === "ascending" ? "▲" : "▼") : ""}
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedExpenses.map((ex) => (
                    <TableRow key={ex.id}>
                      <TableCell>{vehicleLabel(ex.vehicleId)}</TableCell>
                      <TableCell>{ex.type}</TableCell>
                      <TableCell className="font-mono">₹{ex.amount.toLocaleString()}</TableCell>
                      <TableCell>{new Date(ex.date).toLocaleDateString()}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
