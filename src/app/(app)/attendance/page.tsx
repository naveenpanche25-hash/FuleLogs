
"use client";

import React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/context/auth-context";
import { useToast } from "@/hooks/use-toast";
import { AttendanceRecord, loadAttendance, saveAttendance, staffData } from "@/lib/data";
import { format } from "date-fns";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { differenceInHours, differenceInMinutes } from "date-fns/esm";
import { Badge } from "@/components/ui/badge";

export default function AttendancePage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [attendance, setAttendance] = React.useState<AttendanceRecord[]>([]);
  const [hasClockedIn, setHasClockedIn] = React.useState(false);

  const staffId = React.useMemo(() => {
    return staffData.find(s => s.email === user?.email)?.id;
  }, [user]);

  React.useEffect(() => {
    const allRecords = loadAttendance();
    setAttendance(allRecords);

    if (staffId) {
      const today = format(new Date(), "yyyy-MM-dd");
      const todaysRecord = allRecords.find(r => r.staffId === staffId && r.date === today);
      if (todaysRecord && !todaysRecord.clockOut) {
        setHasClockedIn(true);
      }
    }
  }, [staffId]);

  const handleClockIn = () => {
    if (!staffId) {
        toast({ title: "Error", description: "Could not identify staff member.", variant: "destructive"});
        return;
    }

    const now = new Date();
    const today = format(now, "yyyy-MM-dd");

    const newRecord: AttendanceRecord = {
      id: `att-${staffId}-${Date.now()}`,
      staffId: staffId,
      date: today,
      clockIn: now,
      clockOut: null,
    };
    
    const updatedAttendance = [...attendance, newRecord];
    setAttendance(updatedAttendance);
    saveAttendance(updatedAttendance);
    setHasClockedIn(true);
    toast({ title: "Clocked In", description: `Your shift has started at ${format(now, "p")}.` });
  };

  const handleClockOut = () => {
    if (!staffId) {
        toast({ title: "Error", description: "Could not identify staff member.", variant: "destructive"});
        return;
    }
    const now = new Date();
    const today = format(new Date(), "yyyy-MM-dd");
    const recordIndex = attendance.findIndex(r => r.staffId === staffId && r.date === today && !r.clockOut);

    if (recordIndex === -1) {
        toast({ title: "Error", description: "No active clock-in found to clock out.", variant: "destructive"});
        return;
    }

    const updatedAttendance = [...attendance];
    updatedAttendance[recordIndex].clockOut = now;
    
    setAttendance(updatedAttendance);
    saveAttendance(updatedAttendance);
    setHasClockedIn(false);
    toast({ title: "Clocked Out", description: `Your shift has ended at ${format(now, "p")}.` });
  }

  const userAttendance = React.useMemo(() => {
    if (!staffId) return [];
    return attendance
      .filter(a => a.staffId === staffId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [attendance, staffId]);

  const calculateHours = (clockIn: Date, clockOut: Date | null): string => {
    if (!clockOut) return "Ongoing";
    const hours = differenceInHours(clockOut, clockIn);
    const minutes = differenceInMinutes(clockOut, clockIn) % 60;
    return `${hours}h ${minutes}m`;
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Staff Attendance</CardTitle>
          <CardDescription>
            Clock in when you start your shift and clock out when you end it.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-center space-x-4">
          <Button 
            size="lg" 
            onClick={handleClockIn} 
            disabled={hasClockedIn}
            className="bg-green-600 hover:bg-green-700"
          >
            Clock In
          </Button>
          <Button 
            size="lg" 
            onClick={handleClockOut} 
            disabled={!hasClockedIn}
            variant="destructive"
          >
            Clock Out
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>My Attendance Log</CardTitle>
          <CardDescription>A history of your recent shifts.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Clock In</TableHead>
                <TableHead>Clock Out</TableHead>
                <TableHead>Total Hours</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {userAttendance.map(record => (
                <TableRow key={record.id}>
                  <TableCell>{format(new Date(record.date), "PPP")}</TableCell>
                  <TableCell>{format(record.clockIn, "p")}</TableCell>
                  <TableCell>{record.clockOut ? format(record.clockOut, "p") : '-'}</TableCell>
                  <TableCell>{calculateHours(record.clockIn, record.clockOut)}</TableCell>
                  <TableCell>
                      <Badge variant={record.clockOut ? "secondary" : "default"}>
                          {record.clockOut ? 'Completed' : 'In Progress'}
                      </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

