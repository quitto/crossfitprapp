import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Separator } from './ui/separator';
import { Download, Trash2, Database, FileSpreadsheet } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from './ui/alert-dialog';

interface PR {
  id: string;
  name: string;
  weight: number;
  unit: 'kg' | 'lbs';
  date: string;
}

export function Settings() {
  const exportPRsToCSV = () => {
    try {
      const savedPRs = localStorage.getItem('crossfit-prs');
      if (!savedPRs) {
        toast.error('Nenhum PR para exportar');
        return;
      }

      const prs: PR[] = JSON.parse(savedPRs);
      
      // Create CSV content
      const headers = ['Exercício', 'Peso', 'Unidade', 'Data'];
      const rows = prs.map(pr => [
        pr.name,
        pr.weight.toString(),
        pr.unit,
        new Date(pr.date).toLocaleDateString('pt-BR'),
      ]);

      const csvContent = [
        headers.join(','),
        ...rows.map(row => row.join(','))
      ].join('\n');

      // Create blob and download
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      
      link.setAttribute('href', url);
      link.setAttribute('download', `crossfit-prs-${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast.success('PRs exportados com sucesso!');
    } catch (error) {
      toast.error('Erro ao exportar PRs');
      console.error(error);
    }
  };

  const exportCheckInsToCSV = () => {
    try {
      const savedCheckIns = localStorage.getItem('crossfit-checkins');
      if (!savedCheckIns) {
        toast.error('Nenhum check-in para exportar');
        return;
      }

      const checkIns = JSON.parse(savedCheckIns);
      
      // Create CSV content
      const headers = ['Data', 'Nível de Esforço', 'Observações'];
      const rows = checkIns.map((checkIn: any) => [
        new Date(checkIn.date).toLocaleDateString('pt-BR'),
        checkIn.effort.toString(),
        `"${checkIn.notes.replace(/"/g, '""')}"`, // Escape quotes in notes
      ]);

      const csvContent = [
        headers.join(','),
        ...rows.map(row => row.join(','))
      ].join('\n');

      // Create blob and download
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      
      link.setAttribute('href', url);
      link.setAttribute('download', `crossfit-checkins-${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast.success('Check-ins exportados com sucesso!');
    } catch (error) {
      toast.error('Erro ao exportar check-ins');
      console.error(error);
    }
  };

  const clearAllData = () => {
    localStorage.removeItem('crossfit-prs');
    localStorage.removeItem('crossfit-checkins');
    // Clear all PR histories
    Object.keys(localStorage).forEach(key => {
      if (key.startsWith('pr-history-')) {
        localStorage.removeItem(key);
      }
    });
    toast.success('Todos os dados foram apagados');
    setTimeout(() => {
      window.location.reload();
    }, 1000);
  };

  const getStorageInfo = () => {
    const prs = localStorage.getItem('crossfit-prs');
    const checkIns = localStorage.getItem('crossfit-checkins');
    
    let totalSize = 0;
    let prCount = 0;
    let checkInCount = 0;

    if (prs) {
      totalSize += new Blob([prs]).size;
      prCount = JSON.parse(prs).length;
    }

    if (checkIns) {
      totalSize += new Blob([checkIns]).size;
      checkInCount = JSON.parse(checkIns).length;
    }

    // Calculate size of PR histories
    Object.keys(localStorage).forEach(key => {
      if (key.startsWith('pr-history-')) {
        const data = localStorage.getItem(key);
        if (data) {
          totalSize += new Blob([data]).size;
        }
      }
    });

    return {
      totalSize: (totalSize / 1024).toFixed(2),
      prCount,
      checkInCount,
    };
  };

  const storageInfo = getStorageInfo();

  return (
    <div className="space-y-6">
      {/* Storage Info */}
      <Card className="bg-slate-800/30">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="w-5 h-5" />
            Armazenamento Local
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex justify-between">
            <span className="text-slate-400">PRs cadastrados:</span>
            <span className="text-white">{storageInfo.prCount}</span>
          </div>
          <Separator />
          <div className="flex justify-between">
            <span className="text-slate-400">Check-ins registrados:</span>
            <span className="text-white">{storageInfo.checkInCount}</span>
          </div>
          <Separator />
          <div className="flex justify-between">
            <span className="text-slate-400">Espaço utilizado:</span>
            <span className="text-white">{storageInfo.totalSize} KB</span>
          </div>
        </CardContent>
      </Card>

      {/* Export Options */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5" />
            Exportar Dados
          </CardTitle>
          <CardDescription>
            Faça backup dos seus dados em formato CSV
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button 
            onClick={exportPRsToCSV}
            variant="outline"
            className="w-full justify-start"
          >
            <Download className="w-4 h-4 mr-2" />
            Exportar Personal Records
          </Button>
          <Button 
            onClick={exportCheckInsToCSV}
            variant="outline"
            className="w-full justify-start"
          >
            <Download className="w-4 h-4 mr-2" />
            Exportar Check-ins
          </Button>
        </CardContent>
      </Card>

      {/* Danger Zone */}
      <Card className="border-red-500/30">
        <CardHeader>
          <CardTitle className="text-red-500">Zona de Perigo</CardTitle>
          <CardDescription>
            Ações irreversíveis - use com cautela
          </CardDescription>
        </CardHeader>
        <CardContent>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" className="w-full">
                <Trash2 className="w-4 h-4 mr-2" />
                Apagar Todos os Dados
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
                <AlertDialogDescription>
                  Esta ação não pode ser desfeita. Isso irá apagar permanentemente todos os seus PRs, 
                  check-ins e históricos salvos no dispositivo.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction onClick={clearAllData} className="bg-red-500 hover:bg-red-600">
                  Apagar Tudo
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </CardContent>
      </Card>

      {/* App Info */}
      <Card className="bg-slate-800/30">
        <CardContent className="pt-6">
          <div className="text-center space-y-2">
            <p className="text-slate-400 text-sm">CrossFit PR Tracker</p>
            <p className="text-slate-500 text-xs">Versão 1.0.0</p>
            <p className="text-slate-500 text-xs">
              Todos os dados são salvos localmente no seu dispositivo
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
