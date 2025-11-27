export interface WorkEntry {
  id: string;
  createdAt: number; // For sorting and "Fill Time"

  // Personal Info (集團同仁資訊)
  company: string;
  department: string;
  jobTitle: string;
  name: string;

  // Project Info (工作項目)
  projectName: string;
  
  // Time & Date (時間資訊)
  date: string;       // YYYY-MM-DD
  dayOfWeek?: string; // Auto-calculated
  startTime: string;  // HH:mm
  endTime: string;    // HH:mm
  duration: string;   // Auto-calculated string (e.g. "2.5")
  
  // Content (內容)
  description: string;

  // AI & Efficiency (效益分析 - Yellow columns)
  toolsUsed: string;         // 使用工具
  aiPurpose: string;         // AI工具使用目的
  timeBefore: number;        // 導入前時長 (小時)
  timeAfter: number;         // 導入後時長 (小時)
  frequencyPerMonth: number; // 每月作業次數
  
  // Calculated Metrics (Auto-generated for CSV)
  timeReductionPct?: string; // 時間縮短百分比
  monthlySavedTime?: number; // 每月節省時間
}

export interface SmartParseResult {
  // Relaxed type to allow partial AI returns
  projectName?: string;
  date?: string;
  startTime?: string;
  endTime?: string;
  description?: string;
  toolsUsed?: string;
  aiPurpose?: string;
  timeBefore?: number;
  timeAfter?: number;
  frequencyPerMonth?: number;
}

export enum LoadingState {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}