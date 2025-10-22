import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { ArrowRight, Activity } from 'lucide-react';

type DistanceUnit = 'meters' | 'feet' | 'yards' | 'miles' | 'kilometers';
type Equipment = 'run' | 'airbike' | 'row';

// Conversion ratios based on common CrossFit standards
const EQUIPMENT_RATIOS = {
  run: 1,
  airbike: 3, // 1m run = 3 cals on air bike (approx)
  row: 1, // 1:1 ratio for run to row
};

export function DistanceConverter() {
  const [runDistance, setRunDistance] = useState<string>('');
  const [runUnit, setRunUnit] = useState<DistanceUnit>('meters');
  const [targetEquipment, setTargetEquipment] = useState<Equipment>('airbike');

  const convertDistanceToMeters = (distance: number, unit: DistanceUnit): number => {
    switch (unit) {
      case 'meters':
        return distance;
      case 'feet':
        return distance / 3.28084;
      case 'yards':
        return distance / 1.09361;
      case 'miles':
        return distance * 1609.34;
      case 'kilometers':
        return distance * 1000;
      default:
        return distance;
    }
  };

  const convertMetersToUnit = (meters: number, unit: DistanceUnit): number => {
    switch (unit) {
      case 'meters':
        return meters;
      case 'feet':
        return meters * 3.28084;
      case 'yards':
        return meters * 1.09361;
      case 'miles':
        return meters / 1609.34;
      case 'kilometers':
        return meters / 1000;
      default:
        return meters;
    }
  };

  const calculateConversion = (): {
    meters: number;
    converted: number;
    calories?: number;
  } | null => {
    const distance = parseFloat(runDistance);
    if (isNaN(distance) || distance <= 0) return null;

    const distanceInMeters = convertDistanceToMeters(distance, runUnit);

    if (targetEquipment === 'airbike') {
      // Air bike is usually in calories
      const calories = distanceInMeters * EQUIPMENT_RATIOS.airbike / 100; // Simplified conversion
      return {
        meters: distanceInMeters,
        converted: distanceInMeters * EQUIPMENT_RATIOS.airbike,
        calories: calories,
      };
    }

    if (targetEquipment === 'row') {
      return {
        meters: distanceInMeters,
        converted: distanceInMeters * EQUIPMENT_RATIOS.row,
      };
    }

    return null;
  };

  const result = calculateConversion();

  const formatDistance = (meters: number, label: string) => {
    return (
      <div className="space-y-2">
        <div className="text-slate-400">{label}</div>
        <div className="grid grid-cols-2 gap-2">
          <Badge variant="secondary" className="justify-center py-2">
            {meters.toFixed(0)} m
          </Badge>
          <Badge variant="secondary" className="justify-center py-2">
            {convertMetersToUnit(meters, 'feet').toFixed(0)} ft
          </Badge>
          <Badge variant="secondary" className="justify-center py-2">
            {convertMetersToUnit(meters, 'yards').toFixed(0)} yd
          </Badge>
          <Badge variant="secondary" className="justify-center py-2">
            {convertMetersToUnit(meters, 'kilometers').toFixed(2)} km
          </Badge>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Input Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="w-5 h-5" />
            Conversão de Distância
          </CardTitle>
          <CardDescription>
            Converta distâncias de corrida para Air Bike ou Remo
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="run-distance">Distância de Corrida</Label>
            <div className="flex gap-2">
              <Input
                id="run-distance"
                type="number"
                step="1"
                placeholder="0"
                value={runDistance}
                onChange={(e) => setRunDistance(e.target.value)}
                className="flex-1"
              />
              <Select value={runUnit} onValueChange={(value: DistanceUnit) => setRunUnit(value)}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="meters">Metros</SelectItem>
                  <SelectItem value="feet">Pés</SelectItem>
                  <SelectItem value="yards">Jardas</SelectItem>
                  <SelectItem value="kilometers">Km</SelectItem>
                  <SelectItem value="miles">Milhas</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="target-equipment">Converter Para</Label>
            <Select value={targetEquipment} onValueChange={(value: Equipment) => setTargetEquipment(value)}>
              <SelectTrigger id="target-equipment">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="airbike">Air Bike (Calorias)</SelectItem>
                <SelectItem value="row">Remo (Metros)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Results Section */}
      {result && (
        <Card>
          <CardHeader>
            <CardTitle>Resultado da Conversão</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Original Distance */}
            <div>
              {formatDistance(result.meters, 'Corrida')}
            </div>

            <div className="flex items-center justify-center">
              <ArrowRight className="w-6 h-6 text-orange-500" />
            </div>

            {/* Converted Distance */}
            {targetEquipment === 'airbike' && (
              <div className="space-y-2">
                <div className="text-slate-400">Air Bike (Aproximado)</div>
                <div className="grid grid-cols-1 gap-2">
                  <div className="bg-orange-500/10 border border-orange-500/20 rounded-lg p-4 text-center">
                    <div className="text-orange-500 text-[24px] font-bold">
                      {result.calories?.toFixed(0)} Calorias
                    </div>
                    <div className="text-[rgb(48,68,96)] text-[16px] font-normal">
                      ou ~{result.converted.toFixed(0)} metros equivalentes
                    </div>
                  </div>
                </div>
                <div className="text-slate-500 text-center mt-2">
                  * Conversão aproximada baseada em padrões comuns de CrossFit
                </div>
              </div>
            )}

            {targetEquipment === 'row' && (
              <div>
                {formatDistance(result.converted, 'Remo')}
                <div className="text-slate-500 text-center mt-2">
                  * Conversão 1:1 (mesmo número de metros)
                </div>
              </div>
            )}

            <Separator />

            {/* Conversion Info */}
            <div className="bg-slate-800/50 rounded-lg p-4 space-y-2 bg-[rgba(226,238,248,0.5)]">
              <div className="text-[rgb(0,31,69)] bg-[rgba(0,0,0,0)] font-bold">Informações de Conversão:</div>
              <ul className="text-slate-400 space-y-1">
                <li>• <strong>Air Bike:</strong> Geralmente usa-se 3:1 (3 calorias para cada 100m de corrida)</li>
                <li>• <strong>Remo:</strong> Conversão direta 1:1 em metros</li>
                <li>• Estas são estimativas baseadas em padrões comuns do CrossFit</li>
                <li>• A conversão real pode variar por atleta e intensidade</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      )}

      {!result && (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center text-slate-400 py-8">
              <Activity className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>Digite uma distância para ver a conversão</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
