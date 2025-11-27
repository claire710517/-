import React, { useEffect, useState } from 'react';
import { Calendar, Clock, Briefcase, User, Zap, Save, RotateCcw } from 'lucide-react';
import { WorkEntry, SmartParseResult } from '../types';

interface TimesheetFormProps {
  initialData: SmartParseResult | null;
  onSubmit: (data: Omit<WorkEntry, 'id' | 'createdAt' | 'dayOfWeek' | 'duration' | 'timeReductionPct' | 'monthlySavedTime'>) => void;
  onClearInitialData: () => void;
}

// 選單選項定義
const DEPARTMENTS = ["行政後勤事業部", "訂單組", "財會行政部", "總務處"];
const JOB_TITLES = ["主任", "協理", "副理", "專員", "資深專員"];
const PROJECT_NAMES = [
  "AI其他語言模型",
  "AI其他應用",
  "AI學習研究",
  "ChatGPT",
  "例行工作"
];
const AI_TOOLS = [
  "ChatGPT", "Deepseek", "Gamma", "Gemini", "notebooklm", 
  "VBA", "Google AI", "pdf candy", "BI應用", "其它"
];
const AI_PURPOSES = [
  "各項資訊查詢", "文件生成/優化", "AI助理", "對話與客服", "簡報製作",
  "會議記錄", "商模試算", "圖像生成", "翻譯", "BI開發研究",
  "VBA自動化", "BI報表建置", "GPT輔助開發", "BI報表運用", "其它"
];

// 員工名單與對應資訊
const EMPLOYEES = [
  { label: "呂盈萱claire.lu(財務)", name: "呂盈萱", id: "claire.lu", deptHint: "財會行政部" },
  { label: "陳唯豪kane.chen", name: "陳唯豪", id: "kane.chen", deptHint: "" },
  { label: "曾琬莉lily.tseng(財務)", name: "曾琬莉", id: "lily.tseng", deptHint: "財會行政部" },
  { label: "楊忠盛josh.yang", name: "楊忠盛", id: "josh.yang", deptHint: "" },
  { label: "鄧雅丹daisy.teng(財務)", name: "鄧雅丹", id: "daisy.teng", deptHint: "財會行政部" },
  { label: "鄭致娟judith.cheng(財務)", name: "鄭致娟", id: "judith.cheng", deptHint: "財會行政部" },
  { label: "羅苓蓁natalie.luo", name: "羅苓蓁", id: "natalie.luo", deptHint: "" },
  { label: "柯宜君vicky.ko", name: "柯宜君", id: "vicky.ko", deptHint: "" },
  { label: "王婕伊emma.wang", name: "王婕伊", id: "emma.wang", deptHint: "" }
];

