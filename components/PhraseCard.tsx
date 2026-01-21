
import React from 'react';
import { PhraseExplanation } from '../types';

interface PhraseCardProps {
  explanation: PhraseExplanation;
}

const PhraseCard: React.FC<PhraseCardProps> = ({ explanation }) => {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden mb-6">
      <div className="p-6">
        <div className="mb-6">
          <h4 className="text-xs font-bold text-slate-400 uppercase mb-2">Frase Técnica</h4>
          <div className="p-4 bg-slate-50 rounded-xl border-l-4 border-slate-400">
            <p className="text-slate-800 font-medium italic">"{explanation.originalPhrase}"</p>
          </div>
        </div>

        <div className="space-y-6">
          <section>
            <h4 className="text-sm font-semibold text-sky-600 mb-1 flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-sky-600 rounded-full"></span>
              O que isso significa
            </h4>
            <p className="text-slate-700 leading-relaxed">
              {explanation.simpleMeaning}
            </p>
          </section>

          <section>
            <h4 className="text-sm font-semibold text-emerald-600 mb-1 flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-emerald-600 rounded-full"></span>
              Em palavras ainda mais simples
            </h4>
            <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100">
              <p className="text-emerald-800 font-medium">
                {explanation.evenSimpler}
              </p>
            </div>
          </section>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-100">
            <section>
              <h4 className="text-xs font-bold text-slate-400 uppercase mb-2">Onde é usada</h4>
              <ul className="flex flex-wrap gap-2">
                {explanation.whereUsed.map((item, i) => (
                  <li key={i} className="bg-slate-50 text-slate-600 text-xs px-2 py-1 rounded border border-slate-100">
                    {item}
                  </li>
                ))}
              </ul>
            </section>
            <section>
              <h4 className="text-xs font-bold text-sky-400 uppercase mb-2">Cuidado Humanizado</h4>
              <p className="text-slate-600 text-xs leading-relaxed italic">
                {explanation.humanizedApplication}
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PhraseCard;
