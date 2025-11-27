import React, { useState } from 'react';
import { Sparkles, ArrowRight, Loader2 } from 'lucide-react';
import { parseTimesheetEntry } from '../services/geminiService';
import { SmartParseResult, LoadingState } from '../types';

interface SmartEntryProps {
  onParse: (data: SmartParseResult) => void;
}

const SmartEntry: React.FC<SmartEntryProps> = ({ onParse }) => {
  const [input, setInput] = useState('');
  const [status, setStatus] = useState<LoadingState>(LoadingState.IDLE);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSmartSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    setStatus(LoadingState.LOADING);
    setErrorMsg(null);

    try {
      const result = await parseTimesheetEntry(input);
      onParse(result);
      setStatus(LoadingState.SUCCESS);
      setTimeout(() => setStatus(LoadingState.IDLE), 2000);
    } catch (error) {
      console.error(error);
      setStatus(LoadingState.ERROR);
      setErrorMsg("無法解析內容，請稍後再試或手動填寫。");
    }
  };

  return (
    <div className="bg-gradient-to-r from-yellow-50 to-amber-50 rounded-xl p-6 mb-8 border border-yellow-100 shadow-sm">
      <div className="flex items-center gap-2 mb-3 text-amber-900 font-medium">
        <Sparkles className="w-5 h-5 text-amber-600" />
        <span>AI 智慧填寫 (包含效益分析)</span>
      </div>
      <p className="text-sm text-amber-800/80 mb-4">
        試試看：「今天早上 9 點到 10 點用 ChatGPT 寫 Excel 巨集，以前要花 3 小時，現在只要 1 小時，每個月會做 4 次。」
      </p>
      
      <form onSubmit={handleSmartSubmit} className="relative">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="描述您的工作、使用的工具以及節省的時間..."
          className="w-full p-4 pr-14 rounded-lg border border-yellow-200 focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none resize-none h-24 text-gray-700 bg-white placeholder:text-gray-400"
        />
        <button
          type="button"
          onClick={handleSmartSubmit}
          disabled={status === LoadingState.LOADING || !input.trim()}
          className="absolute bottom-3 right-3 p-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {status === LoadingState.LOADING ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <ArrowRight className="w-5 h-5" />
          )}
        </button>
      </form>
      {errorMsg && (
        <p className="mt-2 text-sm text-red-600">{errorMsg}</p>
      )}
    </div>
  );
};

export default SmartEntry;