import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";

export default function SettingsPage() {
  return (
    <Tabs defaultValue="machines">
      <TabsList className="grid w-full grid-cols-4">
        <TabsTrigger value="machines">Machines</TabsTrigger>
        <TabsTrigger value="nozzles">Nozzles</TabsTrigger>
        <TabsTrigger value="tanks">Fuel Tanks</TabsTrigger>
        <TabsTrigger value="staff">Staff</TabsTrigger>
      </TabsList>
      <TabsContent value="machines">
        <Card>
          <CardHeader>
            <CardTitle>Machines</CardTitle>
            <CardDescription>
              Manage the fuel dispensing machines at your station.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="machine-name">Machine Name</Label>
              <Input
                id="machine-name"
                placeholder="e.g., Machine 1 (Front)"
              />
            </div>
            <Button>Add Machine</Button>
          </CardContent>
        </Card>
      </TabsContent>
      <TabsContent value="nozzles">
        <Card>
          <CardHeader>
            <CardTitle>Nozzles</CardTitle>
            <CardDescription>
              Manage the individual nozzles on your machines.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
             <div className="space-y-2">
              <Label htmlFor="nozzle-id">Nozzle ID</Label>
              <Input
                id="nozzle-id"
                placeholder="e.g., N1"
              />
            </div>
            <Button>Add Nozzle</Button>
          </CardContent>
        </Card>
      </TabsContent>
      <TabsContent value="tanks">
        <Card>
          <CardHeader>
            <CardTitle>Fuel Tanks</CardTitle>
            <CardDescription>
              Manage your underground fuel storage tanks.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
             <div className="space-y-2">
              <Label htmlFor="tank-name">Tank Name / ID</Label>
              <Input
                id="tank-name"
                placeholder="e.g., Petrol Tank 1"
              />
            </div>
             <div className="space-y-2">
              <Label htmlFor="tank-capacity">Capacity (Litres)</Label>
              <Input
                id="tank-capacity"
                type="number"
                placeholder="e.g., 20000"
              />
            </div>
            <Button>Add Tank</Button>
          </CardContent>
        </Card>
      </TabsContent>
      <TabsContent value="staff">
        <Card>
          <CardHeader>
            <CardTitle>Staff</CardTitle>
            <CardDescription>
              Manage your staff members and their details.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="staff-name">Staff Name</Label>
              <Input
                id="staff-name"
                placeholder="e.g., John Doe"
              />
            </div>
             <div className="space-y-2">
              <Label htmlFor="staff-role">Role</Label>
              <Input
                id="staff-role"
                placeholder="e.g., Pump Attendant"
              />
            </div>
            <Button>Add Staff Member</Button>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
