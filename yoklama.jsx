import React, { useState, useEffect } from 'react';
import { Plus, Minus, Trash2, BookOpen, AlertCircle, CheckCircle, Save, X, AlertTriangle, Clock, Calendar, Palette, Linkedin } from 'lucide-react';

// --- SABİTLER ---

// Kullanıcının seçebileceği renk paleti
const COLORS = [
  { id: 'indigo', name: 'Mor', border: 'border-indigo-500/50', text: 'text-indigo-400', bg: 'bg-indigo-500', gradient: 'from-indigo-500/10' },
  { id: 'blue',   name: 'Mavi', border: 'border-blue-500/50', text: 'text-blue-400', bg: 'bg-blue-500', gradient: 'from-blue-500/10' },
  { id: 'emerald',name: 'Yeşil', border: 'border-emerald-500/50', text: 'text-emerald-400', bg: 'bg-emerald-500', gradient: 'from-emerald-500/10' },
  { id: 'amber',  name: 'Turuncu', border: 'border-amber-500/50', text: 'text-amber-400', bg: 'bg-amber-500', gradient: 'from-amber-500/10' },
  { id: 'rose',   name: 'Pembe', border: 'border-rose-500/50', text: 'text-rose-400', bg: 'bg-rose-500', gradient: 'from-rose-500/10' },
  { id: 'red',    name: 'Kırmızı', border: 'border-red-500/50', text: 'text-red-400', bg: 'bg-red-500', gradient: 'from-red-500/10' },
];

/**
 * Ana Uygulama Bileşeni
 */
