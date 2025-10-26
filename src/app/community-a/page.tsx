
'use client';

import { useMemo } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CommunityConsumptionGenerationChart } from '@/components/dashboard/community-consumption-generation-chart';
import { Users, Zap, User, AlertTriangle, ArrowRight, Sun, Droplets } from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { useUser, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';

const communityAlerts = [
    { id: 'alert-c1', title: 'High Load on NODE-A04', timestamp: '2:15 PM', level: 'warning' },
    { id: 'alert-c2', title: 'NODE-A03 Offline', timestamp: '1:30 PM', level: 'destructive' },
];

export default function CommunityAPage() {
  const { user, firestore } = useUser();

  const espDataQuery = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return query(
      collection(firestore, 'users', user.uid, 'esp32_data'),
      orderBy('timestamp', 'desc')
    );
  }, [user, firestore]);

  const { data: espData, isLoading } = useCollection(espDataQuery);

  const latestData = espData?.[0];

  const communityNodes = useMemo(() => {
    if (!latestData) {
      return [
        { id: 'NODE-A01', status: 'offline', load: 0.0, household: 'Smith' },
        { id: 'NODE-A02', status: 'offline', load: 0.0, household: 'Johnson' },
        { id: 'NODE-A03', status: 'offline', load: 0.0, household: 'Williams' },
        { id: 'NODE-A04', status: 'offline', load: 0.0, household: 'Brown' },
        { id: 'NODE-A05', status: 'offline', load: 0.0, household: 'Jones' },
      ];
    }
    // For now, let's simulate the load distribution based on the latest total current
    const totalLoad = latestData.current * latestData.voltage / 1000; // in kW
    return [
      { id: 'NODE-A01', status: 'online', load: totalLoad * 0.25, household: 'Smith' },
      { id: 'NODE-A02', status: 'online', load: totalLoad * 0.20, household: 'Johnson' },
      { id: 'NODE-A03', status: 'offline', load: 0.0, household: 'Williams' },
      { id: 'NODE-A04', status: 'online', load: totalLoad * 0.35, household: 'Brown' },
      { id: 'NODE-A05', status: 'online', load: totalLoad * 0.20, household: 'Jones' },
    ];
  }, [latestData]);

  const chartData = useMemo(() => {
    if (!espData) return [];
    // Aggregate data by day for the chart
    const dailyData = espData.reduce((acc, doc) => {
        if (!doc.timestamp) return acc;
        const date = new Date(doc.timestamp.seconds * 1000).toLocaleDateString();
        const power = (doc.voltage * doc.current) / 1000; // kW
        
        if (!acc[date]) {
            acc[date] = { consumption: 0, generation: 0, count: 0 };
        }
        acc[date].consumption += power; // Assuming all current is consumption for now
        acc[date].generation += (doc.ldr / 1023) * 5; // Simulating generation based on LDR
        acc[date].count++;
        
        return acc;
    }, {} as Record<string, { consumption: number; generation: number; count: number }>);

    return Object.entries(dailyData).map(([day, values]) => ({
        day: new Date(day).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        consumption: values.consumption / values.count, // Average consumption
        generation: values.generation / values.count, // Average generation
    })).reverse();
  }, [espData]);


  const totalConsumption = communityNodes.reduce((acc, node) => acc + node.load, 0);
  const onlineNodes = communityNodes.filter(node => node.status === 'online').length;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
            <Users className="h-8 w-8" />
            <div>
            <h1 className="text-3xl font-bold">Community A</h1>
            <p className="text-muted-foreground">
                Detailed monitoring and management for Community A.
            </p>
            </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Total Consumption</CardTitle>
                <Zap className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                {isLoading ? <Skeleton className="h-8 w-24" /> : <div className="text-2xl font-bold">{totalConsumption.toFixed(2)} kW</div>}
                <p className="text-xs text-muted-foreground">Live from all online nodes</p>
            </CardContent>
        </Card>
        <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Connected Nodes</CardTitle>
                <User className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                 {isLoading ? <Skeleton className="h-8 w-20" /> : <div className="text-2xl font-bold">{onlineNodes} / {communityNodes.length}</div>}
                <p className="text-xs text-muted-foreground">Online right now</p>
            </CardContent>
        </Card>
        <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Solar Irradiance</CardTitle>
                <Sun className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                {isLoading || !latestData ? <Skeleton className="h-8 w-24" /> : <div className="text-2xl font-bold">{(latestData.ldr / 1023 * 1000).toFixed(0)} <span className='text-lg'>W/m²</span></div>}
                 <p className="text-xs text-muted-foreground">Based on LDR sensor</p>
            </CardContent>
        </Card>
      </div>

       <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
            <Card>
            <CardHeader>
                <CardTitle>Nodes in Community A</CardTitle>
                <CardDescription>
                    List of all connected households and their current status.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                <TableHeader>
                    <TableRow>
                    <TableHead>Node ID</TableHead>
                    <TableHead>Household</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Current Load</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {isLoading ? Array.from({length: 5}).map((_, i) => (
                        <TableRow key={i}>
                            <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                            <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                            <TableCell><Skeleton className="h-6 w-16" /></TableCell>
                            <TableCell className="text-right"><Skeleton className="h-5 w-12 ml-auto" /></TableCell>
                        </TableRow>
                    )) : communityNodes.map((node) => (
                    <TableRow key={node.id}>
                        <TableCell className="font-medium">{node.id}</TableCell>
                        <TableCell>{node.household}</TableCell>
                        <TableCell>
                        <Badge
                            className={cn({
                            'bg-green-500/20 text-green-400 border-transparent': node.status === 'online',
                            'bg-red-500/20 text-red-400 border-transparent': node.status === 'offline',
                            })}
                        >
                            {node.status}
                        </Badge>
                        </TableCell>
                        <TableCell className="text-right">{node.load.toFixed(2)} kW</TableCell>
                    </TableRow>
                    ))}
                </TableBody>
                </Table>
            </CardContent>
            </Card>
        </div>
        <div className="lg:col-span-1 flex flex-col gap-6">
             <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <AlertTriangle /> Community Alerts
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                     {communityAlerts.map(alert => (
                        <div key={alert.id} className="flex items-center justify-between">
                            <div>
                                <p className="font-semibold">{alert.title}</p>
                                <p className="text-sm text-muted-foreground">{alert.timestamp}</p>
                            </div>
                            <Badge variant={alert.level as "default" | "destructive" | "secondary" | "outline" | null | undefined}>{alert.level}</Badge>
                        </div>
                    ))}
                    <Button variant="outline" asChild>
                      <Link href="/alerts">
                        View All Alerts <ArrowRight className="ml-2 h-4 w-4" />
                      </Link>
                    </Button>
                </CardContent>
            </Card>
        </div>
      </div>

      <Card>
        <CardHeader>
            <CardTitle>Consumption vs. Generation (Last 7 Days)</CardTitle>
            <CardDescription>
                Daily comparison of energy consumed by the community versus solar energy generated.
            </CardDescription>
        </CardHeader>
        <CardContent className="h-[400px]">
            {isLoading && chartData.length === 0 ? <div className="flex items-center justify-center h-full"><p className="text-muted-foreground">Waiting for data...</p></div> : <CommunityConsumptionGenerationChart data={chartData} />}
        </CardContent>
    </Card>
    </div>
  );
}

    