import React, { useState, useRef } from 'react';
import {
  Upload, FileText, Send, ShieldAlert,
  Activity, CheckCircle2, AlertTriangle,
  User, FileSearch, Menu, X, Stethoscope,
  ChevronRight, Mic, Filter, Calendar,
  CreditCard, Smartphone, LogOut, Download,
  Camera, PlayCircle, Grid, List,
  Eye, Printer, Share2, Copy, ZoomIn, ZoomOut, FileJson,
  ToggleLeft
} from 'lucide-react';
import { create } from 'zustand';

// --- 0. CONSTANTS & MOCKS ---

const DOC_TYPES = [
  "Анализ крови/мочи", "Инструментальное обследование (МРТ, КТ, Рентген)",
  "Консультация врача-специалиста", "Выписной эпикриз (госпитализация)",
  "Дневной стационар", "Справка", "Рецепт", "Выписка форма 027/у",
  "Больничный лист", "Справка по болезни", "Выписка из ПНД",
  "Выписка из КВД", "Другое"
];

const AUTH_PROVIDERS = [
  { name: 'Google', color: 'bg-red-50 text-red-600 border-red-200' },
  { name: 'Apple ID', color: 'bg-slate-50 text-slate-800 border-slate-200' },
  { name: 'Яндекс ID', color: 'bg-yellow-50 text-yellow-700 border-yellow-200' },
  { name: 'VK ID', color: 'bg-blue-50 text-blue-600 border-blue-200' },
  { name: 'Mail.ru', color: 'bg-indigo-50 text-indigo-600 border-indigo-200' }
];

// --- 1. STORE (ZUSTAND) ---

const useAppStore = create((set) => ({
  isAuthenticated: false, // Toggle to false to see Auth Screen
  activeTab: 'dashboard',
  setActiveTab: (tab) => set({ activeTab: tab }),

  userProfile: {
    name: 'Иванов Иван',
    email: 'ivanov@example.com',
    subscription: 'monthly', // Default Premium for requested behavior
    telegramConnected: false
  },

  documents: [],
  // Добавление документа с автоматической конвертацией в JPEG (имитация)
  addDocument: (doc) => set((state) => ({
    documents: [...state.documents, { ...doc, format: 'JPEG', processed: false }]
  })),

  updateDocumentAnalysis: (id, analysis) => set((state) => ({
    documents: state.documents.map(d => d.id === id ? { ...d, analysis, processed: true } : d)
  })),

  chatHistory: [
    { role: 'assistant', content: 'Приветствую. Я ваш ИИ-куратор. Надиктуйте или напишите жалобы, чтобы я составил план обследования.' }
  ],
  addMessage: (msg) => set((state) => ({ chatHistory: [...state.chatHistory, msg] })),

  actionPlan: [
    { id: 1, title: 'Сделать МРТ поясничного отдела', status: 'pending', priority: 'high', reason: 'Жалобы на боли в спине' },
    { id: 2, title: 'Консультация невролога', status: 'pending', priority: 'medium', reason: 'Для подтверждения ст. 66' }
  ],
  updatePlan: (newItems) => set((state) => ({ actionPlan: [...state.actionPlan, ...newItems] })),

  login: () => set({ isAuthenticated: true }),
  logout: () => set({ isAuthenticated: false, activeTab: 'dashboard' }),
  setSubscription: (plan) => set((state) => ({ userProfile: { ...state.userProfile, subscription: plan } }))
}));

// --- 2. SERVICES (MOCK AI) ---


const mockAIAnalyzeDoc = (doc) => {
  // Имитация анализа конкретного документа
  const name = doc.name.toLowerCase();
  const isScoliosis = name.includes('рентген');
  const isFlatFeet = name.includes('стоп');
  const isColonoscopy = name.includes('колоноскопия') || name.includes('эндоскопия');

  if (isScoliosis) {
    return {
      summary: "Обнаружен сколиоз 2 степени (15 градусов).",
      category: "Б-4",
      advice: "Угол пограничный (11-17°). Для категории В нужно доказать нарушение функций или переделать снимок стоя.",
      riskLevel: "medium"
    };
  }
  if (isFlatFeet) {
    return {
      summary: "Продольное плоскостопие 3 степени (156 градусов).",
      category: "В",
      advice: "Отличный результат. Угол > 155° является основанием для освобождения по ст. 68.",
      riskLevel: "low" // Low risk of draft
    };
  }
  if (isColonoscopy) {
    return {
      summary: "Инструментальное обследование кишечника. Патологий не выявлено (Норма).",
      category: "А",
      advice: "Данное обследование исключает болезнь Крона и НЯК. Сохраните для гастроэнтеролога.",
      riskLevel: "high"
    };
  }
  return {
    summary: "Документ обработан. Патологий для списания пока не выявлено.",
    category: "А/Б",
    advice: "Сохраните для истории болезни. Продолжайте поиск.",
    riskLevel: "high"
  };
};



