import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { staffData } from "@/lib/data"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function StaffPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Staff Weekly Shifts</CardTitle>
        <CardDescription>
          An overview of the staff schedule for the current week.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
            <Table>
            <TableHeader>
                <TableRow>
                <TableHead className="w-[200px]">Staff Member</TableHead>
                {weekDays.map(day => (
                    <TableHead key={day} className="text-center">{day}</TableHead>
                ))}
                </TableRow>
            </TableHeader>
            <TableBody>
                {staffData.map((staff) => (
                <TableRow key={staff.id}>
                    <TableCell className="font-medium">
                        <div className="flex items-center gap-3">
                            <Avatar className="h-8 w-8">
                                <AvatarImage src={`https://picsum.photos/seed/${staff.id}/40`} data-ai-hint="person avatar" />
                                <AvatarFallback>{staff.name.substring(0,2)}</AvatarFallback>
                            </Avatar>
                            {staff.name}
                        </div>
                    </TableCell>
                    {weekDays.map(day => (
                    <TableCell key={day} className="text-center">
                        <Badge variant={
                            staff.shifts[day] === 'Morning' ? 'default'
                            : staff.shifts[day] === 'Evening' ? 'secondary'
                            : staff.shifts[day] === 'Night' ? 'outline'
                            : 'destructive'
                        } className="w-[70px] justify-center capitalize">{staff.shifts[day]}</Badge>
                    </TableCell>
                    ))}
                </TableRow>
                ))}
            </TableBody>
            </Table>
        </div>
      </CardContent>
    </Card>
  )
}