const TimesheetForm: React.FC<TimesheetFormProps> = ({ initialData, onSubmit, onClearInitialData }) => {
  const [formData, setFormData] = useState<Omit<WorkEntry, 'id' | 'createdAt' | 'dayOfWeek' | 'duration' | 'timeReductionPct' | 'monthlySavedTime'>>({
    company: '自然美生物科技股份有限公司', // 固定值
    department: '',
    jobTitle: '',
    name: '',
    projectName: '',
    date: new Date().toISOString().split('T')[0],
    startTime: '09:00',
    endTime: '10:00',
    description: '',
    toolsUsed: '', // 將對應下拉選單
    aiPurpose: '', // 將對應下拉選單
    timeBefore: 0,
    timeAfter: 0,
    frequencyPerMonth: 1
  });

  // Load user profile from local storage, but enforce Company fixed value
  useEffect(() => {
    const savedProfile = localStorage.getItem('zenTime_profile');
    if (savedProfile) {
      const parsed = JSON.parse(savedProfile);
      // Filter out email if it exists in old storage
      const { email, ...restProfile } = parsed; 
      setFormData(prev => ({
        ...prev,
        ...restProfile,
        company: '自然美生物科技股份有限公司' // 確保公司名稱不被覆蓋
      }));
    }
  }, []);

  // Update form when AI parsing result comes in
  useEffect(() => {
    if (initialData) {
      setFormData(prev => ({
        ...prev,
        projectName: initialData.projectName || prev.projectName,
        date: initialData.date || prev.date,
        startTime: initialData.startTime || prev.startTime,
        endTime: initialData.endTime || prev.endTime,
        description: initialData.description || prev.description,
        // For tools/purpose, AI might return text that exactly matches our options or not.
        // We set it regardless; if it doesn't match a select option, user might need to adjust.
        toolsUsed: initialData.toolsUsed || prev.toolsUsed,
        aiPurpose: initialData.aiPurpose || prev.aiPurpose,
        timeBefore: initialData.timeBefore || prev.timeBefore,
        timeAfter: initialData.timeAfter || prev.timeAfter,
        frequencyPerMonth: initialData.frequencyPerMonth || prev.frequencyPerMonth,
      }));
    }
  }, [initialData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? parseFloat(value) || 0 : value
    }));
  };

  // 專門處理姓名變更，連動部門
  const handleNameChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedLabel = e.target.value;
    const employee = EMPLOYEES.find(emp => emp.label === selectedLabel);

    if (employee) {
      setFormData(prev => ({
        ...prev,
        name: employee.name, // 儲存中文姓名
        department: employee.deptHint && DEPARTMENTS.includes(employee.deptHint) ? employee.deptHint : prev.department
      }));
    } else {
       setFormData(prev => ({
        ...prev,
        name: selectedLabel // Fallback
      }));
    }
  };

  // 為了讓 Select 顯示正確的 Label (因為 formData.name 只存中文名)，我們需要反向查找
  const currentEmployeeLabel = EMPLOYEES.find(emp => emp.name === formData.name)?.label || "";

  // 計算持續時間顯示
  const calculateDisplayDuration = () => {
    if (!formData.startTime || !formData.endTime) return "0.0";
    const [h1, m1] = formData.startTime.split(':').map(Number);
    const [h2, m2] = formData.endTime.split(':').map(Number);
    // 計算差異 (分鐘)
    const diff = (h2 * 60 + m2) - (h1 * 60 + m1);
    // 轉換為小時，保留一位小數
    return (diff / 60).toFixed(1);
  };

  // 計算時間縮短百分比顯示
  const calculateReductionPct = () => {
    const before = parseFloat(formData.timeBefore as any) || 0;
    const after = parseFloat(formData.timeAfter as any) || 0;

    if (before <= 0) return "0.0%";

    const saved = before - after;
    const pct = (saved / before) * 100;
    // 限制在合理範圍顯示，例如不低於0%
    return `${Math.max(0, pct).toFixed(1)}%`;
  };

  // 計算每月節省時間顯示
  const calculateMonthlySaved = () => {
    const before = parseFloat(formData.timeBefore as any) || 0;
    const after = parseFloat(formData.timeAfter as any) || 0;
    const freq = parseFloat(formData.frequencyPerMonth as any) || 0;
    
    // 如果沒有填寫導入前時間，則不計算節省時間 (避免負數或無意義的計算)
    if (before <= 0) return "0.0";
    
    const saved = (before - after) * freq;
    // 如果計算結果小於 0，顯示 0
    return Math.max(0, saved).toFixed(1);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Save personal info to LocalStorage (excluding task specific data)
    const profileToSave = {
      department: formData.department,
      jobTitle: formData.jobTitle,
      name: formData.name
    };
    localStorage.setItem('zenTime_profile', JSON.stringify(profileToSave));

    onSubmit(formData);
    
    // Reset only task-specific fields
    setFormData(prev => ({
      ...prev,
      projectName: '',
      description: '',
      timeBefore: 0,
      timeAfter: 0,
      // Keep other fields like dates for convenience? 
      // Let's reset times but keep date
    }));
    onClearInitialData();
  };

  const resetForm = () => {
     setFormData(prev => ({
        ...prev,
        projectName: '',
        description: '',
        toolsUsed: '',
        aiPurpose: '',
        timeBefore: 0,
        timeAfter: 0,
        frequencyPerMonth: 1
     }));
     onClearInitialData();
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      {/* 1. 集團同仁資訊 (Personal Info) */}
      <div className="bg-gray-50 px-6 py-4 border-b border-gray-100 flex items-center gap-2">
        <User className="w-5 h-5 text-gray-500" />
        <h3 className="font-semibold text-gray-700">集團同仁資訊</h3>
      </div>
      <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2">
           <label className="block text-sm font-medium text-gray-700 mb-1">所屬公司 (固定)</label>
           <input
             type="text"
             name="company"
             value={formData.company}
             readOnly
             disabled
             className="w-full p-2.5 bg-gray-100 border border-gray-200 rounded-lg text-gray-500 cursor-not-allowed"
           />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">姓名</label>
          <select
            name="name"
            value={currentEmployeeLabel || (formData.name ? undefined : "")} // 如果沒有對應的 label 但有值 (手動輸入的情況?) 讓它顯示空白或保留
            onChange={handleNameChange}
            required
            className="w-full p-2.5 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
          >
            <option value="">請選擇姓名</option>
            {EMPLOYEES.map(emp => (
                <option key={emp.label} value={emp.label}>{emp.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">所屬部門</label>
          <select
            name="department"
            value={formData.department}
            onChange={handleChange}
            required
            className="w-full p-2.5 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
          >
            <option value="">請選擇部門</option>
            {DEPARTMENTS.map(dept => (
                <option key={dept} value={dept}>{dept}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">職稱</label>
          <select
            name="jobTitle"
            value={formData.jobTitle}
            onChange={handleChange}
            required
            className="w-full p-2.5 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
          >
            <option value="">請選擇職稱</option>
            {JOB_TITLES.map(title => (
                <option key={title} value={title}>{title}</option>
            ))}
          </select>
        </div>
      </div>

      {/* 2. 工作項目 (Project Info) */}
      <div className="bg-gray-50 px-6 py-4 border-b border-gray-100 border-t flex items-center gap-2">
        <Briefcase className="w-5 h-5 text-gray-500" />
        <h3 className="font-semibold text-gray-700">工作項目內容</h3>
      </div>
      <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">工作項目名稱</label>
          <select
            name="projectName"
            value={formData.projectName}
            onChange={handleChange}
            required
            className="w-full p-2.5 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
          >
            <option value="">請選擇工作項目</option>
            {PROJECT_NAMES.map(name => (
                <option key={name} value={name}>{name}</option>
            ))}
          </select>
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">摘要說明</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            required
            rows={3}
            placeholder="請簡述工作內容與成果..."
            className="w-full p-2.5 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
          />
        </div>
      </div>

      {/* 3. 時間資訊 (Time) */}
      <div className="bg-gray-50 px-6 py-4 border-b border-gray-100 border-t flex items-center gap-2">
        <Clock className="w-5 h-5 text-gray-500" />
        <h3 className="font-semibold text-gray-700">作業時間</h3>
      </div>
      <div className="p-6 grid grid-cols-1 md:grid-cols-4 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">日期</label>
          <div className="relative">
            <Calendar className="absolute left-3 top-2.5 w-5 h-5 text-gray-400" />
            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              required
              className="w-full pl-10 p-2.5 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">開始時間</label>
          <input
            type="time"
            name="startTime"
            value={formData.startTime}
            onChange={handleChange}
            required
            className="w-full p-2.5 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">結束時間</label>
          <input
            type="time"
            name="endTime"
            value={formData.endTime}
            onChange={handleChange}
            required
            className="w-full p-2.5 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
          />
        </div>
        <div>
           <label className="block text-sm font-medium text-gray-700 mb-1">持續時間 (小時)</label>
           <input
             type="text"
             value={calculateDisplayDuration()}
             readOnly
             disabled
             className="w-full p-2.5 bg-gray-100 border border-gray-200 rounded-lg text-gray-500 font-medium text-center"
           />
        </div>
      </div>

      {/* 4. 效益分析 (Efficiency) */}
      <div className="bg-yellow-50/50 px-6 py-4 border-b border-yellow-100 border-t flex items-center gap-2">
        <Zap className="w-5 h-5 text-amber-600" />
        <h3 className="font-semibold text-amber-900">AI 工具效益分析 (選填)</h3>
      </div>
      <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6 bg-yellow-50/10">
        <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">使用工具</label>
            <select
                name="toolsUsed"
                value={formData.toolsUsed}
                onChange={handleChange}
                className="w-full p-2.5 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none"
            >
                <option value="">無 / 請選擇</option>
                {AI_TOOLS.map(tool => (
                    <option key={tool} value={tool}>{tool}</option>
                ))}
            </select>
        </div>
        <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">AI工具使用目的</label>
            <select
                name="aiPurpose"
                value={formData.aiPurpose}
                onChange={handleChange}
                className="w-full p-2.5 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none"
            >
                <option value="">無 / 請選擇</option>
                {AI_PURPOSES.map(purpose => (
                    <option key={purpose} value={purpose}>{purpose}</option>
                ))}
            </select>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">導入前時長 (小時)</label>
                <input
                    type="number"
                    step="0.1"
                    name="timeBefore"
                    value={formData.timeBefore}
                    onChange={handleChange}
                    className="w-full p-2.5 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none"
                />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">導入後時長 (小時)</label>
                <input
                    type="number"
                    step="0.1"
                    name="timeAfter"
                    value={formData.timeAfter}
                    onChange={handleChange}
                    className="w-full p-2.5 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none"
                />
            </div>
        </div>
        
         <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:col-span-2">
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">每月作業次數</label>
                <input
                    type="number"
                    name="frequencyPerMonth"
                    value={formData.frequencyPerMonth}
                    onChange={handleChange}
                    min="1"
                    className="w-full p-2.5 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none"
                />
            </div>
            <div>
                 <label className="block text-sm font-medium text-gray-700 mb-1">時間縮短百分比</label>
                 <input
                     type="text"
                     value={calculateReductionPct()}
                     readOnly
                     disabled
                     className="w-full p-2.5 bg-green-50 border border-green-200 rounded-lg text-green-700 font-medium text-center"
                 />
            </div>
            <div>
                 <label className="block text-sm font-medium text-gray-700 mb-1">每月節省時間 (小時)</label>
                 <input
                     type="text"
                     value={calculateMonthlySaved()}
                     readOnly
                     disabled
                     className="w-full p-2.5 bg-amber-50 border border-amber-200 rounded-lg text-amber-700 font-medium text-center"
                 />
            </div>
        </div>
      </div>

      {/* Footer */}
      <div className="bg-gray-50 px-6 py-4 flex items-center justify-between">
         <button
          type="button"
          onClick={resetForm}
          className="flex items-center gap-2 text-gray-500 hover:text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
          <span>清除重填</span>
        </button>
        <button
          type="submit"
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-lg shadow-sm transition-colors font-medium"
        >
          <Save className="w-4 h-4" />
          <span>儲存紀錄</span>
        </button>
      </div>
    </form>
  );
};

export default TimesheetForm;