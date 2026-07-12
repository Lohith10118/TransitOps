import { useEffect, useState } from "react";
import { Plus, Fuel as FuelIcon, Receipt } from "lucide-react";
import { getFuelLogs, addFuelLog, getExpenses, addExpense, getVehicles } from "@/services/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";

export default function FuelExpensesPage() {
  const [fuelLogs, setFuelLogs] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [fuelOpen, setFuelOpen] = useState(false);
  const [expenseOpen, setExpenseOpen] = useState(false);
  const [fuelForm, setFuelForm] = useState({ vehicleId: "", liters: "", cost: "", date: new Date().toISOString().slice(0, 10) });
  const [expenseForm, setExpenseForm] = useState({ vehicleId: "", type: "Toll", amount: "", date: new Date().toISOString().slice(0, 10) });

  function load() {
    getFuelLogs().then(setFuelLogs);
    getExpenses().then(setExpenses);
    getVehicles().then(setVehicles);
  }
  useEffect(load, []);

  function vehicleLabel(id) {
    const v = vehicles.find((v) => v.id === id);
    return v ? `${v.name} (${v.regNo})` : id;
  }

  async function handleAddFuel(e) {
    e.preventDefault();
    await addFuelLog({ ...fuelForm, liters: Number(fuelForm.liters), cost: Number(fuelForm.cost) });
    setFuelOpen(false);
    load();
  }

  async function handleAddExpense(e) {
    e.preventDefault();
    await addExpense({ ...expenseForm, amount: Number(expenseForm.amount) });
    setExpenseOpen(false);
    load();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-text">Fuel & Expenses</h1>
        <p className="text-sm text-text-muted">Fuel logs and other operational expenses like tolls.</p>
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
              <Dialog open={fuelOpen} onOpenChange={setFuelOpen}>
                <DialogTrigger asChild><Button size="sm"><Plus className="h-3.5 w-3.5" /> Add fuel log</Button></DialogTrigger>
                <DialogContent>
                  <DialogHeader><DialogTitle>Add fuel log</DialogTitle></DialogHeader>
                  <form onSubmit={handleAddFuel} className="space-y-4">
                    <div className="space-y-1.5">
                      <Label>Vehicle</Label>
                      <select required className="h-10 w-full rounded-lg border border-hairline bg-surface-raised px-3 text-sm text-text"
                        value={fuelForm.vehicleId} onChange={(e) => setFuelForm({ ...fuelForm, vehicleId: e.target.value })}>
                        <option value="">Select vehicle</option>
                        {vehicles.map((v) => <option key={v.id} value={v.id}>{v.name} ({v.regNo})</option>)}
                      </select>
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      <div className="space-y-1.5"><Label>Liters</Label><Input required type="number" value={fuelForm.liters} onChange={(e) => setFuelForm({ ...fuelForm, liters: e.target.value })} /></div>
                      <div className="space-y-1.5"><Label>Cost (₹)</Label><Input required type="number" value={fuelForm.cost} onChange={(e) => setFuelForm({ ...fuelForm, cost: e.target.value })} /></div>
                      <div className="space-y-1.5"><Label>Date</Label><Input required type="date" value={fuelForm.date} onChange={(e) => setFuelForm({ ...fuelForm, date: e.target.value })} /></div>
                    </div>
                    <DialogFooter><Button type="submit">Save log</Button></DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader><TableRow><TableHead>Vehicle</TableHead><TableHead>Liters</TableHead><TableHead>Cost</TableHead><TableHead>Date</TableHead></TableRow></TableHeader>
                <TableBody>
                  {fuelLogs.map((f) => (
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
              <Dialog open={expenseOpen} onOpenChange={setExpenseOpen}>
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
                    <DialogFooter><Button type="submit">Save expense</Button></DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader><TableRow><TableHead>Vehicle</TableHead><TableHead>Type</TableHead><TableHead>Amount</TableHead><TableHead>Date</TableHead></TableRow></TableHeader>
                <TableBody>
                  {expenses.map((ex) => (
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
