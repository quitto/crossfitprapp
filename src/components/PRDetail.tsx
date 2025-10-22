import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { ArrowLeft, Calendar, TrendingUp } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface PR {
  id: string;
  name: string;
  weight: number;
  unit: 'kg' | 'lbs';
  date: string;
}

interface PRHistory {
  weight: number;
  unit: 'kg' | 'lbs';
  date: string;
}

interface PRDetailProps {
  pr: PR;
  onBack: () => void;
  onUpdate: (updatedPR: PR) => void;
}

const PERCENTAGES = [50, 65, 75, 85, 90, 100];

export function PRDetail({ pr, onBack, onUpdate }: PRDetailProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [weight, setWeight] = useState(pr.weight.toString());
  const [unit, setUnit] = useState<'kg' | 'lbs'>(pr.unit);
  const [history, setHistory] = useState<PRHistory[]>(() => {
    const savedHistory = localStorage.getItem(`pr-history-${pr.id}`);
    if (savedHistory) {
      return JSON.parse(savedHistory);
    }
    // Initialize with current PR
    return [{
      weight: pr.weight,
      unit: pr.unit,
      date: pr.date,
    }];
  });

  const handleUpdate = () => {
    const newWeight = parseFloat(weight);
    if (isNaN(newWeight) || newWeight <= 0) {
      toast.error('Digite um peso válido');
      return;
    }

    const updatedPR = {
      ...pr,
      weight: newWeight,
      unit,
      date: new Date().toISOString(),
    };

    // Add to history if weight increased
    if (newWeight > pr.weight || unit !== pr.unit) {
      const newHistory = [...history, {
        weight: newWeight,
        unit,
        date: new Date().toISOString(),
      }];
      setHistory(newHistory);
      localStorage.setItem(`pr-history-${pr.id}`, JSON.stringify(newHistory));
    }

    onUpdate(updatedPR);
    setIsEditing(false);
    toast.success('PR atualizado com sucesso!');
  };

  const convertWeight = (weight: number, fromUnit: 'kg' | 'lbs', toUnit: 'kg' | 'lbs') => {
    if (fromUnit === toUnit) return weight;
    if (fromUnit === 'kg') {
      return weight * 2.20462;
    }
    return weight / 2.20462;
  };

  const calculatePercentage = (percentage: number): string => {
    const currentWeight = parseFloat(weight) || pr.weight;
    return (currentWeight * (percentage / 100)).toFixed(1);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  const currentWeight = parseFloat(weight) || pr.weight;
  const otherUnit = unit === 'kg' ? 'lbs' : 'kg';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div className="flex-1">
          <h1 className="text-white text-2xl">{pr.name}</h1>
          <p className="text-slate-400 text-sm">Personal Record</p>
        </div>
      </div>

      {/* Current PR Card */}
      <Card className="bg-gradient-to-br from-orange-500/20 to-orange-600/10 border-orange-500/30">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-orange-500" />
            PR Atual
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {isEditing ? (
            <>
              <div className="flex gap-4">
                <div className="flex-1 space-y-2">
                  <Label>Peso</Label>
                  <Input
                    type="number"
                    step="0.5"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                  />
                </div>
                <div className="w-24 space-y-2">
                  <Label>Unidade</Label>
                  <Select value={unit} onValueChange={(value: 'kg' | 'lbs') => setUnit(value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="kg">kg</SelectItem>
                      <SelectItem value="lbs">lbs</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="flex gap-2">
                <Button onClick={handleUpdate} className="flex-1 bg-orange-500 hover:bg-orange-600">
                  Salvar
                </Button>
                <Button variant="outline" onClick={() => setIsEditing(false)} className="flex-1">
                  Cancelar
                </Button>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-baseline gap-2">
                <span className="text-orange-500 text-4xl">{pr.weight}</span>
                <span className="text-slate-400 text-xl">{pr.unit}</span>
                <Badge variant="secondary" className="ml-auto">
                  {pr.unit === 'kg' 
                    ? `${convertWeight(pr.weight, 'kg', 'lbs').toFixed(1)} lbs`
                    : `${convertWeight(pr.weight, 'lbs', 'kg').toFixed(1)} kg`
                  }
                </Badge>
              </div>
              <Button onClick={() => setIsEditing(true)} className="w-full bg-orange-500 hover:bg-orange-600">
                Atualizar PR
              </Button>
            </>
          )}
        </CardContent>
      </Card>

      {/* Percentages */}
      <Card>
        <CardHeader>
          <CardTitle>Porcentagens de Treino</CardTitle>
          <CardDescription>
            Baseado em {currentWeight.toFixed(1)} {unit}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {PERCENTAGES.map((percentage, index) => {
              const calculatedWeight = parseFloat(calculatePercentage(percentage));
              const convertedWeight = convertWeight(calculatedWeight, unit, otherUnit).toFixed(1);

              return (
                <div key={percentage}>
                  <div className="flex items-center justify-between py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 text-slate-400">
                        {percentage}%
                      </div>
                      <div className="flex items-baseline gap-1">
                        <span className="text-orange-500">
                          {calculatedWeight.toFixed(1)}
                        </span>
                        <span className="text-slate-400 text-sm">{unit}</span>
                      </div>
                    </div>
                    <Badge variant="secondary" className="text-xs">
                      {convertedWeight} {otherUnit}
                    </Badge>
                  </div>
                  {index < PERCENTAGES.length - 1 && <Separator />}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* History */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Histórico de PRs
          </CardTitle>
        </CardHeader>
        <CardContent>
          {history.length === 0 ? (
            <p className="text-slate-400 text-center py-4">Nenhum histórico disponível</p>
          ) : (
            <div className="space-y-3">
              {history.slice().reverse().map((record, index) => (
                <div key={index}>
                  <div className="flex items-center justify-between py-2">
                    <span className="text-slate-400 text-sm">{formatDate(record.date)}</span>
                    <div className="flex items-baseline gap-1">
                      <span className="text-white">{record.weight}</span>
                      <span className="text-slate-400 text-sm">{record.unit}</span>
                    </div>
                  </div>
                  {index < history.length - 1 && <Separator />}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