// --- 3. COMPONENTS ---

// 3.0 MODALS (PREVIEW & TRANSCRIPT)

const DocumentPreviewModal = ({ doc, onClose }) => {
  const [zoom, setZoom] = useState(100);

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head><title>${doc.name}</title></head>
        <body style="margin:0; display:flex; justify-content:center;">
           <img src="https://via.placeholder.com/600x800?text=${encodeURIComponent(doc.name)}" style="max-width:100%;" />
        </body>
      </html>
    `);
    printWindow.document.close();
    setTimeout(() => printWindow.print(), 500);
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: doc.name,
          text: `Документ из MedEHR: ${doc.name}`,
          url: window.location.href
        });
      } catch (err) {
        console.log('Share cancelled');
      }
    } else {
      alert(`Отправка по Email/Telegram: Реализуется через API мессенджеров.\nID документа: ${doc.id}`);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div
        className="bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col relative"
        style={{ width: '70%', height: '70%' }}
        onMouseLeave={onClose} // Закрытие при уходе курсора
      >
        {/* Header */}
        <div className="bg-slate-900 text-white p-4 flex justify-between items-center shrink-0">
          <h3 className="font-bold truncate">{doc.name}</h3>
          <div className="flex gap-2">
            <button onClick={handlePrint} className="p-2 hover:bg-slate-700 rounded-lg" title="Печать"><Printer size={18} /></button>
            <button onClick={handleShare} className="p-2 hover:bg-slate-700 rounded-lg" title="Поделиться"><Share2 size={18} /></button>
            <div className="w-px bg-slate-700 mx-1"></div>
            <button onClick={onClose} className="p-2 hover:bg-red-600 rounded-lg"><X size={18} /></button>
          </div>
        </div>

        {/* Toolbar */}
        <div className="bg-slate-100 p-2 border-b border-slate-200 flex justify-center gap-4 shrink-0">
          <button onClick={() => setZoom(z => Math.max(50, z - 10))} className="flex items-center gap-1 px-3 py-1 bg-white rounded border text-sm hover:bg-slate-50"><ZoomOut size={14} /> -</button>
          <span className="text-sm font-mono py-1 w-12 text-center">{zoom}%</span>
          <button onClick={() => setZoom(z => Math.min(200, z + 10))} className="flex items-center gap-1 px-3 py-1 bg-white rounded border text-sm hover:bg-slate-50"><ZoomIn size={14} /> +</button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto bg-slate-200 flex items-center justify-center p-4">
          <div
            style={{ transform: `scale(${zoom / 100})`, transition: 'transform 0.2s' }}
            className="bg-white shadow-lg"
          >
            {/* Заглушка для превью, так как нет реальных файлов */}
            <div className="w-[500px] h-[700px] bg-white flex flex-col items-center justify-center text-slate-300 border">
              <FileText size={64} className="mb-4" />
              <p>Визуализация документа</p>
              <p className="text-xs mt-2 max-w-xs text-center text-slate-400">{doc.extractedText.substring(0, 100)}...</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const TranscriptModal = ({ doc, onClose }) => {
  const handleCopy = () => {
    // Fallback for iframe/restricted environments where navigator.clipboard might fail
    const textArea = document.createElement("textarea");
    textArea.value = doc.extractedText;

    // Avoid scrolling to bottom
    textArea.style.top = "0";
    textArea.style.left = "0";
    textArea.style.position = "fixed";

    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();

    try {
      const successful = document.execCommand('copy');
      const msg = successful ? 'Весь текст скопирован в буфер обмена' : 'Не удалось скопировать текст';
      alert(msg);
    } catch (err) {
      console.error('Fallback: Oops, unable to copy', err);
      alert('Ошибка при копировании');
    }

    document.body.removeChild(textArea);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div
        className="bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col relative"
        style={{ width: '70%', height: '70%' }}
      >
        {/* Header */}
        <div className="bg-slate-900 text-white p-4 flex justify-between items-center shrink-0">
          <div className="flex items-center gap-3">
            <FileJson size={20} className="text-blue-400" />
            <h3 className="font-bold">Транскрипт (Распознанный текст)</h3>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-red-600 rounded-lg"><X size={18} /></button>
        </div>

        {/* Toolbar */}
        <div className="bg-slate-50 p-3 border-b border-slate-200 flex justify-between items-center shrink-0">
          <span className="text-xs text-slate-500">Вы можете выделить и скопировать нужную часть текста</span>
          <button
            onClick={handleCopy}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium shadow-sm"
          >
            <Copy size={16} /> Копировать всё
          </button>
        </div>

        {/* Text Area */}
        <div className="flex-1 p-6 overflow-auto">
          <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 font-mono text-sm text-slate-700 whitespace-pre-wrap leading-relaxed select-text selection:bg-blue-200">
            {doc.extractedText}
          </div>
        </div>
      </div>
    </div>
  );
};

// 3.1 AUTH SCREEN
const AuthScreen = () => {
  const { login } = useAppStore();
  const [email, setEmail] = useState('');

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-xl border border-slate-100 p-8">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-blue-600 rounded-2xl mx-auto flex items-center justify-center mb-4 shadow-lg shadow-blue-600/20">
            <Activity className="text-white w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">MedEHR Military</h1>
          <p className="text-slate-500 mt-2">Единая цифровая история болезни<br />с ИИ-анализом для призывников</p>
        </div>

        <div className="space-y-3 mb-8">
          {AUTH_PROVIDERS.map((p) => (
            <button key={p.name} onClick={login} className={`w-full py-2.5 px-4 rounded-xl border flex items-center justify-center gap-2 font-medium transition-transform active:scale-95 ${p.color}`}>
              Войти через {p.name}
            </button>
          ))}
        </div>

        <div className="relative mb-6">
          <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-200"></div></div>
          <div className="relative flex justify-center text-sm"><span className="px-2 bg-white text-slate-500">Или через Email</span></div>
        </div>

        <form onSubmit={(e) => { e.preventDefault(); login(); }} className="space-y-4">
          <input
            type="email"
            placeholder="Ваша почта"
            value={email}
            onChange={e => setEmail(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
          />
          <button className="w-full bg-slate-900 text-white py-3 rounded-xl font-bold hover:bg-slate-800 transition-colors">
            Войти / Регистрация
          </button>
        </form>

        <p className="text-center text-xs text-slate-400 mt-6">
          Регистрируясь, вы принимаете условия обработки персональных данных.
        </p>
      </div>
    </div>
  );
};

// 3.2 SUBSCRIPTION MODAL
const SubscriptionBlock = () => {
  const { userProfile, setSubscription } = useAppStore();
  const [period, setPeriod] = useState('monthly');

  if (userProfile.subscription !== 'free') return null;

  return (
    <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-6 text-white shadow-xl mb-8 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-10 -mt-10 blur-2xl"></div>

      <div className="relative z-10">
        <h2 className="text-xl font-bold mb-2">Активируйте ИИ-анализ</h2>
        <p className="text-blue-100 mb-6 text-sm max-w-md">
          Получите доступ к авто-составлению плана обследований, расшифровке документов и прогнозу категории годности.
        </p>

        <div className="bg-white/10 p-1 rounded-xl inline-flex mb-6 backdrop-blur-sm">
          <button
            onClick={() => setPeriod('monthly')}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${period === 'monthly' ? 'bg-white text-blue-700 shadow-sm' : 'text-blue-100 hover:text-white'}`}
          >
            Ежемесячно
          </button>
          <button
            onClick={() => setPeriod('yearly')}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${period === 'yearly' ? 'bg-white text-blue-700 shadow-sm' : 'text-blue-100 hover:text-white'}`}
          >
            На год (-20%)
          </button>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-3xl font-bold">
            {period === 'monthly' ? '390 ₽' : '3900 ₽'}
            <span className="text-sm font-normal text-blue-200 opacity-75"> / {period === 'monthly' ? 'мес' : 'год'}</span>
          </div>
          <button
            onClick={() => setSubscription(period)}
            className="bg-white text-blue-700 px-6 py-2.5 rounded-xl font-bold hover:bg-blue-50 transition-colors flex items-center gap-2"
          >
            <CreditCard size={18} />
            Оплатить картой
          </button>
        </div>
        <p className="text-[10px] text-blue-200 mt-2 opacity-70">Безопасный платеж через ЮKassa / Тинькофф. Отмена в любой момент.</p>
      </div>
    </div>
  );
};

// 3.3 DOCUMENT UPLOADER & LIST
const DocumentsScreen = () => {
  const { documents, addDocument, updateDocumentAnalysis } = useAppStore();
  const [isUploading, setIsUploading] = useState(false);
  const [filterType, setFilterType] = useState('Все');
  const [sortOrder] = useState('newest');

  // State for Modals
  const [previewDoc, setPreviewDoc] = useState(null);
  const [transcriptDoc, setTranscriptDoc] = useState(null);

  const handleUpload = (e) => {
    setIsUploading(true);
    // Эмуляция загрузки и конвертации
    setTimeout(() => {
      const file = e.target.files?.[0] || { name: "Колоноскопия_отчет.jpg" };

      // --- ИСПРАВЛЕННАЯ ЛОГИКА ОПРЕДЕЛЕНИЯ ТИПА ---
      let detectedType = filterType === 'Все' ? 'Справка' : filterType;
      const lowerName = file.name.toLowerCase();

      if (
        lowerName.includes('колоноскопия') ||
        lowerName.includes('мрт') ||
        lowerName.includes('кт') ||
        lowerName.includes('рентген') ||
        lowerName.includes('узи') ||
        lowerName.includes('эндоскопия')
      ) {
        detectedType = "Инструментальное обследование (МРТ, КТ, Рентген)";
      } else if (lowerName.includes('кров') || lowerName.includes('моч') || lowerName.includes('анализ')) {
        detectedType = "Анализ крови/мочи";
      }
      // ---------------------------------------------

      const newDoc = {
        id: Date.now(),
        name: file.name,
        type: detectedType, // Используем определенный тип
        date: new Date().toISOString(),
        extractedText: "Это пример распознанного текста из документа.\n\nПРОТОКОЛ ИССЛЕДОВАНИЯ\nПациент: Иванов И.И.\nДата: " + new Date().toLocaleDateString() + "\nЗаключение: Патологий не выявлено, однако наблюдается...",
        preview: null // В реале тут base64 или URL
      };
      addDocument(newDoc);
      setIsUploading(false);
    }, 1500);
  };

  const runAI = (doc) => {
    // Эмуляция вызова API
    const analysis = mockAIAnalyzeDoc(doc);
    updateDocumentAnalysis(doc.id, analysis);
  };

  const handleQuickPrint = (doc) => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`<html><head><title>${doc.name}</title></head><body><h1>${doc.name}</h1><pre>${doc.extractedText}</pre></body></html>`);
    printWindow.document.close();
    printWindow.print();
  }

  const filteredDocs = documents
    .filter(d => filterType === 'Все' || d.type === filterType)
    .sort((a, b) => sortOrder === 'newest'
      ? new Date(b.date) - new Date(a.date)
      : new Date(a.date) - new Date(b.date)
    );

  return (
    <div className="p-4 pb-24 max-w-5xl mx-auto relative">
      {/* MODALS */}
      {previewDoc && <DocumentPreviewModal doc={previewDoc} onClose={() => setPreviewDoc(null)} />}
      {transcriptDoc && <TranscriptModal doc={transcriptDoc} onClose={() => setTranscriptDoc(null)} />}

      <div className="flex justify-between items-end mb-6">
        <h2 className="text-2xl font-bold text-slate-800">Мои документы</h2>
        <label className="bg-blue-600 text-white px-4 py-2 rounded-xl font-medium cursor-pointer hover:bg-blue-700 flex items-center gap-2 shadow-lg shadow-blue-600/20 active:scale-95 transition-transform">
          <Camera size={18} />
          <span>Скан / Фото</span>
          <input type="file" className="hidden" accept="image/*,.pdf" onChange={handleUpload} />
        </label>
      </div>

      {/* Фильтры */}
      <div className="flex gap-3 overflow-x-auto pb-4 mb-4 scrollbar-hide">
        <button
          onClick={() => setFilterType('Все')}
          className={`whitespace-nowrap px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${filterType === 'Все' ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}
        >
          Все
        </button>
        {DOC_TYPES.map(type => (
          <button
            key={type}
            onClick={() => setFilterType(type)}
            className={`whitespace-nowrap px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${filterType === type ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}
          >
            {type}
          </button>
        ))}
      </div>

      {/* Сетка документов */}
      {isUploading && (
        <div className="animate-pulse bg-white p-4 rounded-2xl border border-blue-100 mb-4 flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-100 rounded-lg"></div>
          <div className="flex-1 space-y-2">
            <div className="h-4 bg-slate-100 rounded w-3/4"></div>
            <div className="h-3 bg-slate-100 rounded w-1/2"></div>
          </div>
          <div className="text-xs text-blue-600 font-medium">Конвертация в JPEG...</div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredDocs.length === 0 && !isUploading && (
          <div className="col-span-full text-center py-12 text-slate-400 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
            <Upload className="mx-auto mb-3 opacity-50" size={32} />
            <p>Загрузите первый документ</p>
          </div>
        )}

        {filteredDocs.map(doc => (
          <div key={doc.id} className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow relative group">
            <div className="flex items-start justify-between mb-3">
              <div className="flex gap-3">
                <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center text-slate-400 font-bold text-xs">
                  JPG
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 text-sm line-clamp-1">{doc.name}</h3>
                  <p className="text-xs text-slate-500">{doc.type} • {new Date(doc.date).toLocaleDateString()}</p>
                </div>
              </div>
              <div className="text-[10px] px-2 py-1 bg-slate-100 rounded text-slate-500 font-medium">
                {doc.format}
              </div>
            </div>

            {/* NEW: Action Buttons Toolbar */}
            <div className="flex items-center gap-2 mb-3 pt-2 border-t border-slate-50">
              <button
                onClick={() => setPreviewDoc(doc)}
                className="p-2 bg-slate-50 text-slate-600 rounded-lg hover:bg-blue-50 hover:text-blue-600 transition-colors"
                title="Просмотр (Увеличение)"
              >
                <Eye size={18} />
              </button>
              <button
                onClick={() => setTranscriptDoc(doc)}
                className="p-2 bg-slate-50 text-slate-600 rounded-lg hover:bg-blue-50 hover:text-blue-600 transition-colors"
                title="Транскрипт (Текст)"
              >
                <FileText size={18} />
              </button>
              <button
                onClick={() => handleQuickPrint(doc)}
                className="p-2 bg-slate-50 text-slate-600 rounded-lg hover:bg-blue-50 hover:text-blue-600 transition-colors"
                title="Печать"
              >
                <Printer size={18} />
              </button>
            </div>

            {/* AI Result Block */}
            {doc.processed ? (
              <div className={`mt-3 p-3 rounded-xl text-sm ${doc.analysis.riskLevel === 'low' ? 'bg-green-50 text-green-800 border border-green-100' : 'bg-amber-50 text-amber-800 border border-amber-100'}`}>
                <div className="flex items-center gap-2 font-bold mb-1">
                  <Activity size={14} />
                  <span>Прогноз: {doc.analysis.category}</span>
                </div>
                <p className="text-xs opacity-90 mb-2">{doc.analysis.summary}</p>
                <p className="text-[10px] font-bold uppercase tracking-wide opacity-70">Совет:</p>
                <p className="text-xs">{doc.analysis.advice}</p>
              </div>
            ) : (
              <button
                onClick={() => runAI(doc)}
                className="w-full mt-2 py-2 bg-blue-50 text-blue-600 rounded-lg text-sm font-medium hover:bg-blue-100 transition-colors flex items-center justify-center gap-2"
              >
                <Activity size={16} />
                Запустить AI Анализ
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

const mockAIAnalyzeComplaint = (text, history = []) => {
  const t = text.toLowerCase();
  let response = "Принято. Добавил информацию в карту.";
  let newPlanItems = [];
  let followUp = null;

  // Helper to check if we already asked about something
  const alreadyAsked = (keyword) => history.some(msg => msg.role === 'assistant' && msg.content.toLowerCase().includes(keyword));

  // 1. Check for specific symptoms
  if (t.includes('спин') || t.includes('поясниц') || t.includes('боль в спине')) {
    if (alreadyAsked('мрт')) {
      response = "Понял, боль в спине подтверждена. Уточните, есть ли прострелы в ногу?";
    } else {
      response = "Жалобы на боли в спине могут указывать на остеохондроз, сколиоз или грыжи. Рекомендую сделать МРТ.";
      newPlanItems.push({
        id: Date.now(),
        title: 'МРТ позвоночника (все отделы)',
        status: 'pending',
        priority: 'high',
        reason: 'Жалобы на боли в спине'
      });
    }
  } else if (t.includes('голов') || t.includes('мигрен') || t.includes('круж')) {
    response = "Головные боли требуют внимания. Стоит проверить сосуды шеи и головного мозга.";
    newPlanItems.push({
      id: Date.now() + 1,
      title: 'УЗДГ сосудов шеи и головы',
      status: 'pending',
      priority: 'medium',
      reason: 'Частые головные боли'
    });
    newPlanItems.push({
      id: Date.now() + 2,
      title: 'Консультация невролога',
      status: 'pending',
      priority: 'high',
      reason: 'Исключение неврологических патологий'
    });
  } else if (t.includes('сердц') || t.includes('ритм') || t.includes('давлен')) {
    response = "Проблемы с давлением или ритмом — повод для СМАД и Холтера.";
    newPlanItems.push({
      id: Date.now() + 3,
      title: 'СМАД (Суточный мониторинг АД)',
      status: 'pending',
      priority: 'high',
      reason: 'Жалобы на давление/сердце'
    });
  } else if (t.includes('желуд') || t.includes('живот') || t.includes('тошн')) {
    response = "При болях в животе необходима гастроскопия (ФГДС).";
    newPlanItems.push({
      id: Date.now() + 4,
      title: 'ФГДС (Гастроскопия)',
      status: 'pending',
      priority: 'medium',
      reason: 'Жалобы на ЖКТ'
    });
  } else {
    // 2. Handle vague complaints with context
    if (t.length < 10 || t.includes('болит') || t.includes('плохо')) {
      if (alreadyAsked('где именно')) {
        response = "Я все еще не совсем понял. Пожалуйста, покажите пальцем, где болит, или скажите орган (например, 'голова', 'спина').";
        followUp = "Назовите конкретное место боли.";
      } else {
        response = "Опишите подробнее: где именно болит? Как часто? Есть ли температура?";
        followUp = "Уточните характер боли (острая, ноющая) и локализацию.";
      }
    } else {
      response = "Зафиксировал жалобу. Пока не вижу прямых показаний к конкретным обследованиям, но сохраним это в анамнезе.";
    }
  }

  return { response, newPlanItems, followUp };
};

// --- 3. COMPONENTS ---

// ... (Modals omitted for brevity) ...

// 3.4 CHAT & ANAMNESIS
const ChatScreen = () => {
  const { chatHistory, addMessage, updatePlan } = useAppStore();
  const [input, setInput] = useState('');
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);
  const silenceTimerRef = useRef(null);

  // Initialize Speech Recognition
  React.useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true; // Continuous to handle pauses manually
      recognitionRef.current.lang = 'ru-RU';
      recognitionRef.current.interimResults = true; // Show interim results

      recognitionRef.current.onstart = () => {
        setIsListening(true);
        setPermissionDenied(false);
      };

      recognitionRef.current.onresult = (event) => {
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          }
        }

        if (finalTranscript) {
          setInput(prev => prev + ' ' + finalTranscript);
        }

        // Reset silence timer on any result
        clearTimeout(silenceTimerRef.current);
        silenceTimerRef.current = setTimeout(() => {
          if (isListening) {
            stopListeningAndSend();
          }
        }, 2500); // 2.5 seconds silence -> auto send
      };

      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error', event.error);
        setIsListening(false);
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setPermissionDenied(true);
        }
      };

      recognitionRef.current.onend = () => {
        // If it stopped but we didn't manually stop it (e.g. silence), update state
        if (isListening) {
          setIsListening(false);
        }
      };
    } else {
      console.warn('Speech Recognition API not supported in this browser.');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const stopListeningAndSend = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setIsListening(false);
    clearTimeout(silenceTimerRef.current);

    // Small delay to ensure state is updated before sending
    setTimeout(() => {
      sendWithCurrentInput();
    }, 500);
  };

  const toggleMic = (e) => {
    // Prevent double firing on touch devices
    if (e && e.type === 'touchstart') {
      e.preventDefault();
    }



    if (!recognitionRef.current) {
      alert('Ваш браузер не поддерживает голосовой ввод (попробуйте Chrome/Safari).');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
      clearTimeout(silenceTimerRef.current);
    } else {
      try {
        recognitionRef.current.start();
        setIsListening(true);
        setPermissionDenied(false);
      } catch (err) {
        console.error("Failed to start recognition:", err);
        // If already started, stop it
        recognitionRef.current.stop();
        setIsListening(false);
      }
    }
  };

  // Helper to access latest input state
  const inputRef = useRef(input);
  React.useEffect(() => { inputRef.current = input; }, [input]);

  const sendWithCurrentInput = () => {
    const textToSend = inputRef.current;
    if (!textToSend || !textToSend.trim()) return;

    addMessage({ role: 'user', content: textToSend });
    setInput('');

    // AI Simulation
    setTimeout(() => {
      const { response, newPlanItems, followUp } = mockAIAnalyzeComplaint(textToSend, chatHistory);
      addMessage({ role: 'assistant', content: response });

      if (followUp) {
        setTimeout(() => {
          addMessage({ role: 'assistant', content: `❓ ${followUp}` });
        }, 1000);
      }

      if (newPlanItems.length > 0) {
        updatePlan(newPlanItems);
      }
    }, 800);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendWithCurrentInput();
    }
  };

  React.useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  return (
    <div className="flex flex-col h-full bg-white max-w-5xl mx-auto shadow-sm relative">
      <div className="p-4 border-b flex items-center justify-between bg-slate-50 shrink-0">
        <div>
          <h2 className="font-bold text-slate-800">ИИ-Интервьюер</h2>
          <p className="text-xs text-slate-500">Анализ жалоб и корректировка плана</p>
        </div>
        <div className="w-8 h-8 bg-green-100 text-green-600 rounded-full flex items-center justify-center">
          <Activity size={16} />
        </div>
      </div>

      {/* Chat History */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50 pb-32 md:pb-4">
        {chatHistory.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] p-4 rounded-2xl text-sm shadow-sm whitespace-pre-wrap ${msg.role === 'user' ? 'bg-blue-600 text-white rounded-br-none' : 'bg-white text-slate-700 border border-slate-100 rounded-bl-none'
              }`}>
              {msg.content}
            </div>
          </div>
        ))}
        {isListening && (
          <div className="flex justify-start">
            <div className="bg-red-50 text-red-600 p-3 rounded-2xl rounded-bl-none text-sm flex items-center gap-2 animate-pulse border border-red-100">
              <div className="w-2 h-2 bg-red-500 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-red-500 rounded-full animate-bounce delay-75"></div>
              <div className="w-2 h-2 bg-red-500 rounded-full animate-bounce delay-150"></div>
              <span>Слушаю...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 border-t bg-white absolute bottom-0 w-full md:relative md:bottom-auto z-10 pb-20 md:pb-4">
        {permissionDenied && (
          <div className="mb-2 p-2 bg-red-50 border border-red-100 rounded-lg flex items-center justify-between">
            <span className="text-xs text-red-600 font-medium">Нет доступа к микрофону</span>
            <button
              onClick={() => alert('iOS: Настройки > Safari > Микрофон\nAndroid: Настройки сайта > Разрешения')}
              className="text-xs bg-white border border-red-200 text-red-600 px-2 py-1 rounded shadow-sm"
            >
              Как включить?
            </button>
          </div>
        )}
        <div className="flex gap-2 items-end">
          <button
            onTouchStart={toggleMic}
            onClick={toggleMic}
            className={`p-3 rounded-xl transition-all shrink-0 ${isListening ? 'bg-red-100 text-red-600 animate-pulse ring-2 ring-red-400 shadow-lg shadow-red-500/20' : permissionDenied ? 'bg-red-50 text-red-400' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
            title={permissionDenied ? "Нет доступа" : "Голосовой ввод"}
          >
            {permissionDenied ? <ShieldAlert size={20} /> : <Mic size={20} />}
          </button>
          <div className="flex-1 bg-slate-100 rounded-xl p-2">
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Опишите жалобы (текст или голос)..."
              className="w-full bg-transparent border-none focus:ring-0 text-sm resize-none h-10 max-h-24"
              rows={1}
            />
          </div>
          <button onClick={sendWithCurrentInput} className="bg-blue-600 text-white p-3 rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-600/20 shrink-0">
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

// 3.5 PLAN & DASHBOARD
const PlanScreen = () => {
  const { actionPlan } = useAppStore();

  return (
    <div className="p-4 pb-24 max-w-5xl mx-auto">
      <SubscriptionBlock />

      <h2 className="text-2xl font-bold text-slate-800 mb-2">План поиска непризывного диагноза</h2>
      <p className="text-sm text-slate-500 mb-6">Составлен ИИ на основе ваших документов и жалоб.</p>

      <div className="space-y-3">
        {actionPlan.length === 0 ? (
          <div className="p-6 bg-white border border-dashed border-slate-300 rounded-2xl text-center text-slate-400">
            <p>План пока пуст. Загрузите документы или опишите жалобы.</p>
          </div>
        ) : (
          actionPlan.map(item => (
            <div key={item.id} className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex gap-4 items-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${item.priority === 'high' ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'
                }`}>
                {item.status === 'done' ? <CheckCircle2 size={20} /> : <Calendar size={20} />}
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-slate-800 text-sm">{item.title}</h3>
                <p className="text-xs text-slate-500 mt-0.5">{item.reason}</p>
              </div>
              <div className="text-xs font-medium px-2 py-1 rounded bg-slate-100 text-slate-600">
                {item.priority === 'high' ? 'Важно' : 'План'}
              </div>
            </div>
          ))
        )}
      </div>

      <div className="mt-6 p-4 bg-indigo-50 rounded-xl border border-indigo-100">
        <h3 className="font-bold text-indigo-900 text-sm mb-2">Полный спектр обследований</h3>
        <p className="text-xs text-indigo-700 leading-relaxed">
          Если текущий план не даст результатов, система предложит расширенный чек-лист (Эндокринолог, Гастроэнтеролог, Дерматолог) для исключения скрытых патологий.
        </p>
      </div>
    </div>
  );
};

