import { useState } from "react";
import { Settings, Shield, Users, Save, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const MOCK_USERS = [
  { id: "u1", name: "Alice Johnson", email: "fleet@transitops.io", role: "Fleet Manager", status: "Active" },
  { id: "u2", name: "Bob Smith", email: "driver@transitops.io", role: "Driver", status: "Active" },
  { id: "u3", name: "Carol Davis", email: "safety@transitops.io", role: "Safety Officer", status: "Active" },
  { id: "u4", name: "David Wilson", email: "finance@transitops.io", role: "Financial Analyst", status: "Active" },
];

const ROLES = ["Fleet Manager", "Driver", "Safety Officer", "Financial Analyst"];

export default function SettingsPage() {
  const [users, setUsers] = useState(MOCK_USERS);
  const [isSaved, setIsSaved] = useState(false);

  const handleRoleChange = (userId, newRole) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u))
    );
  };

  const handleSave = () => {
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-semibold tracking-tight text-text">Settings & RBAC</h1>
          <p className="text-text-muted mt-1">Manage system settings and role-based access control.</p>
        </div>
        <Button onClick={handleSave} className="gap-2">
          {isSaved ? <CheckCircle2 className="h-4 w-4" /> : <Save className="h-4 w-4" />}
          {isSaved ? "Saved" : "Save Changes"}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column - General Settings */}
        <div className="lg:col-span-1 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5 text-teal" />
                General Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="companyName">Company Name</Label>
                <Input id="companyName" defaultValue="TransitOps Global" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="timezone">Default Timezone</Label>
                <Select
                  options={[
                    { value: "utc", label: "UTC" },
                    { value: "est", label: "EST" },
                    { value: "pst", label: "PST" },
                  ]}
                  value="utc"
                  onChange={() => {}}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="currency">Currency</Label>
                <Select
                  options={[
                    { value: "usd", label: "USD ($)" },
                    { value: "eur", label: "EUR (€)" },
                    { value: "gbp", label: "GBP (£)" },
                  ]}
                  value="usd"
                  onChange={() => {}}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - RBAC */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-amber" />
                Role-Based Access Control (RBAC)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="rounded-xl border border-hairline overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell className="font-medium text-text">
                          <div className="flex items-center gap-3">
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-surface-raised font-mono text-xs text-teal">
                              {user.name[0]}
                            </div>
                            {user.name}
                          </div>
                        </TableCell>
                        <TableCell className="text-text-muted">{user.email}</TableCell>
                        <TableCell>
                          <Select
                            options={ROLES.map((r) => ({ value: r, label: r }))}
                            value={user.role}
                            onChange={(val) => handleRoleChange(user.id, val)}
                          />
                        </TableCell>
                        <TableCell>
                          <Badge variant="success">Active</Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
}
