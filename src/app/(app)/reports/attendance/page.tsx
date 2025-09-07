

"use client";

import React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AttendanceRecord, loadAttendance, staffData } from "@/lib/data";
import { format, differenceInHours, differenceInMinutes, differenceInMilliseconds } from "date-fns";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useSettings } from "@/context/settings-context";
import { AttendanceReportData, generateAttendanceReportPdf } from "@/lib/pdf-service";

export default function AttendanceReportPage() {
  const [attendance, setAttendance] = React.useState<AttendanceRecord[]>([]);
  const [selectedStaffId, setSelectedStaffId] = React.useState<string | null>(null);
  const { settings } = useSettings();

  React.useEffect(() => {
    setAttendance(loadAttendance());
  }, []);
  
  const staffMap = React.useMemo(() => new Map(staffData.map(s => [s.id, s.name])), []);

  const calculateHours = (clockIn: Date, clockOut: Date | null): string => {
    if (!clockOut) return "N/A";
    const hours = differenceInHours(clockOut, clockIn);
    const minutes = differenceInMinutes(clockOut, clockIn) % 60;
    return `${hours}h ${minutes}m`;
  };
  
  const filteredAttendance = React.useMemo(() => {
    return (selectedStaffId ? attendance.filter(a => a.staffId === selectedStaffId) : attendance)
      .sort((a,b) => b.date.localeCompare(a.date) || b.clockIn.getTime() - a.clockIn.getTime());
  }, [attendance, selectedStaffId]);
  
  const totalHours = React.useMemo(() => {
    const totalMilliseconds = filteredAttendance.reduce((acc, a) => {
        if (a.clockOut) {
            return acc + differenceInMilliseconds(a.clockOut, a.clockIn);
        }
        return acc;
    }, 0);
    const hours = Math.floor(totalMilliseconds / (1000 * 60 * 60));
    const minutes = Math.floor((totalMilliseconds % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours} hours, ${minutes} minutes`;
  }, [filteredAttendance]);

  React.useEffect(() => {
    const handleGeneratePdf = () => {
        const reportData: AttendanceReportData = {
            pumpName: settings.pumpName,
            reportDate: new Date(),
            records: filteredAttendance,
            totalHours: totalHours,
            staffMap: staffMap,
        };
        generateAttendanceReportPdf(reportData);
    };

    window.addEventListener('generate-attendance-pdf', handleGeneratePdf);
    return () => {
        window.removeEventListener('generate-attendance-pdf', handleGeneratePdf);
    };
}, [filteredAttendance, totalHours, staffMap, settings]);

  return (
    <Card id="report-content">
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div>
                <CardTitle>Attendance Report</CardTitle>
                <CardDescription>
                A detailed log of all staff attendance records.
                </CardDescription>
            </div>
            <div className="mt-4 sm:mt-0 flex items-center gap-4">
                <Label htmlFor="staffFilter" className="shrink-0">Filter by Staff</Label>
                    <Select value={selectedStaffId || 'all'} onValueChange={(val) => setSelectedStaffId(val === 'all' ? null : val)}>
                    <SelectTrigger id="staffFilter" className="w-[200px]"><SelectValue placeholder="All Staff" /></SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Staff</SelectItem>
                        {staffData.map(staff => (
                            <SelectItem key={staff.id} value={staff.id}>{staff.name}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
        </div>
        <div className="pt-4">
            <p className="text-sm text-muted-foreground">Total Hours Worked</p>
            <p className="text-2xl font-bold">{totalHours}</p>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Staff Name</TableHead>
              <TableHead>Clock In</TableHead>
              <TableHead>Clock Out</TableHead>
              <TableHead className="text-right">Total Hours</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredAttendance.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center">
                  No attendance records found.
                </TableCell>
              </TableRow>
            )}
            {filteredAttendance.map((record) => (
              <TableRow key={record.id}>
                <TableCell>{format(new Date(record.date), "PPP")}</TableCell>
                <TableCell className="font-medium">
                  {staffMap.get(record.staffId) || "Unknown Staff"}
                </TableCell>
                <TableCell>{format(record.clockIn, "p")}</TableCell>
                <TableCell>
                  {record.clockOut ? format(record.clockOut, "p") : "-"}
                </TableCell>
                <TableCell className="text-right font-medium">
                  {calculateHours(record.clockIn, record.clockOut)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