// 3.6 PROFILE
const ProfileScreen = () => {
  const { userProfile, logout, setSubscription } = useAppStore();

  return (
    <div className="p-4 max-w-5xl mx-auto">
      <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm mb-4 flex items-center gap-4">
        <div className="w-16 h-16 bg-slate-200 rounded-full flex items-center justify-center text-slate-400">
          <User size={32} />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-800">{userProfile.name}</h2>
          <p className="text-sm text-slate-500">{userProfile.email}</p>
          <span className="inline-block mt-2 px-2 py-0.5 bg-green-100 text-green-700 text-[10px] font-bold rounded uppercase">
            {userProfile.subscription === 'free' ? 'Базовый тариф' : 'Premium Активен'}
          </span>
        </div>
      </div>

      <div className="space-y-2">
        <button className="w-full bg-white p-4 rounded-2xl border border-slate-100 flex items-center justify-between hover:bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-50 text-blue-500 rounded-lg flex items-center justify-center"><Smartphone size={18} /></div>
            <span className="font-medium text-slate-700">Подключить Telegram Бота</span>
          </div>
          <ChevronRight size={16} className="text-slate-300" />
        </button>

        <button className="w-full bg-white p-4 rounded-2xl border border-slate-100 flex items-center justify-between hover:bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-50 text-indigo-500 rounded-lg flex items-center justify-center"><CreditCard size={18} /></div>
            <span className="font-medium text-slate-700">Управление подпиской</span>
          </div>
          <ChevronRight size={16} className="text-slate-300" />
        </button>

        {/* DEBUG BUTTON FOR TOGGLING SUBSCRIPTION */}
        <button
          onClick={() => setSubscription(userProfile.subscription === 'free' ? 'monthly' : 'free')}
          className="w-full bg-white p-4 rounded-2xl border border-dashed border-slate-300 flex items-center justify-between hover:bg-slate-50 text-slate-500"
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-slate-100 text-slate-500 rounded-lg flex items-center justify-center"><ToggleLeft size={18} /></div>
            <span className="font-medium">Переключить тариф (Debug)</span>
          </div>
        </button>

        <button onClick={logout} className="w-full bg-red-50 p-4 rounded-2xl border border-red-100 flex items-center justify-between mt-6 text-red-600">
          <div className="flex items-center gap-3">
            <LogOut size={18} />
            <span className="font-medium">Выйти из аккаунта</span>
          </div>
        </button>
      </div>
    </div>
  );
};

