import React from 'react';
import { WorkEntry } from '../types';
import { Clock, Briefcase, Trash2, Zap } from 'lucide-react';

interface EntryListProps {
  entries: WorkEntry[];
  onDelete: (id: string) => void;
}

const EntryList: React.FC<EntryListProps> = ({ entries, onDelete }) => {
  if (entries.length === 0) {
    return (
      <div className="text-center py-12 text-gray-400 bg-white rounded-xl border border-gray-100 border-dashed">
        <p>目前沒有工時紀錄</p>
      </div>
    );
  }

  // Group entries by date
  const groupedEntries = entries.reduce((acc, entry) => {
    const date = entry.date;
    if (!acc[date]) acc[date] = [];
    acc[date].push(entry);
    return acc;
  }, {} as Record<string, WorkEntry[]>);

  // Sort dates descending
  const sortedDates = Object.keys(groupedEntries).sort((a, b) => new Date(b).getTime() - new Date(a).getTime());

  return (
    <div className="space-y-6">
      {sortedDates.map(date => (
        <div key={date}>
          <h3 className="text-sm font-semibold text-gray-500 mb-3 ml-1 flex items-center justify-between">
            <span>{date} ({groupedEntries[date][0].dayOfWeek})</span>
          </h3>
          <div className="space-y-3">
            {groupedEntries[date]
              .sort((a, b) => b.createdAt - a.createdAt)
              .map(entry => (
              <div key={entry.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 hover:border-indigo-100 transition-all group relative">
                <div className="flex justify-between items-start">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-sm text-gray-500 mb-2">
                      <span className="flex items-center gap-1 bg-gray-100 px-2 py-0.5 rounded text-xs font-medium text-gray-700">
                        <Clock className="w-3 h-3" />
                        {entry.startTime} - {entry.endTime} ({entry.duration}hr)
                      </span>
                      <span className="bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded text-xs font-medium truncate max-w-[150px]">
                        {entry.projectName}
                      </span>
                    </div>
                    
                    <p className="text-gray-900 text-sm leading-relaxed whitespace-pre-wrap mb-2">{entry.description}</p>
                    
                    {/* Efficiency Stats */}
                    {(entry.toolsUsed || entry.timeReductionPct) && (
                        <div className="flex flex-wrap items-center gap-3 mt-2 pt-2 border-t border-gray-50 text-xs">
                             {entry.toolsUsed && (
                                <div className="flex items-center gap-1 text-amber-700">
                                    <Zap className="w-3 h-3" />
                                    工具: {entry.toolsUsed}
                                </div>
                             )}
                             {entry.timeReductionPct && (
                                 <div className="text-green-700 bg-green-50 px-2 py-0.5 rounded font-medium">
                                     縮短 {entry.timeReductionPct}% 時間
                                 </div>
                             )}
                             {entry.monthlySavedTime && (
                                 <div className="text-gray-500">
                                    月省 {entry.monthlySavedTime} 小時
                                 </div>
                             )}
                        </div>
                    )}
                  </div>
                  
                  <button 
                    onClick={() => onDelete(entry.id)}
                    className="ml-3 text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity p-1 absolute top-2 right-2"
                    title="刪除"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default EntryList;