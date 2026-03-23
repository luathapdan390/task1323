/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ClipboardCheck, Send, AlertCircle, Play, CheckCircle2, Loader2, Shield, Crown, BookOpen, Palette, Compass, Heart, HandHelping, Laugh, Clock, PenTool, AlertOctagon, Trophy } from 'lucide-react';
import confetti from 'canvas-confetti';

// --- CONFIGURATION ---
const BOT_TOKEN = '8260200134:AAFlf6xMu9DAYAKWDJVoLFczYRRzWVqijnY';
const CHAT_ID = '6789535208';

// --- SAMPLES FOR GRADING & REPORTING ---
const SAMPLES = {
  p2q1: "The line graph illustrates the figure for internet users in Britain between 2010 and 2015.",
  p2q2: "The bar chart depicts how much coffee was drunk in five various cities in the year 2020.",
  p2q3: "The table compares the number of inhabitants in three nations in two years, 1990 and 2000.",
  p3q1: "Overall, it is clear that the number of internet users increased significantly. Additionally, the figure for 2015 was the most significant feature.",
  p3q2: "Overall, it is clear that coffee consumption in all cities fluctuated. Additionally, London was the most significant feature.",
  p3q3: "Overall, it is clear that the population in all three countries decreased slightly. Additionally, China was the most significant feature."
};

const ARCHETYPES = [
  { id: 'warrior', name: 'Warrior', icon: <Shield className="w-8 h-8" /> },
  { id: 'leader', name: 'Leader', icon: <Crown className="w-8 h-8" /> },
  { id: 'sage', name: 'Sage', icon: <BookOpen className="w-8 h-8" /> },
  { id: 'creator', name: 'Creator', icon: <Palette className="w-8 h-8" /> },
  { id: 'explorer', name: 'Explorer', icon: <Compass className="w-8 h-8" /> },
  { id: 'lover', name: 'Lover', icon: <Heart className="w-8 h-8" /> },
  { id: 'caregiver', name: 'Caregiver', icon: <HandHelping className="w-8 h-8" /> },
  { id: 'jester', name: 'Jester', icon: <Laugh className="w-8 h-8" /> },
];

