import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { Calendar, Plus } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { toast } from 'sonner@2.0.3';

interface CheckInEntry {
  id: string;
  date: string;
  notes: string;
  effort: 1 | 2 | 3 | 4 | 5;
}

const EFFORT_EMOJIS = {
  1: '😌',
  2: '🙂',
  3: '😤',
  4: '💪',
  5: '🔥',
};

const EFFORT_LABELS = {
  1: 'Leve',
  2: 'Moderado',
  3: 'Intenso',
  4: 'Muito Intenso',
  5: 'Máximo',
};

export function CheckIn() {
  const [checkIns, setCheckIns] = useState<CheckInEntry[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [notes, setNotes] = useState('');
  const [effort, setEffort] = useState<1 | 2 | 3 | 4 | 5>(3);

  // Load check-ins from localStorage
  useEffect(() => {
    const savedCheckIns = localStorage.getItem('crossfit-checkins');
    if (savedCheckIns) {
      setCheckIns(JSON.parse(savedCheckIns));
    }
  }, []);

  // Save check-ins to localStorage
  useEffect(() => {
    if (checkIns.length > 0) {
      localStorage.setItem('crossfit-checkins', JSON.stringify(checkIns));
    }
  }, [checkIns]);

  const handleSubmit = () => {
    const newCheckIn: CheckInEntry = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      notes,
      effort,
    };

    setCheckIns([newCheckIn, ...checkIns]);
    toast.success('Check-in registrado com sucesso!');
    
    // Reset form
    setNotes('');
    setEffort(3);
    setIsDialogOpen(false);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Hoje';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Ontem';
    }
    
    return date.toLocaleDateString('pt-BR', { 
      day: '2-digit', 
      month: '2-digit', 
      year: 'numeric',
      weekday: 'short'
    });
  };

  const getWeekStats = () => {
    const today = new Date();
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);

    const thisWeekCheckIns = checkIns.filter(checkIn => {
      const date = new Date(checkIn.date);
      return date >= weekAgo && date <= today;
    });

    return thisWeekCheckIns.length;
  };

  const getMonthStats = () => {
    const today = new Date();
    const monthAgo = new Date(today);
    monthAgo.setDate(monthAgo.getDate() - 30);

    const thisMonthCheckIns = checkIns.filter(checkIn => {
      const date = new Date(checkIn.date);
      return date >= monthAgo && date <= today;
    });

    return thisMonthCheckIns.length;
  };

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="bg-slate-800/30">
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-orange-500 text-3xl mb-1">{getWeekStats()}</div>
              <div className="text-slate-400 text-sm">Treinos esta semana</div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-slate-800/30">
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-orange-500 text-3xl mb-1">{getMonthStats()}</div>
              <div className="text-slate-400 text-sm">Treinos este mês</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Add Check-in Button */}
      <Button 
        onClick={() => setIsDialogOpen(true)}
        className="w-full bg-orange-500 hover:bg-orange-600 h-12"
      >
        <Plus className="w-5 h-5 mr-2" />
        Registrar Treino de Hoje
      </Button>

      {/* Add Check-in Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Registrar Treino</DialogTitle>
            <DialogDescription>
              Como foi seu treino hoje?
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {/* Effort Selection */}
            <div className="space-y-2">
              <label className="text-sm text-slate-400">Nível de Esforço</label>
              <div className="flex gap-2 justify-between">
                {([1, 2, 3, 4, 5] as const).map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setEffort(level)}
                    className={`flex flex-col items-center gap-1 p-3 rounded-lg border-2 transition-all flex-1 ${
                      effort === level
                        ? 'border-orange-500 bg-orange-500/20'
                        : 'border-slate-700 bg-slate-800/30 hover:border-slate-600'
                    }`}
                  >
                    <span className="text-2xl">{EFFORT_EMOJIS[level]}</span>
                    <span className="text-xs text-slate-400">{EFFORT_LABELS[level]}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <label className="text-sm text-slate-400">Observações (opcional)</label>
              <Textarea
                placeholder="Como foi o treino? Exercícios realizados, sensações..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={4}
              />
            </div>

            <Button onClick={handleSubmit} className="w-full bg-orange-500 hover:bg-orange-600">
              Salvar Check-in
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Check-ins List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Histórico de Treinos
          </CardTitle>
        </CardHeader>
        <CardContent>
          {checkIns.length === 0 ? (
            <div className="text-center text-slate-400 py-8">
              <Calendar className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>Nenhum treino registrado ainda.</p>
              <p className="text-sm">Comece registrando seu primeiro treino!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {checkIns.map((checkIn, index) => (
                <div key={checkIn.id}>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-white">{formatDate(checkIn.date)}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{EFFORT_EMOJIS[checkIn.effort]}</span>
                        <Badge variant="secondary" className="text-xs">
                          {EFFORT_LABELS[checkIn.effort]}
                        </Badge>
                      </div>
                    </div>
                    {checkIn.notes && (
                      <p className="text-slate-400 text-sm">{checkIn.notes}</p>
                    )}
                  </div>
                  {index < checkIns.length - 1 && <Separator className="mt-4" />}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