export default function App() {
  // --- STATE YÖNETİMİ ---

  const [courses, setCourses] = useState(() => {
    try {
      const savedCourses = localStorage.getItem('attendance-courses');
      const parsed = savedCourses ? JSON.parse(savedCourses) : [];
      return parsed.map(c => ({
        ...c,
        color: c.color || 'indigo',
        history: c.history || []
      }));
    } catch (e) {
      console.error("LocalStorage okuma hatası:", e);
      return [];
    }
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [historyModal, setHistoryModal] = useState(null);
  
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false, title: '', message: '', onConfirm: null, isDanger: false
  });

  const [newCourseName, setNewCourseName] = useState('');
  const [newCourseLimit, setNewCourseLimit] = useState('');
  const [newCourseColor, setNewCourseColor] = useState('indigo');

  // --- LOCALSTORAGE ---
  useEffect(() => {
    localStorage.setItem('attendance-courses', JSON.stringify(courses));
  }, [courses]);

  // --- YARDIMCI FONKSİYONLAR ---

  const closeConfirmModal = () => setConfirmModal({ ...confirmModal, isOpen: false });

  const showConfirm = (title, message, onConfirmAction, isDanger = false) => {
    setConfirmModal({ isOpen: true, title, message, onConfirm: onConfirmAction, isDanger });
  };

  const formatDate = (isoString) => {
    const date = new Date(isoString);
    return new Intl.DateTimeFormat('tr-TR', {
      day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit'
    }).format(date);
  };

  const getColor = (id) => COLORS.find(c => c.id === id) || COLORS[0];

  // --- İŞLEM FONKSİYONLARI ---

  const handleAddCourse = (e) => {
    e.preventDefault();
    if (!newCourseName.trim() || !newCourseLimit) return;

    const newCourse = {
      id: Date.now(),
      name: newCourseName,
      limit: parseInt(newCourseLimit),
      current: 0,
      color: newCourseColor,
      history: []
    };

    setCourses([...courses, newCourse]);
    setNewCourseName('');
    setNewCourseLimit('');
    setNewCourseColor('indigo');
    setIsModalOpen(false);
  };

  const requestDeleteCourse = (id) => {
    showConfirm(
      "Dersi Sil", 
      "Bu dersi ve tüm kayıtları silmek üzeresin. Emin misin?",
      () => {
        setCourses(prev => prev.filter(course => course.id !== id));
        closeConfirmModal();
        if (historyModal === id) setHistoryModal(null);
      },
      true
    );
  };

  const requestUpdateAttendance = (id, change) => {
    const course = courses.find(c => c.id === id);
    if (!course) return;

    if (change > 0) {
      showConfirm(
        "Yoklama Girişi",
        `${course.name} dersine yok yazılmak üzeresin.`,
        () => {
          updateAttendanceState(id, 1);
          closeConfirmModal();
        },
        false
      );
    } else {
      showConfirm(
        "Yoklamayı Geri Al",
        "Son girilen devamsızlığı silmek istediğine emin misin?",
        () => {
          updateAttendanceState(id, -1);
          closeConfirmModal();
        },
        true
      );
    }
  };

  const updateAttendanceState = (id, change) => {
    setCourses(prev => prev.map(course => {
      if (course.id === id) {
        const newCount = course.current + change;
        if (newCount < 0) return course;

        let newHistory = [...course.history];
        if (change > 0) {
          newHistory.unshift(new Date().toISOString());
        } else {
          if (newHistory.length > 0) newHistory.shift();
        }

        return { ...course, current: newCount, history: newHistory };
      }
      return course;
    }));
  };

  const getProgressColor = (current, limit) => {
    const ratio = current / limit;
    if (ratio >= 1) return 'bg-red-600 shadow-[0_0_10px_rgba(220,38,38,0.5)]';
    if (ratio >= 0.7) return 'bg-yellow-500';
    return 'bg-emerald-500';
  };

  const getProgressWidth = (current, limit) => {
    const percentage = (current / limit) * 100;
    return Math.min(percentage, 100);
  };

  const activeHistoryCourse = courses.find(c => c.id === historyModal);

  // --- RENDER ---
  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans selection:bg-indigo-500 selection:text-white pb-24 flex flex-col">
      
      {/* HEADER */}
      <header className="bg-slate-800/80 backdrop-blur-md border-b border-slate-700 sticky top-0 z-10 px-4 py-4 shadow-lg">
        <div className="max-w-2xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <BookOpen className="text-indigo-400 w-6 h-6" />
            <h1 className="text-xl font-bold bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
              Yoklama Takip
            </h1>
          </div>
          <div className="text-xs text-slate-400 font-medium px-2 py-1 bg-slate-800 rounded-lg border border-slate-700">
            {courses.length} Ders
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="max-w-2xl mx-auto p-4 space-y-4 mt-2 flex-grow w-full">
        {courses.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center opacity-70">
            <div className="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center mb-4 border border-slate-700">
              <BookOpen className="w-10 h-10 text-slate-500" />
            </div>
            <h2 className="text-lg font-semibold text-slate-300">Henüz ders eklenmedi</h2>
            <p className="text-sm text-slate-500 max-w-xs mt-2">
              Takip etmek istediğin dersleri eklemek için (+) butonuna bas.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {courses.map(course => {
              const remaining = course.limit - course.current;
              const isDanger = remaining <= 0;
              const theme = getColor(course.color);

              return (
                <div key={course.id} className={`bg-slate-800 rounded-xl p-5 border shadow-xl transition-all relative overflow-hidden group ${theme.border}`}>
                  
                  <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${theme.gradient} to-transparent rounded-bl-full pointer-events-none transition-opacity duration-300 opacity-60`} />

                  <div className="flex justify-between items-start mb-4 relative z-10">
                    <div className="flex-1 pr-2">
                      <h3 className={`text-lg font-bold leading-tight break-words ${theme.text} drop-shadow-sm`}>
                        {course.name}
                      </h3>
                      <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                        Limit: <span className="font-mono text-slate-300">{course.limit}</span>
                      </p>
                    </div>
                    
                    <div className="flex gap-1">
                      <button 
                        onClick={() => setHistoryModal(course.id)}
                        className="text-slate-500 hover:text-indigo-400 transition-colors p-1.5 rounded-md hover:bg-slate-700/50"
                        title="Tarihçe"
                      >
                        <Clock className="w-4 h-4" />
                      </button>
                      
                      <button 
                        onClick={() => requestDeleteCourse(course.id)}
                        className="text-slate-500 hover:text-red-400 transition-colors p-1.5 rounded-md hover:bg-slate-700/50"
                        title="Dersi Sil"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="flex justify-between items-end mb-2 relative z-10">
                    <div className="flex flex-col">
                      <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Devamsızlık</span>
                      <span className={`text-3xl font-bold font-mono ${isDanger ? 'text-red-500' : 'text-slate-100'}`}>
                        {course.current}
                      </span>
                    </div>
                    <div className="flex flex-col items-end">
                      <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Kalan Hak</span>
                      <div className={`flex items-center gap-1.5 font-bold text-lg ${isDanger ? 'text-red-500' : remaining <= 2 ? 'text-amber-500' : 'text-emerald-500'}`}>
                        {isDanger ? <AlertTriangle className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
                        <span>{remaining < 0 ? 0 : remaining}</span>
                      </div>
                    </div>
                  </div>

                  <div className="w-full bg-slate-900 rounded-full h-2.5 mb-5 overflow-hidden border border-slate-700/50 relative z-10">
                    <div 
                      className={`h-full transition-all duration-500 ease-out ${getProgressColor(course.current, course.limit)} relative`}
                      style={{ width: `${getProgressWidth(course.current, course.limit)}%` }}
                    >
                      <div className="absolute top-0 left-0 bottom-0 right-0 bg-gradient-to-b from-white/30 to-transparent"></div>
                    </div>
                  </div>

                  <div className="flex gap-3 relative z-10">
                    <button 
                      onClick={() => requestUpdateAttendance(course.id, 1)}
                      className="flex-1 bg-slate-700 hover:bg-slate-600 active:bg-slate-500 text-slate-200 py-2.5 rounded-lg flex items-center justify-center gap-2 transition-all font-medium border border-slate-600 hover:border-slate-500 shadow-sm group-hover:shadow-md"
                    >
                      <Plus className="w-4 h-4" />
                      <span className="text-sm">Yok Yazıldım</span>
                    </button>
                    <button 
                      onClick={() => requestUpdateAttendance(course.id, -1)}
                      disabled={course.current === 0}
                      className="px-4 bg-slate-900/80 hover:bg-slate-700 text-slate-400 hover:text-slate-200 disabled:opacity-30 disabled:cursor-not-allowed rounded-lg border border-slate-700 transition-all flex items-center justify-center"
                      title="Geri Al"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* FOOTER (YENİ) */}
      <footer className="w-full text-center py-6 mt-4">
        <a 
          href="https://www.linkedin.com/in/alp-arslan-cloud/" 
          target="_blank" 
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-slate-600 hover:text-indigo-400 transition-all duration-300 text-xs font-medium bg-slate-800/30 px-4 py-2 rounded-full hover:bg-slate-800/50 border border-transparent hover:border-slate-700"
        >
          <Linkedin className="w-3 h-3" />
          <span>Developed by Alp Arslan</span>
        </a>
      </footer>

      {/* FAB */}
      <button
        onClick={() => setIsModalOpen(true)}
        className="fixed bottom-6 right-6 bg-indigo-600 hover:bg-indigo-500 text-white w-14 h-14 rounded-full shadow-2xl shadow-indigo-500/30 flex items-center justify-center transition-transform hover:scale-105 active:scale-95 z-40 border border-indigo-400/20"
      >
        <Plus className="w-8 h-8" />
      </button>

      {/* --- TARİHÇE MODALI --- */}
      {historyModal && activeHistoryCourse && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-slate-800 w-full max-w-sm rounded-2xl border border-slate-700 shadow-2xl flex flex-col max-h-[80vh] animate-in zoom-in-95">
            <div className="p-4 border-b border-slate-700 bg-slate-800 flex justify-between items-center rounded-t-2xl">
              <div className="flex items-center gap-2">
                <Clock className={`w-5 h-5 ${getColor(activeHistoryCourse.color).text}`} />
                <h3 className="font-bold text-white text-lg">Geçmiş Kayıtlar</h3>
              </div>
              <button onClick={() => setHistoryModal(null)} className="text-slate-400 hover:text-white p-1 rounded hover:bg-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-4 overflow-y-auto custom-scrollbar">
              <div className="mb-4 p-3 bg-slate-900/50 rounded-lg border border-slate-700/50 flex justify-between items-center">
                 <span className="text-slate-400 text-sm">Toplam Devamsızlık</span>
                 <span className="text-xl font-bold font-mono text-white">{activeHistoryCourse.current}</span>
              </div>

              {activeHistoryCourse.history && activeHistoryCourse.history.length > 0 ? (
                <div className="space-y-2">
                  {activeHistoryCourse.history.map((dateString, index) => (
                    <div key={index} className="flex items-center gap-3 p-3 bg-slate-700/30 rounded-lg border border-slate-700/30">
                      <Calendar className="w-4 h-4 text-slate-500" />
                      <div className="flex flex-col">
                        <span className="text-slate-200 font-medium text-sm">
                          {formatDate(dateString).split(',')[0]}
                        </span>
                        <span className="text-slate-500 text-xs">
                          {formatDate(dateString).split(',')[1]}
                        </span>
                      </div>
                      <span className="ml-auto text-xs font-bold text-red-400 bg-red-400/10 px-2 py-1 rounded">
                        Yok Yazıldı
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-slate-500">
                  <p className="text-sm">Henüz devamsızlık kaydı yok.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* --- ONAY MODALI --- */}
      {confirmModal.isOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-slate-800 w-full max-w-xs rounded-2xl border border-slate-700 shadow-2xl p-5 text-center animate-in zoom-in-95">
            <div className={`mx-auto w-12 h-12 rounded-full flex items-center justify-center mb-3 ${confirmModal.isDanger ? 'bg-red-500/20 text-red-500' : 'bg-indigo-500/20 text-indigo-400'}`}>
              {confirmModal.isDanger ? <AlertTriangle className="w-6 h-6" /> : <AlertCircle className="w-6 h-6" />}
            </div>
            <h3 className="text-lg font-bold text-white mb-2">{confirmModal.title}</h3>
            <p className="text-sm text-slate-400 mb-6">{confirmModal.message}</p>
            <div className="flex gap-3">
              <button onClick={closeConfirmModal} className="flex-1 py-2.5 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-xl font-medium">İptal</button>
              <button onClick={confirmModal.onConfirm} className={`flex-1 py-2.5 text-white rounded-xl font-bold shadow-lg ${confirmModal.isDanger ? 'bg-red-600 hover:bg-red-500' : 'bg-indigo-600 hover:bg-indigo-500'}`}>Onayla</button>
            </div>
          </div>
        </div>
      )}

      {/* --- DERS EKLE MODALI --- */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-slate-800 w-full max-w-sm rounded-2xl border border-slate-700 shadow-2xl animate-in zoom-in-95">
            <div className="flex justify-between items-center p-4 border-b border-slate-700 bg-slate-800/50 rounded-t-2xl">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-indigo-400" />
                Yeni Ders Ekle
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white p-1 rounded hover:bg-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleAddCourse} className="p-5 space-y-4">
              <div>
                <label className="block text-xs uppercase text-slate-400 font-semibold mb-2 ml-1 flex items-center gap-1">
                  <Palette className="w-3 h-3" /> Kart Rengi
                </label>
                <div className="flex justify-between gap-1 bg-slate-900/50 p-2 rounded-xl border border-slate-700/50">
                  {COLORS.map(color => (
                    <button
                      key={color.id}
                      type="button"
                      onClick={() => setNewCourseColor(color.id)}
                      className={`w-8 h-8 rounded-full transition-all ${color.bg} ${newCourseColor === color.id ? 'ring-2 ring-white scale-110 shadow-lg' : 'opacity-60 hover:opacity-100 hover:scale-105'}`}
                      title={color.name}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase text-slate-400 font-semibold mb-1 ml-1">Ders Adı</label>
                <input
                  type="text"
                  placeholder="Örn: Algoritma"
                  className="w-full bg-slate-900 text-white border border-slate-700 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all placeholder:text-slate-600"
                  value={newCourseName}
                  onChange={(e) => setNewCourseName(e.target.value)}
                  autoFocus
                />
              </div>
              
              <div>
                <label className="block text-xs uppercase text-slate-400 font-semibold mb-1 ml-1">Devamsızlık Hakkı</label>
                <input
                  type="number"
                  placeholder="Örn: 4"
                  className="w-full bg-slate-900 text-white border border-slate-700 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all placeholder:text-slate-600"
                  value={newCourseLimit}
                  onChange={(e) => setNewCourseLimit(e.target.value)}
                  min="1"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={!newCourseName.trim() || !newCourseLimit}
                  className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 px-4 rounded-xl shadow-lg shadow-indigo-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
                >
                  <Save className="w-5 h-5" />
                  Kaydet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}