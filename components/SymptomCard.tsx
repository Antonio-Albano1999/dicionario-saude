
import React from 'react';
import { Symptom } from '../types';

interface SymptomCardProps {
  symptom: Symptom;
  onSelectTerm?: (termName: string) => void;
}

const SymptomCard: React.FC<SymptomCardProps> = ({ symptom, onSelectTerm }) => {
  const severityColors = {
    'Baixo': 'bg-emerald-100 text-emerald-700',
    'Moderado': 'bg-amber-100 text-amber-700',
    'Alto': 'bg-red-100 text-red-700'
  };

  return (
    <div className="bg-white rounded-[3rem] border border-slate-100 overflow-hidden shadow-sm hover:shadow-2xl transition-all flex flex-col group">
      <div className="p-8 flex-grow">
        <div className="flex justify-between items-start mb-6">
          <div className="bg-slate-50 w-20 h-20 rounded-[2rem] flex items-center justify-center text-5xl shadow-inner group-hover:scale-110 transition-transform">
            {symptom.icon}
          </div>
          <span className={`px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.2em] ${severityColors[symptom.severityLevel]}`}>
            Risco: {symptom.severityLevel}
          </span>
        </div>

        <h3 className="text-3xl font-black text-slate-900 mb-4 tracking-tight">{symptom.name}</h3>
        <p className="text-slate-600 mb-8 font-medium leading-relaxed">{symptom.description}</p>

        <div className="space-y-6">
          <section>
            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3">Causas Comuns</h4>
            <div className="flex flex-wrap gap-2">
              {symptom.potentialCauses.map((cause, i) => (
                <span key={i} className="bg-slate-50 text-slate-600 text-xs px-3 py-1.5 rounded-xl border border-slate-100 font-semibold">
                  {cause}
                </span>
              ))}
            </div>
          </section>

          <section>
            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3">Termos Relacionados</h4>
            <div className="flex flex-wrap gap-2">
              {symptom.relatedTerms.map((term, i) => (
                <button 
                  key={i} 
                  onClick={() => onSelectTerm?.(term)}
                  className="bg-sky-50 text-sky-600 text-xs px-3 py-1.5 rounded-xl border border-sky-100 font-black uppercase tracking-wider hover:bg-sky-600 hover:text-white transition-all"
                >
                  {term}
                </button>
              ))}
            </div>
          </section>
        </div>
      </div>

      <div className="bg-emerald-50/50 p-8 border-t border-slate-100">
        <h4 className="text-[10px] font-black text-emerald-700 uppercase tracking-[0.2em] mb-3">Conselho Humanizado</h4>
        <p className="text-sm text-emerald-800 leading-relaxed font-bold italic">
          "{symptom.humanizedAdvice}"
        </p>
      </div>
    </div>
  );
};

export default SymptomCard;
