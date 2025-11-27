import React, { useState, useEffect } from 'react';
import { Download, History, BookOpenCheck } from 'lucide-react';
import TimesheetForm from './components/TimesheetForm';
import EntryList from './components/EntryList';
import SmartEntry from './components/SmartEntry';
import { WorkEntry, SmartParseResult } from './types';

function App() {
  const [entries, setEntries] = useState<WorkEntry[]>(() => {
    const saved = localStorage.getItem('zenTimeEntries');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [smartData, setSmartData] = useState<SmartParseResult | null>(null);

  useEffect(() => {
    localStorage.setItem('zenTimeEntries', JSON.stringify(entries));
  }, [entries]);

  const calculateDuration = (start: string, end: string): string => {
    if (!start || !end) return '0';
    const [h1, m1] = start.split(':').map(Number);
    const [h2, m2] = end.split(':').map(Number);
    const diff = (h2 * 60 + m2) - (h1 * 60 + m1);
    return (diff / 60).toFixed(1);
  };

  const getWeekDay = (dateStr: string): string => {
    const days = ['日', '一', '二', '三', '四', '五', '六'];
    return days[new Date(dateStr).getDay()];
  };

  const handleAddEntry = (data: Omit<WorkEntry, 'id' | 'createdAt' | 'dayOfWeek' | 'duration' | 'timeReductionPct' | 'monthlySavedTime'>) => {
    const duration = calculateDuration(data.startTime, data.endTime);
    
    // Calculate Efficiency
    let reductionPct = '0';
    // 只要導入前有時間，就可以計算縮短比例 (即使導入後為0，代表省下100%)
    if (data.timeBefore > 0) {
        const saved = data.timeBefore - data.timeAfter;
        reductionPct = ((saved / data.timeBefore) * 100).toFixed(1);
    }
    
    const monthlySaved = data.timeBefore > 0 ? (data.timeBefore - data.timeAfter) * data.frequencyPerMonth : 0;

    const newEntry: WorkEntry = {
      ...data,
      id: crypto.randomUUID(),
      createdAt: Date.now(),
      dayOfWeek: getWeekDay(data.date),
      duration: duration,
      timeReductionPct: reductionPct,
      monthlySavedTime: parseFloat(monthlySaved.toFixed(1))
    };
    
    setEntries(prev => [newEntry, ...prev]);
  };

  const handleDeleteEntry = (id: string) => {
    if (confirm('確定要刪除這筆紀錄嗎？')) {
      setEntries(prev => prev.filter(e => e.id !== id));
    }
  };

  const handleExportCSV = () => {
    if (entries.length === 0) return;
    
    // Columns matching the requirement (Removed Project Category and Domain)
    const headers = [
        '項次', 
        '集團同仁所屬公司', 
        '集團同仁所屬部門', 
        '集團同仁職稱', 
        '集團同仁姓名', 
        '工作項目名稱', 
        '支援工作項目日期', 
        '工作項目星期', 
        '項目起始時間', 
        '工作項目結束時間', 
        '工作項目持續時間', 
        '工作項目摘要說明', 
        '工作項目填寫時間', 
        '使用工具', 
        'AI工具使用目的', 
        '每次作業時長(導入前)(小時)', 
        '每次作業時長(導入後)(小時)', 
        '每月作業次數', 
        '時間縮短百分比', 
        '每月節省時間(小時)'
    ];

    const csvContent = [
      '\uFEFF' + headers.join(','), // Add BOM for Excel Chinese support
      ...entries.map((e, index) => {
        const fillTime = new Date(e.createdAt).toLocaleString('zh-TW');
        return [
          index + 1, // 項次
          `"${e.company}"`,
          `"${e.department}"`,
          `"${e.jobTitle}"`,
          `"${e.name}"`,
          `"${e.projectName.replace(/"/g, '""')}"`,
          e.date,
          e.dayOfWeek,
          e.startTime,
          e.endTime,
          e.duration,
          `"${e.description.replace(/"/g, '""')}"`,
          `"${fillTime}"`,
          `"${e.toolsUsed || ''}"`,
          `"${e.aiPurpose || ''}"`,
          e.timeBefore,
          e.timeAfter,
          e.frequencyPerMonth,
          `${e.timeReductionPct}%`,
          e.monthlySavedTime
        ].join(',');
      })
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `ZenTime_Export_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
        <div className="max-w-3xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 text-indigo-600">
            <BookOpenCheck className="w-6 h-6" />
            <h1 className="text-xl font-bold tracking-tight text-gray-900">ZenTime 工時 & 效益表</h1>
          </div>
          <button
            onClick={handleExportCSV}
            disabled={entries.length === 0}
            className="flex items-center gap-2 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">匯出報表 (CSV)</span>
          </button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8">
        
        {/* Section: AI Input */}
        <section className="mb-8">
          <SmartEntry onParse={setSmartData} />
        </section>

        {/* Section: Manual Form */}
        <section className="mb-12">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            工時填寫
          </h2>
          <TimesheetForm 
            initialData={smartData} 
            onSubmit={handleAddEntry}
            onClearInitialData={() => setSmartData(null)}
          />
        </section>

        {/* Section: History */}
        <section>
          <div className="flex items-center justify-between mb-4">
             <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <History className="w-5 h-5 text-gray-500" />
              近期紀錄
            </h2>
            <span className="text-xs font-medium bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
              {entries.length} 筆
            </span>
          </div>
          <EntryList entries={entries} onDelete={handleDeleteEntry} />
        </section>

      </main>
    </div>
  );
}

export default App;