export default function App() {
  const [state, setState] = useState<'WELCOME' | 'QUIZ' | 'COMPLETION'>('WELCOME');
  const [name, setName] = useState('');
  const [selectedArchetype, setSelectedArchetype] = useState<any>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [score, setScore] = useState(0);

  // --- FULLSCREEN EXIT DETECTION ---
  useEffect(() => {
    const handleFullscreenChange = () => {
      if (!document.fullscreenElement && state === 'QUIZ') {
        alert("Kỷ luật sắt! Thoát Fullscreen đồng nghĩa với việc hủy bài làm.");
        setState('WELCOME');
        setAnswers({});
      }
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, [state]);

  const normalize = (str: string) => {
    if (!str) return "";
    return str.toLowerCase()
              .trim()
              .replace(/[.,!?;:]/g, "")
              .replace(/\s+/g, " ");
  };

  const handleStart = async () => {
    if (!name.trim() || !selectedArchetype) {
      setError("Chiến binh cần danh tính và hệ nhân vật để xuất kích!");
      return;
    }
    try {
      if (document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen();
      setState('QUIZ');
      setError(null);
    } catch (err) { setState('QUIZ'); }
  };

  const resetQuiz = async () => {
    if (document.fullscreenElement) await document.exitFullscreen();
    setState('WELCOME');
    setAnswers({});
    setScore(0);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    let totalScore = 0;
    
    // Grading logic
    if (answers['p1-q1']?.includes('20')) totalScore++;
    if (answers['p1-q2']?.includes('150')) totalScore++;
    if (answers['p1-q3']?.toLowerCase().includes('không')) totalScore++;
    if (answers['p1-q4']?.toLowerCase().includes('overview')) totalScore++;
    if (answers['p1-q5']?.toLowerCase().includes('sau') || answers['p1-q5']?.toLowerCase().includes('đầu')) totalScore++;

    if (normalize(answers['p2-q1']) === normalize(SAMPLES.p2q1)) totalScore++;
    if (normalize(answers['p2-q2']) === normalize(SAMPLES.p2q2)) totalScore++;
    if (normalize(answers['p2-q3']) === normalize(SAMPLES.p2q3)) totalScore++;

    if (normalize(answers['p3-q1']) === normalize(SAMPLES.p3q1)) totalScore++;
    if (normalize(answers['p3-q2']) === normalize(SAMPLES.p3q2)) totalScore++;
    if (normalize(answers['p3-q3']) === normalize(SAMPLES.p3q3)) totalScore++;

    setScore(totalScore);

    // MESSAGE CONSTRUCTED WITH SAMPLE COMPARISON
    const message = `📝 WRITING TASK 1 REPORT
👤 Student: ${name}
🎭 Archetype: ${selectedArchetype.name}
✅ TOTAL SCORE: ${totalScore}/11

--- STUDENT WRITING vs SAMPLES ---

[PARAPHRASING TRAINING]
Q1 Student: ${answers['p2-q1'] || 'No answer'}
Q1 Sample: ${SAMPLES.p2q1}

Q2 Student: ${answers['p2-q2'] || 'No answer'}
Q2 Sample: ${SAMPLES.p2q2}

Q3 Student: ${answers['p2-q3'] || 'No answer'}
Q3 Sample: ${SAMPLES.p2q3}

[OVERVIEW TECHNIQUES]
Q1 Student: ${answers['p3-q1'] || 'No answer'}
Q1 Sample: ${SAMPLES.p3q1}

Q2 Student: ${answers['p3-q2'] || 'No answer'}
Q2 Sample: ${SAMPLES.p3q2}

Q3 Student: ${answers['p3-q3'] || 'No answer'}
Q3 Sample: ${SAMPLES.p3q3}`;

    try {
      await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: CHAT_ID, text: message })
      });
      setState('COMPLETION');
      confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } });
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans selection:bg-red-500/30 overflow-x-hidden">
      <AnimatePresence mode="wait">
        {state === 'WELCOME' && (
          <motion.div key="welcome" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center justify-center min-h-screen p-6 max-w-4xl mx-auto">
            <div className="bg-zinc-900 border border-red-500/20 p-10 rounded-3xl shadow-2xl text-center backdrop-blur-md">
              <div className="inline-flex w-20 h-20 bg-red-500/10 rounded-full items-center justify-center mb-6 border border-red-500/30">
                <PenTool className="w-10 h-10 text-red-500" />
              </div>
              <h1 className="text-4xl font-black tracking-tighter mb-2 uppercase">HONOR CLASS <span className="text-red-500 italic">1A</span></h1>
              <p className="text-zinc-400 text-sm mb-8 uppercase tracking-widest text-center">Writing Task 1 Strategy: Line & Bar</p>
              
              <div className="space-y-6 text-left max-w-md mx-auto">
                <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Nhập danh tính của em..." className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-4 text-center text-red-400 focus:ring-2 focus:ring-red-500 transition-all outline-none" />
                
                <div className="grid grid-cols-4 gap-2">
                  {ARCHETYPES.map(a => (
                    <button key={a.id} onClick={() => setSelectedArchetype(a)} className={`p-3 rounded-xl border-2 transition-all ${selectedArchetype?.id === a.id ? 'border-red-500 bg-red-500/10 shadow-[0_0_15px_rgba(239,68,68,0.2)]' : 'border-zinc-800 bg-zinc-950 hover:bg-zinc-900'}`}>
                      <div className={`flex justify-center ${selectedArchetype?.id === a.id ? 'text-red-500' : 'text-zinc-600'}`}>{a.icon}</div>
                    </button>
                  ))}
                </div>

                {error && <p className="text-red-500 text-xs text-center font-bold">{error}</p>}

                <button onClick={handleStart} className="w-full bg-red-600 hover:bg-red-500 text-white font-black py-4 rounded-xl shadow-lg transition-all active:scale-95 uppercase tracking-tighter shadow-red-900/20">Vào trận đấu</button>
              </div>
            </div>
          </motion.div>
        )}

        {state === 'QUIZ' && (
          <motion.div key="quiz" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-5xl mx-auto px-6 py-12">
            <div className="sticky top-4 z-50 flex justify-between items-center mb-12 bg-zinc-900/80 backdrop-blur-xl p-4 rounded-2xl border border-zinc-800 shadow-2xl">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-red-500 rounded-full flex items-center justify-center text-white shadow-lg shadow-red-500/20">{selectedArchetype.icon}</div>
                <div>
                  <h2 className="text-xl font-black uppercase tracking-tight">{name}</h2>
                  <p className="text-[10px] text-red-500 font-black tracking-widest uppercase text-center">Mission: Writing 1A</p>
                </div>
              </div>
              <div className="bg-zinc-950 px-6 py-3 rounded-xl border border-zinc-800 flex items-center gap-3">
                <Clock className="text-red-500 w-5 h-5 animate-pulse" />
                <span className="font-mono text-xl font-black">20:00</span>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-20 pb-40 text-center">
              <section>
                <div className="flex items-center gap-3 mb-8 border-l-4 border-red-600 pl-4 text-left">
                  <h3 className="text-3xl font-black uppercase italic">01. Structure Quiz</h3>
                </div>
                <div className="grid gap-6">
                  {[
                    "Thời gian làm bài tối ưu cho Task 1 (phút)?",
                    "Số chữ tối thiểu bắt buộc?",
                    "Có được nêu ý kiến cá nhân không?",
                    "Phần quan trọng nhất để lấy band 5.0+?",
                    "Vị trí chuẩn của phần Overview?"
                  ].map((q, i) => (
                    <div key={i} className="bg-zinc-900/40 p-6 rounded-2xl border border-zinc-800 flex flex-col md:flex-row md:items-center gap-4 transition-all hover:border-red-500/30 text-left">
                      <p className="flex-1 text-zinc-300 font-medium font-serif text-lg leading-relaxed"><span className="text-red-600 font-black mr-2">{i+1}.</span> {q}</p>
                      <input required type="text" onChange={e => setAnswers({...answers, [`p1-q${i+1}`]: e.target.value})} className="bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 focus:border-red-500 outline-none md:w-72 text-red-400 font-bold" placeholder="Trả lời gọn..." />
                    </div>
                  ))}
                </div>
              </section>

              <section>
                <div className="flex items-center gap-3 mb-8 border-l-4 border-red-600 pl-4 text-left">
                  <h3 className="text-3xl font-black uppercase italic">02. Paraphrasing Training</h3>
                </div>
                <div className="space-y-10">
                  <div className="bg-zinc-900/40 p-8 rounded-3xl border border-zinc-800 text-left">
                    <p className="text-zinc-500 text-xs mb-2 uppercase font-black tracking-widest">Topic 1 (Line Graph):</p>
                    <p className="text-xl font-serif text-zinc-200 mb-6 italic leading-relaxed">"The graph shows the number of people who used the internet in the UK from 2010 to 2015."</p>
                    <textarea required onChange={e => setAnswers({...answers, 'p2-q1': e.target.value})} placeholder="Em hãy viết lại mở bài..." className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-5 h-36 focus:border-red-500 outline-none text-zinc-100 font-serif text-xl leading-relaxed shadow-inner" />
                  </div>
                  <div className="bg-zinc-900/40 p-8 rounded-3xl border border-zinc-800 text-left">
                    <p className="text-zinc-500 text-xs mb-2 uppercase font-black tracking-widest">Topic 2 (Bar Chart):</p>
                    <p className="text-xl font-serif text-zinc-200 mb-6 italic leading-relaxed">"The chart shows the amount of coffee consumed in five different cities in 2020."</p>
                    <textarea required onChange={e => setAnswers({...answers, 'p2-q2': e.target.value})} placeholder="Em hãy viết lại mở bài..." className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-5 h-36 focus:border-red-500 outline-none text-zinc-100 font-serif text-xl leading-relaxed shadow-inner" />
                  </div>
                  <div className="bg-zinc-900/40 p-8 rounded-3xl border border-zinc-800 text-left">
                    <p className="text-zinc-500 text-xs mb-2 uppercase font-black tracking-widest">Topic 3 (Table):</p>
                    <p className="text-xl font-serif text-zinc-200 mb-6 italic leading-relaxed">"The table shows the population of three countries in 1990 and 2000."</p>
                    <textarea required onChange={e => setAnswers({...answers, 'p2-q3': e.target.value})} placeholder="Em hãy viết lại mở bài..." className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-5 h-36 focus:border-red-500 outline-none text-zinc-100 font-serif text-xl leading-relaxed shadow-inner" />
                  </div>
                </div>
              </section>

              <section>
                <div className="flex items-center gap-3 mb-8 border-l-4 border-red-600 pl-4 text-left">
                  <h3 className="text-3xl font-black uppercase italic">03. Overview Techniques</h3>
                </div>
                <div className="bg-zinc-900/40 border border-zinc-800 rounded-3xl p-8 text-left">
                  <div className="bg-red-950/20 p-4 rounded-xl border border-red-500/20 text-red-200 italic mb-10 text-sm font-serif">
                    "Overall, it is clear that [Xu hướng chung]. Additionally, [Đối tượng cao nhất/thấp nhất] was the most significant feature."
                  </div>
                  <div className="space-y-14">
                    <div>
                      <p className="text-zinc-300 font-bold mb-4 uppercase tracking-tighter">Đề 1: Internet tăng mạnh, năm 2015 cao nhất.</p>
                      <input required type="text" onChange={e => setAnswers({...answers, 'p3-q1': e.target.value})} className="w-full bg-zinc-950 border-b-2 border-zinc-800 p-4 focus:border-red-500 outline-none text-red-400 font-serif text-2xl placeholder:text-zinc-800" placeholder="Overall, it is clear that..." />
                    </div>
                    <div>
                      <p className="text-zinc-300 font-bold mb-4 uppercase tracking-tighter">Đề 2: Coffee biến động (fluctuated), London cao nhất.</p>
                      <input required type="text" onChange={e => setAnswers({...answers, 'p3-q2': e.target.value})} className="w-full bg-zinc-950 border-b-2 border-zinc-800 p-4 focus:border-red-500 outline-none text-red-400 font-serif text-2xl placeholder:text-zinc-800" placeholder="Overall, it is clear that..." />
                    </div>
                    <div>
                      <p className="text-zinc-300 font-bold mb-4 uppercase tracking-tighter">Đề 3: Dân số giảm nhẹ, China cao nhất.</p>
                      <input required type="text" onChange={e => setAnswers({...answers, 'p3-q3': e.target.value})} className="w-full bg-zinc-950 border-b-2 border-zinc-800 p-4 focus:border-red-500 outline-none text-red-400 font-serif text-2xl placeholder:text-zinc-800" placeholder="Overall, it is clear that..." />
                    </div>
                  </div>
                </div>
              </section>

              <section className="bg-red-500/5 border-2 border-red-500/20 p-10 rounded-3xl text-center">
                <AlertOctagon className="w-12 h-12 text-red-600 mx-auto mb-4" />
                <h3 className="text-3xl font-black text-red-500 uppercase mb-4 tracking-tighter">LỜI THỀ KỶ LUẬT 1A</h3>
                <p className="text-zinc-400 italic mb-8 max-w-2xl mx-auto leading-relaxed text-lg font-serif">"Writing Task 1 là bài thi về SỰ QUAN SÁT và CẤU TRÚC. Thầy không cần em viết hay như nhà văn, thầy cần em viết đúng như một máy lập trình."</p>
                <label className="flex items-center justify-center gap-3 cursor-pointer select-none group">
                  <input required type="checkbox" className="w-6 h-6 rounded border-zinc-800 bg-zinc-900 checked:bg-red-600 cursor-pointer" />
                  <span className="text-zinc-300 font-black uppercase text-sm group-hover:text-white text-center">Tôi cam kết nộp bài đúng giờ và chấp nhận mọi hình phạt.</span>
                </label>
              </section>

              <div className="fixed bottom-0 left-0 right-0 p-8 bg-zinc-950/90 backdrop-blur-2xl border-t border-zinc-900 flex justify-center z-40">
                <button type="submit" disabled={isSubmitting} className="w-full max-w-md bg-red-600 hover:bg-red-500 disabled:bg-zinc-800 text-white font-black text-xl py-6 rounded-2xl shadow-2xl shadow-red-900/40 transition-all active:scale-95 uppercase tracking-widest flex items-center justify-center gap-3">
                  {isSubmitting ? <Loader2 className="animate-spin" /> : <><Send className="w-6 h-6" /> Nộp báo cáo tác chiến</>}
                </button>
              </div>
            </form>
          </motion.div>
        )}

        {state === 'COMPLETION' && (
          <motion.div key="completion" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center justify-center min-h-screen p-6 text-center">
             <Trophy size={80} className="text-yellow-500 mb-6" />
             <h2 className="text-5xl font-black mb-4 uppercase tracking-tighter">BÁO CÁO ĐÃ GỬI</h2>
             <p className="text-zinc-400 mb-10 max-w-md mx-auto text-lg italic font-serif text-center">Dữ liệu đã được bắn thẳng về HQ. Hãy xem bài mẫu của thầy bên dưới để tự sửa bài.</p>
             
             <div className="bg-zinc-900 border-4 border-red-500/30 rounded-3xl p-8 mb-10 w-full max-w-3xl shadow-2xl text-left overflow-y-auto max-h-[60vh] custom-scrollbar">
                <div className="text-center border-b border-zinc-800 pb-6 mb-6">
                  <div className="text-8xl font-black text-red-500 mb-2">{score}<span className="text-zinc-600 text-4xl">/11</span></div>
                  <div className="text-sm text-zinc-500 uppercase font-black tracking-widest pt-4">Độ chuẩn xác lập trình (Accuracy)</div>
                </div>

                <div className="space-y-6">
                  <h4 className="text-yellow-500 font-black uppercase flex items-center gap-2 border-b border-zinc-800 pb-2">
                    <PenTool size={16} /> ĐỐI CHIẾU CÂU CHUẨN (TARGET)
                  </h4>
                  <div className="space-y-4 font-serif text-sm">
                    <div>
                      <p className="text-zinc-500 uppercase font-bold mb-1">[PARAPHRASE 1]</p>
                      <p className="text-zinc-200 bg-zinc-950 p-3 rounded-lg border border-zinc-800 leading-relaxed italic">{SAMPLES.p2q1}</p>
                    </div>
                    <div>
                      <p className="text-zinc-500 uppercase font-bold mb-1">[PARAPHRASE 2]</p>
                      <p className="text-zinc-200 bg-zinc-950 p-3 rounded-lg border border-zinc-800 leading-relaxed italic">{SAMPLES.p2q2}</p>
                    </div>
                    <div>
                      <p className="text-zinc-500 uppercase font-bold mb-1">[PARAPHRASE 3]</p>
                      <p className="text-zinc-200 bg-zinc-950 p-3 rounded-lg border border-zinc-800 leading-relaxed italic">{SAMPLES.p2q3}</p>
                    </div>
                    <div>
                      <p className="text-zinc-500 uppercase font-bold mb-1">[OVERVIEW 1]</p>
                      <p className="text-zinc-200 bg-zinc-950 p-3 rounded-lg border border-zinc-800 leading-relaxed italic">{SAMPLES.p3q1}</p>
                    </div>
                    <div>
                      <p className="text-zinc-500 uppercase font-bold mb-1">[OVERVIEW 2]</p>
                      <p className="text-zinc-200 bg-zinc-950 p-3 rounded-lg border border-zinc-800 leading-relaxed italic">{SAMPLES.p3q2}</p>
                    </div>
                    <div>
                      <p className="text-zinc-500 uppercase font-bold mb-1">[OVERVIEW 3]</p>
                      <p className="text-zinc-200 bg-zinc-950 p-3 rounded-lg border border-zinc-800 leading-relaxed italic">{SAMPLES.p3q3}</p>
                    </div>
                  </div>
                </div>
             </div>

             <button onClick={resetQuiz} className="text-zinc-500 hover:text-white font-bold uppercase tracking-widest underline underline-offset-8 transition-all text-center">Trở về căn cứ</button>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #3f3f46; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #ef4444; }
      `}</style>
    </div>
  );
}
