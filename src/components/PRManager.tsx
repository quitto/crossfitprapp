import { useState, useEffect } from 'react';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Badge } from './ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
import { Award, MoreVertical, Edit, Trash2 } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface PR {
  id: string;
  name: string;
  weight: number;
  unit: 'kg' | 'lbs';
  date: string;
}

interface PRManagerProps {
  onOpenAddDialog: () => void;
  onSelectPR: (pr: PR) => void;
  isDialogOpen: boolean;
  setIsDialogOpen: (open: boolean) => void;
}

// Default CrossFit exercises
const DEFAULT_EXERCISES = [
  'Back Squat',
  'Front Squat',
  'Overhead Squat',
  'Deadlift',
  'Bench Press',
  'Shoulder Press',
  'Clean',
  'Snatch',
  'Clean & Jerk',
];

export function PRManager({ onOpenAddDialog, onSelectPR, isDialogOpen, setIsDialogOpen }: PRManagerProps) {
  const [prs, setPrs] = useState<PR[]>([]);
  const [formData, setFormData] = useState({
    name: '',
    weight: '',
    unit: 'kg' as 'kg' | 'lbs',
  });

  // Load PRs from localStorage or initialize with default exercises
  useEffect(() => {
    const savedPRs = localStorage.getItem('crossfit-prs');
    if (savedPRs) {
      setPrs(JSON.parse(savedPRs));
    } else {
      // Initialize with default exercises with weight 0
      const defaultPRs: PR[] = DEFAULT_EXERCISES.map((exercise, index) => ({
        id: `default-${index}`,
        name: exercise,
        weight: 0,
        unit: 'kg',
        date: new Date().toISOString(),
      }));
      setPrs(defaultPRs);
      localStorage.setItem('crossfit-prs', JSON.stringify(defaultPRs));
    }
  }, []);

  // Save PRs to localStorage
  useEffect(() => {
    if (prs.length > 0) {
      localStorage.setItem('crossfit-prs', JSON.stringify(prs));
    }
  }, [prs]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.weight) {
      toast.error('Preencha todos os campos');
      return;
    }

    const weight = parseFloat(formData.weight);
    if (isNaN(weight) || weight <= 0) {
      toast.error('Digite um peso válido');
      return;
    }

    // Add new PR
    const newPR: PR = {
      id: Date.now().toString(),
      name: formData.name,
      weight,
      unit: formData.unit,
      date: new Date().toISOString(),
    };
    setPrs([...prs, newPR]);
    toast.success('PR adicionado com sucesso!');

    // Reset form
    setFormData({ name: '', weight: '', unit: 'kg' });
    setIsDialogOpen(false);
  };

  const handleEdit = (pr: PR) => {
    onSelectPR(pr);
  };

  const handleDelete = (id: string) => {
    setPrs(prs.filter(pr => pr.id !== id));
    toast.success('PR removido');
  };

  const convertWeight = (weight: number, fromUnit: 'kg' | 'lbs', toUnit: 'kg' | 'lbs') => {
    if (fromUnit === toUnit) return weight;
    if (fromUnit === 'kg') {
      return weight * 2.20462; // kg to lbs
    }
    return weight / 2.20462; // lbs to kg
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  return (
    <div className="space-y-4">
      {/* Add/Edit PR Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={(open) => {
        setIsDialogOpen(open);
        if (!open) {
          setFormData({ name: '', weight: '', unit: 'kg' });
        }
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Novo Personal Record
            </DialogTitle>
            <DialogDescription>
              Adicione um novo PR
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Exercício</Label>
              <Input
                id="name"
                placeholder="Ex: Back Squat, Clean, Snatch..."
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="weight">Peso</Label>
                <Input
                  id="weight"
                  type="number"
                  step="0.5"
                  placeholder="0"
                  value={formData.weight}
                  onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="unit">Unidade</Label>
                <Select
                  value={formData.unit}
                  onValueChange={(value: 'kg' | 'lbs') => setFormData({ ...formData, unit: value })}
                >
                  <SelectTrigger id="unit">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="kg">kg</SelectItem>
                    <SelectItem value="lbs">lbs</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button type="submit" className="w-full bg-orange-500 hover:bg-orange-600">
              Salvar PR
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* PRs List */}
      {prs.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center text-slate-400 py-8">
              <Award className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>Nenhum PR cadastrado ainda.</p>
              <p>Adicione seu primeiro Personal Record!</p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {prs.map((pr) => (
            <Card 
              key={pr.id} 
              className="bg-slate-800/30 hover:bg-slate-800/50 transition-colors cursor-pointer"
              onClick={() => handleEdit(pr)}
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between gap-4">
                  {/* Left side - Exercise name and date */}
                  <div className="flex-1 min-w-0">
                    <h3 className="text-white truncate">{pr.name}</h3>
                    <p className="text-slate-400 text-xs">{formatDate(pr.date)}</p>
                  </div>

                  {/* Center - Weight */}
                  <div className="flex items-baseline gap-1">
                    <span className="text-orange-500">{pr.weight}</span>
                    <span className="text-slate-400 text-sm">{pr.unit}</span>
                  </div>

                  {/* Converted weight badge */}
                  <Badge variant="secondary" className="text-xs">
                    {pr.unit === 'kg' 
                      ? `${convertWeight(pr.weight, 'kg', 'lbs').toFixed(1)} lbs`
                      : `${convertWeight(pr.weight, 'lbs', 'kg').toFixed(1)} kg`
                    }
                  </Badge>

                  {/* Right side - Menu */}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem 
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(pr.id);
                        }}
                        className="text-red-500 focus:text-red-500"
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Deletar
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}