// --- 4. MAIN NAV & LAYOUT ---

export default function App() {
  const { isAuthenticated, activeTab, setActiveTab } = useAppStore();

  if (!isAuthenticated) return <AuthScreen />;

  const NavBtn = ({ id, icon: Icon, label }) => (
    <button
      onClick={() => setActiveTab(id)}
      className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-colors ${activeTab === id ? 'text-blue-600 bg-blue-50' : 'text-slate-400 hover:bg-slate-50'}`}
    >
      <Icon size={24} className={activeTab === id ? 'fill-current' : ''} />
      <span className="text-[10px] font-medium">{label}</span>
    </button>
  );

  return (
    <div className="flex flex-col h-screen bg-slate-50 text-slate-900 font-sans selection:bg-blue-200 overflow-hidden">
      {/* Desktop Sidebar (Hidden on Mobile) */}
      <div className="hidden md:flex w-64 flex-col border-r border-slate-200 bg-white fixed h-full z-20">
        <div className="p-6 flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white"><Activity size={18} /></div>
          <span className="font-bold text-xl">MedEHR</span>
        </div>
        <nav className="flex-1 px-4 space-y-2">
          {[
            { id: 'dashboard', icon: Grid, label: 'План действий' },
            { id: 'docs', icon: FileText, label: 'Документы' },
            { id: 'chat', icon: Mic, label: 'Интервьюер' },
            { id: 'profile', icon: User, label: 'Профиль' },
          ].map(item => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${activeTab === item.id ? 'bg-slate-900 text-white shadow-lg shadow-slate-900/20' : 'text-slate-500 hover:bg-slate-50'}`}
            >
              <item.icon size={20} />
              {item.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Main Content */}
      <main className="flex-1 h-full overflow-hidden md:pl-64 relative">
        <div className="h-full overflow-auto scroll-smooth">
          {activeTab === 'dashboard' && <PlanScreen />}
          {activeTab === 'docs' && <DocumentsScreen />}
          {activeTab === 'chat' && <ChatScreen />}
          {activeTab === 'profile' && <ProfileScreen />}
        </div>
      </main>

      {/* Mobile Bottom Nav */}
      <div className="md:hidden bg-white border-t border-slate-200 px-4 py-2 pb-safe flex justify-between items-center fixed bottom-0 w-full z-50 shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
        <NavBtn id="dashboard" icon={Grid} label="План" />
        <NavBtn id="docs" icon={FileText} label="Документы" />
        <div className="relative -top-6">
          <button onClick={() => setActiveTab('chat')} className="w-14 h-14 bg-blue-600 rounded-full flex items-center justify-center text-white shadow-xl shadow-blue-600/30 border-4 border-slate-50 active:scale-95 transition-transform">
            <Mic size={24} />
          </button>
        </div>
        <NavBtn id="chat" icon={Activity} label="Анализ" />
        <NavBtn id="profile" icon={User} label="Профиль" />
      </div>
    </div>
  );
}