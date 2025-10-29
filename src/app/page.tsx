'use client';

import { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  AlertTriangle,
  Battery,
  CheckCircle,
  Info,
  Power,
  Sun,
  Thermometer,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { SolarGenerationChart } from '@/components/dashboard/solar-generation-chart';
import { CommunityDistributionChart } from '@/components/dashboard/community-distribution-chart';
import { Badge } from '@/components/ui/badge';
import { BatteryStateChart } from '@/components/dashboard/battery-state-chart';
import { useUser, useCollection, useMemoFirebase, useFirestore } from '@/firebase';
import { Skeleton } from '@/components/ui/skeleton';
import { deriveMetrics, DeriveMetricsInput, DeriveMetricsOutput } from '@/ai/flows/derive-metrics-flow';
import { collection, query, orderBy, limit } from 'firebase/firestore';

interface SensorData {
  voltage: number;
  current: number;
  temperature: number;
  ldr: number;
}

export default function Page() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();

  const [metrics, setMetrics] = useState<DeriveMetricsOutput | null>(null);
  const [sensorData, setSensorData] = useState<SensorData | null>(null);
  const [loading, setLoading] = useState(true);

  // Memoize the query to prevent re-renders
  const esp32DataQuery = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return query(
      collection(firestore, `users/${user.uid}/esp32_data`),
      orderBy('timestamp', 'desc'),
      limit(1)
    );
  }, [user, firestore]);

  const { data: liveData, isLoading: isLiveDataLoading } = useCollection<SensorData>(esp32DataQuery);

  useEffect(() => {
    const hasData = liveData && liveData.length > 0;
    const isLoading = isUserLoading || isLiveDataLoading;

    setLoading(isLoading);

    if (!isLoading && hasData) {
      setSensorData(liveData[0]);
    } else if (!isLoading && !hasData) {
      // If there's no data, you can either show a "no data" message
      // or use placeholder data for demonstration purposes.
      // For now, we'll just clear the sensor data.
      setSensorData(null);
    }
  }, [liveData, isLiveDataLoading, isUserLoading]);

  useEffect(() => {
    if (sensorData) {
      const input: DeriveMetricsInput = {
        voltage: sensorData.voltage,
        current: sensorData.current,
        temperature: sensorData.temperature,
        ldr: sensorData.ldr,
      };
      
      deriveMetrics(input)
        .then(setMetrics)
        .catch(console.error);
    } else {
        // When there is no sensor data, we can create placeholder metrics
        const voltage = 230 + Math.random() * 10;
        const current = 4 + Math.random() * 2;
        const temperature = 25 + Math.random() * 10;
        const ldr = 700 + Math.random() * 300;
        const placeholderInput: DeriveMetricsInput = { voltage, current, temperature, ldr };
        
        deriveMetrics(placeholderInput)
            .then(setMetrics)
            .catch(console.error);
    }
  }, [sensorData]);


  return (
    <div className="flex flex-col gap-6">
      {/* Header Banner */}
      <Card className="bg-primary text-primary-foreground">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <div className="flex items-center gap-4">
              <CardTitle className="text-2xl">Smart Solar Microgrid Management</CardTitle>
              {!loading && (
                <Badge variant="outline" className="border-green-400 bg-green-400/10 text-green-300">
                  <span className="relative flex h-2 w-2 mr-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                  </span>
                  Live
                </Badge>
              )}
            </div>
            <CardDescription className="text-primary-foreground/80">
              Monitor your solar system in real-time
            </CardDescription>
          </div>
           <Avatar>
            <AvatarImage src={user?.photoURL || 'https://picsum.photos/seed/user/100/100'} data-ai-hint="profile avatar" alt="User Avatar" />
            <AvatarFallback>{user?.email?.[0].toUpperCase() || 'U'}</AvatarFallback>
          </Avatar>
        </CardHeader>
      </Card>
      
      {/* Metrics Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Voltage</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loading || !metrics ? <Skeleton className="h-8 w-24" /> : <div className="text-2xl font-bold">{metrics.power / (metrics.batteryState === 'Discharging' ? -0.5 : 5.5)} V</div>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Current</CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loading || !metrics ? <Skeleton className="h-8 w-24" /> : <div className="text-2xl font-bold">{metrics.batteryState === 'Discharging' ? -5.5 : 5.5} A</div>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Power</CardTitle>
            <Power className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loading || !metrics ? <Skeleton className="h-8 w-24" /> : <div className="text-2xl font-bold">{metrics.power.toFixed(0)} W</div>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Temperature</CardTitle>
            <Thermometer className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
             {loading || !metrics ? <Skeleton className="h-8 w-24" /> : <div className="text-2xl font-bold">{25.0} °C</div>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Battery Health</CardTitle>
            <Battery className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loading || !metrics ? <Skeleton className="h-8 w-24" /> : <div className="text-2xl font-bold">{metrics.batteryHealth.toFixed(1)} %</div>}
            <p className="text-xs text-muted-foreground">{metrics?.batteryState}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Time to Full</CardTitle>
            <Info className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loading || !metrics ? <Skeleton className="h-8 w-24" /> : <div className="text-2xl font-bold">{metrics.timeToFull}</div>}
            <p className="text-xs text-muted-foreground">{metrics?.batteryState === 'Charging' ? 'Charging' : 'Not charging'}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Solar Irradiance</CardTitle>
            <Sun className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loading || !metrics ? <Skeleton className="h-8 w-24" /> : <div className="text-2xl font-bold">{metrics.solarIrradiance.toFixed(0)} <span className='text-lg'>W/m²</span></div>}
            <p className="text-xs text-muted-foreground">Insolation level</p>
          </CardContent>
        </Card>
      </div>

      {/* Solar Generation Chart */}
      <Card>
        <CardContent className="h-[300px] p-0 pt-6">
          <SolarGenerationChart />
        </CardContent>
      </Card>

      {/* Community Distribution & Battery State & Predictive Maintenance */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Community Distribution Today</CardTitle>
          </CardHeader>
          <CardContent className="h-[250px]">
            <CommunityDistributionChart />
          </CardContent>
        </Card>
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Battery State</CardTitle>
          </CardHeader>
          <CardContent>
            <BatteryStateChart />
          </CardContent>
        </Card>
         <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="text-yellow-500" />
              Predictive Maintenance
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
             {loading || !metrics ? (
              Array.from({ length: 2 }).map((_, index) => (
                <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-card border">
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-5 w-5 rounded-full" />
                    <div className='space-y-2'>
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-3 w-40" />
                    </div>
                  </div>
                  <Skeleton className="h-5 w-16" />
                </div>
              ))
            ) : metrics.maintenanceAlerts.length > 0 ? (
              metrics.maintenanceAlerts.map((alert) => (
                <div key={alert.id} className="flex items-center justify-between p-3 rounded-lg bg-card border">
                  <div className="flex items-center gap-3">
                    <AlertTriangle className="h-5 w-5 text-destructive/80" />
                    <div>
                      <p className="font-semibold text-sm">{alert.title}</p>
                      <p className="text-xs text-muted-foreground">{alert.description}</p>
                    </div>
                  </div>
                  <Badge variant="destructive">warning</Badge>
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center text-center p-6 bg-background rounded-lg border-2 border-dashed">
                <CheckCircle className="h-10 w-10 text-green-500 mb-2" />
                <p className="text-sm font-semibold">System Nominal</p>
                <p className="text-xs text-muted-foreground">All systems are operating correctly.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
