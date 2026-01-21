
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Page, Term, HealthArea, PhraseExplanation, HistoryItem, BodyPart, BodySystem, Symptom } from './types';
import { INITIAL_TERMS, HUMANIZED_QUOTES, INITIAL_BODY_PARTS, INITIAL_SYMPTOMS } from './constants';
import TermCard from './components/TermCard';
import PhraseCard from './components/PhraseCard';
import SymptomCard from './components/SymptomCard';
import { explainHealthTerm, explainHealthPhrase, explainBodyPart, explainSymptom, generateVeoVideo, ImageSize } from './services/geminiService';
import { supabase } from './services/supabaseClient';

const HISTORY_KEY = 'health_dict_history_v3';
const USER_KEY = 'health_dict_user';

// Simplified global declaration to avoid duplicate modifier errors
declare global {
  interface Window {
    aistudio: {
      hasSelectedApiKey(): Promise<boolean>;
      openSelectKey(): Promise<void>;
    };
  }
}

const App: React.FC = () => {
  const [userName, setUserName] = useState<string | null>(null);
  const [isSynced, setIsSynced] = useState(false);
  const [nameInput, setNameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [activePage, setActivePage] = useState<Page>('home');
  const [searchTerm, setSearchTerm] = useState('');
  const [phraseInput, setPhraseInput] = useState('');
  const [terms, setTerms] = useState<Term[]>(INITIAL_TERMS);
  const [bodyParts, setBodyParts] = useState<BodyPart[]>(INITIAL_BODY_PARTS);
  const [symptoms, setSymptoms] = useState<Symptom[]>(INITIAL_SYMPTOMS);
  const [phraseExplanations, setPhraseExplanations] = useState<PhraseExplanation[]>([]);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [selectedArea, setSelectedArea] = useState<HealthArea | 'Todas'>('Todas');
  const [selectedSystem, setSelectedSystem] = useState<BodySystem | 'Todos'>('Todos');
  const [selectedSize, setSelectedSize] = useState<ImageSize>("1K");
  
  const [veoImage, setVeoImage] = useState<string | null>(null);
  const [veoVideo, setVeoVideo] = useState<string | null>(null);
  const [veoAspectRatio, setVeoAspectRatio] = useState<"16:9" | "9:16">("16:9");
  const [veoPrompt, setVeoPrompt] = useState("Animação suave detalhando o funcionamento interno");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Carregar usuário e sincronizar com Supabase
  useEffect(() => {
    const savedUser = localStorage.getItem(USER_KEY);
    if (savedUser) {
      setUserName(savedUser);
      fetchHistoryFromSupabase(savedUser);
    }
  }, []);

  const fetchHistoryFromSupabase = async (user: string) => {
    try {
      const { data, error } = await supabase
        .from('history')
        .select('*')
        .eq('user_name', user)
        .order('timestamp', { ascending: false });

      if (error) throw error;
      
      if (data && data.length > 0) {
        const formattedHistory: HistoryItem[] = data.map(item => ({
          type: item.type,
          data: item.data,
          timestamp: item.timestamp
        }));
        setHistory(formattedHistory);
      } else {
        // Fallback para localstorage se não houver dados no Supabase
        const savedLocal = localStorage.getItem(HISTORY_KEY);
        if (savedLocal) setHistory(JSON.parse(savedLocal));
      }
      setIsSynced(true);
    } catch (e) {
      console.error("Erro ao sincronizar com Supabase:", e);
      setIsSynced(false);
      // Fallback local
      const savedLocal = localStorage.getItem(HISTORY_KEY);
      if (savedLocal) setHistory(JSON.parse(savedLocal));
    }
  };

  const saveHistoryToSupabase = async (item: HistoryItem) => {
    if (!userName) return;
    try {
      const { error } = await supabase.from('history').upsert({
        user_name: userName,
        type: item.type,
        data: item.data,
        timestamp: item.timestamp,
        search_key: `${item.type}_${(item.data as any).id || (item.data as any).originalPhrase}`
      });
      if (error) throw error;
      setIsSynced(true);
    } catch (e) {
      console.error("Erro ao salvar no Supabase:", e);
      setIsSynced(false);
    }
  };

  const deleteHistoryFromSupabase = async (timestamp: number) => {
    if (!userName) return;
    try {
      const { error } = await supabase
        .from('history')
        .delete()
        .eq('user_name', userName)
        .eq('timestamp', timestamp);
      if (error) throw error;
    } catch (e) {
      console.error("Erro ao deletar do Supabase:", e);
    }
  };

  const clearAllHistoryFromSupabase = async () => {
    if (!userName) return;
    try {
      const { error } = await supabase
        .from('history')
        .delete()
        .eq('user_name', userName);
      if (error) throw error;
    } catch (e) {
      console.error("Erro ao limpar Supabase:", e);
    }
  };

  useEffect(() => {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  }, [history]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    const name = nameInput.trim().toUpperCase();
    const pass = passwordInput.trim();
    if (name === 'ROSY' && pass === '2112005') {
      const fullName = 'Rosy Culivela';
      setUserName(fullName);
      localStorage.setItem(USER_KEY, fullName);
      fetchHistoryFromSupabase(fullName);
    } else {
      setLoginError('Nome ou palavra-passe incorretos. Tente novamente.');
    }
  };

  // Ensure user has a valid API key for high-level models like Veo and Gemini 3 Pro Image
  const ensureApiKey = async () => {
    const hasKey = await window.aistudio.hasSelectedApiKey();
    if (!hasKey) {
      await window.aistudio.openSelectKey();
      // Assume success after opening dialog as per guidelines
    }
  };

  // Centralized error handling for API calls, especially for "Requested entity was not found"
  const handleAiError = async (err: any) => {
    if (err?.message?.includes("Requested entity was not found.")) {
      setAiError("Sessão expirada. Por favor, selecione uma chave de API válida com faturamento ativado.");
      await window.aistudio.openSelectKey();
    } else {
      setAiError("Ocorreu um erro no processamento. Tente novamente mais tarde.");
    }
    console.error("AI Error:", err);
  };

  const handleLogout = () => {
    if (window.confirm("Deseja sair da sua área de estudo?")) {
      setUserName(null);
      setNameInput('');
      setPasswordInput('');
      setLoginError(null);
      localStorage.removeItem(USER_KEY);
      setHistory([]);
      setIsSynced(false);
    }
  };

  const addToHistory = (item: HistoryItem) => {
    setHistory(prev => {
      const exists = prev.find(h => h.type === item.type && (h.data as any).id === (item.data as any).id);
      if (exists) return [item, ...prev.filter(h => h !== exists)].slice(0, 50);
      return [item, ...prev].slice(0, 50);
    });
    saveHistoryToSupabase(item);
  };

  const removeFromHistory = (timestamp: number) => {
    setHistory(prev => prev.filter(h => h.timestamp !== timestamp));
    deleteHistoryFromSupabase(timestamp);
  };

  const handleClearHistory = () => {
    if (window.confirm("Tem certeza que deseja apagar todo o seu histórico de pesquisas?")) {
      setHistory([]);
      localStorage.removeItem(HISTORY_KEY);
      clearAllHistoryFromSupabase();
    }
  };

  const handleGeneralSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;
    setIsLoading(true);
    setAiError(null);

    try {
      if (activePage === 'human-structure') {
        const existing = bodyParts.find(b => b.name.toLowerCase().includes(searchTerm.toLowerCase()));
        if (existing) {
          addToHistory({ type: 'body-part', data: existing, timestamp: Date.now() });
        } else {
          // Anatomy images require gemini-3-pro-image-preview, so we check the key
          await ensureApiKey();
          const newPart = await explainBodyPart(searchTerm, selectedSize);
          if (newPart) {
            setBodyParts(prev => [...prev, newPart]);
            addToHistory({ type: 'body-part', data: newPart, timestamp: Date.now() });
          } else {
            setAiError("Não encontramos este órgão. Tente outro nome.");
          }
        }
      } else if (activePage === 'symptoms') {
        const existing = symptoms.find(s => s.name.toLowerCase().includes(searchTerm.toLowerCase()));
        if (existing) {
          addToHistory({ type: 'symptom', data: existing, timestamp: Date.now() });
        } else {
          const newSymptom = await explainSymptom(searchTerm);
          if (newSymptom) {
            setSymptoms(prev => [...prev, newSymptom]);
            addToHistory({ type: 'symptom', data: newSymptom, timestamp: Date.now() });
          } else {
            setAiError("Não conseguimos processar este sintoma.");
          }
        }
      } else {
        const existing = terms.find(t => t.name.toLowerCase().includes(searchTerm.toLowerCase()));
        if (existing) {
          addToHistory({ type: 'term', data: existing, timestamp: Date.now() });
          setActivePage('terms');
        } else {
          const newTerm = await explainHealthTerm(searchTerm);
          if (newTerm) {
            setTerms(prev => [...prev, newTerm]);
            addToHistory({ type: 'term', data: newTerm, timestamp: Date.now() });
            setActivePage('terms');
          } else {
            setAiError("Não conseguimos processar este termo agora.");
          }
        }
      }
    } catch (err) {
      await handleAiError(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVeoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setVeoImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerateVeo = async () => {
    if (!veoImage) return;
    setIsLoading(true);
    setAiError(null);
    try {
      // Veo models require explicit key selection
      await ensureApiKey();
      const videoUrl = await generateVeoVideo(veoImage, veoPrompt, veoAspectRatio);
      if (videoUrl) {
        setVeoVideo(videoUrl);
      } else {
        setAiError("Falha ao gerar vídeo.");
      }
    } catch (e) {
      await handleAiError(e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectRelatedTerm = async (termName: string) => {
    setSearchTerm(termName);
    setActivePage('terms');
    const existing = terms.find(t => t.name.toLowerCase() === termName.toLowerCase());
    if (!existing) {
      setIsLoading(true);
      try {
        const newTerm = await explainHealthTerm(termName);
        if (newTerm) {
          setTerms(prev => [...prev, newTerm]);
          addToHistory({ type: 'term', data: newTerm, timestamp: Date.now() });
        }
      } catch (err) {
        await handleAiError(err);
      } finally {
        setIsLoading(false);
      }
    } else {
      addToHistory({ type: 'term', data: existing, timestamp: Date.now() });
    }
  };

  const handleExplainPhrase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phraseInput.trim()) return;
    setIsLoading(true);
    setAiError(null);
    try {
      const explanation = await explainHealthPhrase(phraseInput);
      if (explanation) {
        setPhraseExplanations(prev => [explanation, ...prev]);
        addToHistory({ type: 'phrase', data: explanation, timestamp: explanation.timestamp });
        setPhraseInput('');
      }
    } catch (err) {
      await handleAiError(err);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredTerms = useMemo(() => {
    let result = terms;
    if (selectedArea !== 'Todas') result = result.filter(t => t.area === selectedArea);
    if (searchTerm.trim() && activePage === 'terms') {
      const lower = searchTerm.toLowerCase();
      result = result.filter(t => t.name.toLowerCase().includes(lower) || t.simpleMeaning.toLowerCase().includes(lower));
    }
    return result.sort((a, b) => a.name.localeCompare(b.name));
  }, [terms, searchTerm, selectedArea, activePage]);

  const filteredBodyParts = useMemo(() => {
    let result = bodyParts;
    if (selectedSystem !== 'Todos') result = result.filter(b => b.system === selectedSystem);
    if (searchTerm.trim() && activePage === 'human-structure') {
      const lower = searchTerm.toLowerCase();
      result = result.filter(b => b.name.toLowerCase().includes(lower) || b.simpleFunction.toLowerCase().includes(lower));
    }
    return result;
  }, [bodyParts, searchTerm, selectedSystem, activePage]);

  const filteredSymptoms = useMemo(() => {
    let result = symptoms;
    if (searchTerm.trim() && activePage === 'symptoms') {
      const lower = searchTerm.toLowerCase();
      result = result.filter(s => s.name.toLowerCase().includes(lower) || s.description.toLowerCase().includes(lower));
    }
    return result;
  }, [symptoms, searchTerm, activePage]);

  const navItems = [
    { id: 'home', label: 'Início', icon: '🏠' },
    { id: 'terms', label: 'Termos A-Z', icon: '📖' },
    { id: 'symptoms', label: 'Sintomas', icon: '🌡️' },
    { id: 'human-structure', label: 'Anatomia', icon: '🦴' },
    { id: 'phrases', label: 'Frases', icon: '🧩' },
    { id: 'history', label: 'Histórico', icon: '📜' },
    { id: 'humanized', label: 'Cuidado', icon: '❤️' }
  ];

  const systemsList = ['Todos', ...Object.values(BodySystem)];

  // Tela de Login
  if (!userName) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <div className="bg-white w-full max-w-md rounded-[3rem] p-10 shadow-2xl animate-in zoom-in duration-500">
          <div className="text-center mb-10">
            <div className="bg-sky-600 w-20 h-20 rounded-3xl flex items-center justify-center text-white text-4xl font-bold shadow-xl shadow-sky-200 mx-auto mb-6">🩺</div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase leading-none mb-2">Portal da Rosy</h1>
            <p className="text-slate-500 font-medium">Estudos de Saúde Humanizados</p>
          </div>
          
          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-4">Nome do Estudante</label>
              <input 
                type="text" 
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="Ex: ROSY"
                className="w-full px-6 py-4 bg-slate-50 border-2 border-transparent focus:border-sky-500 rounded-2xl outline-none font-bold uppercase tracking-wider transition-all"
                required
              />
            </div>
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-4">Palavra-passe</label>
              <input 
                type="password" 
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="••••••••"
                className="w-full px-6 py-4 bg-slate-50 border-2 border-transparent focus:border-sky-500 rounded-2xl outline-none font-bold transition-all"
                required
              />
            </div>
            {loginError && <p className="text-red-500 text-xs font-bold text-center bg-red-50 py-2 rounded-xl">{loginError}</p>}
            <button type="submit" className="w-full bg-slate-900 text-white py-5 rounded-2xl font-black uppercase tracking-widest hover:bg-sky-600 transition-all shadow-xl active:scale-95">Aceder ao Painel</button>
          </form>
          
          <p className="mt-8 text-center text-[10px] text-slate-400 font-bold uppercase tracking-tighter">
            &copy; {new Date().getFullYear()} Dicionário Exclusivo para Rosy Culivela
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActivePage('home')}>
            <div className="bg-sky-600 w-10 h-10 rounded-xl flex items-center justify-center text-white text-2xl font-bold shadow-lg shadow-sky-200">🩺</div>
            <div>
              <h1 className="text-lg font-black text-slate-900 leading-tight tracking-tighter uppercase">ROSY CULIVELA</h1>
              <div className="flex items-center gap-2">
                <p className="text-[9px] text-sky-600 uppercase tracking-widest font-black italic">Estudante de Saúde</p>
                {isSynced && <span title="Sincronizado com a nuvem" className="text-[10px]">☁️</span>}
              </div>
            </div>
          </div>
          <nav className="hidden lg:flex items-center gap-6">
            {navItems.map(item => (
              <button
                key={item.id}
                onClick={() => setActivePage(item.id as Page)}
                className={`text-xs font-black uppercase tracking-widest transition-all px-3 py-2 rounded-xl ${activePage === item.id ? 'text-sky-600 bg-sky-50' : 'text-slate-400 hover:text-sky-500 hover:bg-slate-50'}`}
              >
                {item.label}
              </button>
            ))}
          </nav>
          <div className="flex items-center gap-4">
            <button onClick={handleLogout} className="group w-10 h-10 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-400 hover:text-red-500 hover:border-red-100 transition-all shadow-sm">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-grow">
        {isLoading && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[100] flex items-center justify-center">
            <div className="bg-white p-12 rounded-[3rem] shadow-2xl text-center animate-in zoom-in duration-300 max-w-sm">
              <div className="w-24 h-24 border-8 border-sky-100 border-t-sky-600 rounded-full animate-spin mx-auto mb-8"></div>
              <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tight mb-2">Processando Laboratório...</h3>
              <p className="text-slate-500 font-medium">Isso pode levar alguns segundos. Estamos gerando conteúdo de alta definição para você.</p>
            </div>
          </div>
        )}

        {activePage === 'home' && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
            <section className="bg-gradient-to-b from-sky-50 to-white py-24 px-4">
              <div className="max-w-4xl mx-auto text-center">
                <div className="inline-block px-6 py-2 bg-emerald-100 text-emerald-700 rounded-full text-[10px] font-black uppercase tracking-[0.2em] mb-8 shadow-sm">
                  Bem-vinda, Rosy Culivela! 👋
                </div>
                <h2 className="text-5xl md:text-7xl font-extrabold text-slate-900 mb-8 leading-[1.1] tracking-tight">
                  Atlas <span className="text-sky-600">Visual Pro.</span>
                </h2>
                <p className="text-lg text-slate-600 mb-12 max-w-2xl mx-auto leading-relaxed font-medium">
                  Sincronizado com Supabase. Gere diagramas em 4K e anime ilustrações anatômicas.
                </p>
                
                <form onSubmit={handleGeneralSearch} className="relative w-full max-w-xl mx-auto group mb-8">
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Busque órgãos ou sistemas..."
                    className="w-full pl-14 pr-32 py-6 bg-white rounded-[2rem] shadow-2xl border-2 border-transparent focus:border-sky-400 outline-none text-slate-800 transition-all text-lg font-medium"
                  />
                  <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
                  </div>
                  <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 bg-slate-900 text-white px-8 py-4 rounded-3xl font-bold hover:bg-sky-600 transition-all shadow-lg">GERAR</button>
                </form>

                <div className="flex justify-center gap-4 mb-12">
                   <div className="bg-white p-2 rounded-2xl shadow-sm border border-slate-100 flex gap-2">
                     {(["1K", "2K", "4K"] as ImageSize[]).map(size => (
                       <button
                         key={size}
                         onClick={() => setSelectedSize(size)}
                         className={`px-6 py-2 rounded-xl text-xs font-black transition-all ${selectedSize === size ? 'bg-sky-600 text-white shadow-lg shadow-sky-100' : 'text-slate-400 hover:bg-slate-50'}`}
                       >
                         {size}
                       </button>
                     ))}
                   </div>
                </div>

                {aiError && <p className="mt-6 text-red-500 text-sm font-bold bg-red-50 inline-block px-4 py-2 rounded-xl">{aiError}</p>}
              </div>
            </section>
            
            <section className="py-12 px-4 max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              <div className="bg-white p-10 rounded-[3rem] border border-slate-200 hover:shadow-2xl transition-all text-left relative overflow-hidden flex flex-col">
                <div className="bg-indigo-100 w-16 h-16 rounded-[1.5rem] flex items-center justify-center text-4xl mb-8">🎥</div>
                <h3 className="font-black text-xl mb-3 uppercase tracking-tight text-slate-800">Animador Veo</h3>
                <p className="text-sm text-slate-500 mb-8 leading-relaxed font-medium">Envie uma foto e veja a anatomia em movimento.</p>
                <div className="mt-auto">
                  <input type="file" hidden ref={fileInputRef} accept="image/*" onChange={handleVeoUpload} />
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-indigo-600 transition-all shadow-lg"
                  >
                    {veoImage ? "Trocar Imagem" : "Carregar Foto"}
                  </button>
                </div>
                {veoImage && (
                  <div className="mt-6 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <img src={veoImage} alt="Preview" className="w-full aspect-video object-cover rounded-xl mb-4" />
                    <select 
                      value={veoAspectRatio} 
                      onChange={(e) => setVeoAspectRatio(e.target.value as any)}
                      className="w-full mb-4 p-3 bg-white border border-slate-200 rounded-xl text-xs font-bold outline-none"
                    >
                      <option value="16:9">Paisagem (16:9)</option>
                      <option value="9:16">Retrato (9:16)</option>
                    </select>
                    <button 
                      onClick={handleGenerateVeo}
                      className="w-full bg-indigo-500 text-white py-4 rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-indigo-600 transition-all shadow-lg"
                    >
                      Animar Agora
                    </button>
                  </div>
                )}
                {veoVideo && (
                  <div className="mt-6">
                    <video src={veoVideo} controls className="w-full rounded-2xl shadow-2xl border-4 border-white" />
                    <p className="text-[10px] text-center mt-2 font-black text-indigo-400 uppercase tracking-widest">Vídeo Gerado com Sucesso</p>
                  </div>
                )}
              </div>

              <button onClick={() => setActivePage('human-structure')} className="bg-white p-10 rounded-[3rem] border border-slate-200 hover:shadow-2xl transition-all text-left group relative overflow-hidden">
                <div className="bg-orange-100 w-16 h-16 rounded-[1.5rem] flex items-center justify-center text-4xl mb-8 group-hover:rotate-12 transition-transform">🦴</div>
                <h3 className="font-black text-xl mb-3 uppercase tracking-tight text-slate-800">Anatomia</h3>
                <p className="text-sm text-slate-500 leading-relaxed font-medium">Explore diagramas pro de alta nitidez.</p>
                <div className="absolute -right-4 -bottom-4 text-orange-50 text-7xl font-black opacity-50">02</div>
              </button>
              
              <button onClick={() => setActivePage('symptoms')} className="bg-white p-10 rounded-[3rem] border border-slate-200 hover:shadow-2xl transition-all text-left group relative overflow-hidden">
                <div className="bg-rose-100 w-16 h-16 rounded-[1.5rem] flex items-center justify-center text-4xl mb-8 group-hover:rotate-12 transition-transform">🌡️</div>
                <h3 className="font-black text-xl mb-3 uppercase tracking-tight text-slate-800">Sintomas</h3>
                <p className="text-sm text-slate-500 leading-relaxed font-medium">Diagnósticos visuais e clínicos.</p>
                <div className="absolute -right-4 -bottom-4 text-rose-50 text-7xl font-black opacity-50">03</div>
              </button>
            </section>
          </div>
        )}

        {activePage === 'human-structure' && (
          <div className="max-w-7xl mx-auto px-4 py-12">
            <div className="mb-12 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div>
                <h2 className="text-4xl font-black text-slate-900 tracking-tight uppercase">Manual de Anatomia Pro</h2>
                <p className="text-slate-500 font-medium">Imagens em {selectedSize} de alta fidelidade para Rosy.</p>
              </div>
              <div className="bg-white p-2 rounded-2xl shadow-sm border border-slate-100 flex gap-2">
                 {(["1K", "2K", "4K"] as ImageSize[]).map(size => (
                   <button
                     key={size}
                     onClick={() => setSelectedSize(size)}
                     className={`px-4 py-2 rounded-xl text-xs font-black transition-all ${selectedSize === size ? 'bg-sky-600 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-50'}`}
                   >
                     {size}
                   </button>
                 ))}
               </div>
            </div>
            <div className="flex flex-col lg:flex-row gap-12">
              <aside className="lg:w-64 flex-shrink-0">
                <div className="lg:sticky lg:top-24">
                  <h3 className="hidden lg:block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-6 ml-4">Sistemas Corporais</h3>
                  <div className="hidden lg:flex flex-col gap-2">
                    {systemsList.map(sys => (
                      <button key={sys} onClick={() => setSelectedSystem(sys as any)} className={`w-full text-left px-6 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${selectedSystem === sys ? 'bg-sky-600 text-white shadow-xl shadow-sky-100 translate-x-2' : 'text-slate-500 hover:bg-white hover:text-sky-600'}`}>{sys}</button>
                    ))}
                  </div>
                </div>
              </aside>
              <div className="flex-grow">
                {filteredBodyParts.map(part => (
                  <div key={part.id} className="bg-white rounded-[3.5rem] border border-slate-100 overflow-hidden shadow-sm hover:shadow-2xl transition-all mb-12 flex flex-col lg:flex-row group">
                    <div className="lg:w-1/2 relative bg-slate-50 flex items-center justify-center overflow-hidden border-b lg:border-b-0 lg:border-r border-slate-100 min-h-[400px]">
                      {part.imageUrl ? (
                        <img src={part.imageUrl} alt={part.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                      ) : (
                        <div className="p-20 text-center">
                          <span className="text-9xl mb-4 block group-hover:scale-110 transition-transform">{part.icon}</span>
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Ilustração não carregada</p>
                        </div>
                      )}
                      <div className="absolute top-6 left-6 bg-white/90 backdrop-blur px-4 py-2 rounded-full shadow-sm text-[10px] font-black uppercase tracking-widest text-orange-600">{part.system}</div>
                    </div>
                    <div className="lg:w-1/2 p-10 flex flex-col justify-center">
                      <h3 className="text-4xl font-black text-slate-900 mb-8 tracking-tight italic">{part.name}</h3>
                      <div className="space-y-8">
                        <section>
                          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3">Conceito Técnico</h4>
                          <p className="text-sm text-slate-600 leading-relaxed font-medium italic border-l-4 border-orange-200 pl-6">{part.technicalFunction}</p>
                        </section>
                        <section>
                          <h4 className="text-[10px] font-black text-orange-600 uppercase tracking-[0.2em] mb-3">Função Prática</h4>
                          <p className="text-slate-800 font-bold text-lg leading-tight">{part.simpleFunction}</p>
                        </section>
                        <section className="bg-orange-50/50 p-6 rounded-[2rem] border border-orange-100">
                          <h4 className="text-[10px] font-black text-slate-700 uppercase tracking-[0.2em] mb-2 underline decoration-orange-300 underline-offset-4">Abordagem Humanizada</h4>
                          <p className="text-sm text-slate-700 leading-relaxed font-semibold italic">"{part.humanizedLink}"</p>
                        </section>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activePage === 'symptoms' && (
          <div className="max-w-7xl mx-auto px-4 py-12">
            <div className="mb-12">
              <h2 className="text-4xl font-black text-slate-900 tracking-tight uppercase">Glossário de Sintomas</h2>
              <p className="text-slate-500 font-medium">Traduzindo os sinais do corpo em cuidado humanizado.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
              {filteredSymptoms.map(symptom => (
                <SymptomCard key={symptom.id} symptom={symptom} onSelectTerm={handleSelectRelatedTerm} />
              ))}
            </div>
          </div>
        )}

        {activePage === 'terms' && (
          <div className="max-w-7xl mx-auto px-4 py-12">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
              {filteredTerms.map(term => <TermCard key={term.id} term={term} />)}
            </div>
          </div>
        )}

        {activePage === 'phrases' && (
          <div className="max-w-4xl mx-auto px-4 py-12">
             <div className="mb-12">
                <h2 className="text-4xl font-black text-slate-900 tracking-tight uppercase">Decifrador de Prontuários</h2>
                <p className="text-slate-500 font-medium">Traduza jargões hospitalares para Rosy.</p>
              </div>
            <form onSubmit={handleExplainPhrase} className="bg-white p-8 rounded-[3rem] shadow-2xl border border-slate-100 mb-12">
              <textarea value={phraseInput} onChange={(e) => setPhraseInput(e.target.value)} placeholder='Ex: "Paciente hemodinamicamente instável"' className="w-full h-40 p-6 bg-slate-50 border-2 border-slate-50 rounded-[2rem] outline-none focus:border-sky-400 focus:bg-white transition-all font-medium text-slate-800" />
              <button type="submit" className="w-full mt-8 bg-slate-900 text-white font-black py-5 rounded-[2rem] uppercase tracking-widest hover:bg-sky-600 transition-all shadow-xl">Traduzir com IA</button>
            </form>
            <div className="space-y-10">
              {phraseExplanations.map(exp => <PhraseCard key={exp.id} explanation={exp} />)}
            </div>
          </div>
        )}

        {activePage === 'history' && (
          <div className="max-w-4xl mx-auto px-4 py-16">
            <div className="flex items-center justify-between mb-12">
              <div>
                <h2 className="text-4xl font-black text-slate-900 tracking-tight uppercase">Histórico de Estudo</h2>
                <p className="text-sm text-slate-500 font-medium">As últimas descobertas de Rosy.</p>
              </div>
              {history.length > 0 && (
                <button onClick={handleClearHistory} className="bg-red-50 text-red-600 hover:bg-red-600 hover:text-white px-8 py-3 rounded-2xl text-xs font-black uppercase tracking-widest transition-all shadow-sm">Limpar Tudo</button>
              )}
            </div>
            <div className="space-y-6">
              {history.map((item) => (
                <div key={item.timestamp} className="bg-white p-8 rounded-[2rem] border border-slate-200 flex justify-between items-center group hover:border-sky-400 transition-all shadow-sm">
                  <div>
                    <span className={`text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full ${item.type === 'term' ? 'bg-sky-100 text-sky-600' : item.type === 'phrase' ? 'bg-emerald-100 text-emerald-600' : item.type === 'symptom' ? 'bg-rose-100 text-rose-600' : 'bg-orange-100 text-orange-600'}`}>{item.type}</span>
                    <h4 className="font-black text-slate-800 text-2xl mt-3 tracking-tight italic">
                      {item.type === 'term' ? (item.data as Term).name : item.type === 'phrase' ? (item.data as PhraseExplanation).originalPhrase : item.type === 'symptom' ? (item.data as Symptom).name : (item.data as BodyPart).name}
                    </h4>
                  </div>
                  <button onClick={() => removeFromHistory(item.timestamp)} className="p-3 text-slate-300 hover:text-red-500 transition-colors bg-slate-50 rounded-xl">
                    <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activePage === 'humanized' && (
          <div className="max-w-4xl mx-auto px-4 py-20">
            <h2 className="text-4xl font-black text-center mb-16 tracking-tight uppercase">Filosofia do Cuidado</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              {HUMANIZED_QUOTES.map((q, i) => (
                <div key={i} className="bg-white p-10 rounded-[3rem] border-t-8 border-sky-500 shadow-xl relative overflow-hidden group">
                  <div className="absolute top-4 right-8 text-sky-100 text-9xl font-serif select-none group-hover:scale-110 transition-transform">“</div>
                  <p className="text-slate-800 text-xl font-bold italic mb-6 leading-relaxed relative z-10">"{q.text}"</p>
                  <span className="text-xs font-black text-sky-600 uppercase tracking-widest relative z-10">— {q.author}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      <footer className="bg-slate-950 text-white py-20 px-4 mb-16 lg:mb-0">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-12 border-t border-white/5 pt-12">
          <div className="text-center md:text-left">
            <h4 className="text-3xl font-black tracking-tighter uppercase mb-2">ROSY CULIVELA</h4>
            <p className="text-slate-500 text-sm font-medium">Dicionário Essencial de Saúde • Painel Supabase Ativo</p>
          </div>
          <div className="flex flex-col items-center md:items-end gap-2">
            <div className="flex gap-8 text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">
              <span className="text-sky-500">Ciência</span>
              <span className="text-emerald-500">Cuidado</span>
              <span className="text-amber-500">Empatia</span>
            </div>
            <p className="text-[9px] text-slate-700 font-bold mt-4 uppercase tracking-[0.2em]">&copy; {new Date().getFullYear()} • TODOS OS DIREITOS RESERVADOS</p>
          </div>
        </div>
      </footer>

      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-xl border-t border-slate-200 flex justify-around items-center h-20 z-50 px-2">
        {navItems.map(item => (
          <button key={item.id} onClick={() => setActivePage(item.id as Page)} className={`flex flex-col items-center justify-center gap-1 flex-1 h-14 rounded-2xl transition-all ${activePage === item.id ? 'text-sky-600 bg-sky-50' : 'text-slate-400'}`}>
            <span className="text-2xl">{item.icon}</span>
            <span className="text-[7px] font-black uppercase tracking-tighter text-center leading-none">{item.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default App;
