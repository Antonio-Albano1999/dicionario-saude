
import React from 'react';
import { Term } from '../types';

interface TermCardProps {
  term: Term;
}

const TermCard: React.FC<TermCardProps> = ({ term }) => {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow duration-300 flex flex-col h-full">
      <div className="p-6 flex-grow">
        <div className="flex justify-between items-start mb-4">
          <h3 className="text-xl font-bold text-slate-800 uppercase tracking-wide">
            {term.name}
          </h3>
          <span className="px-3 py-1 bg-sky-100 text-sky-700 text-xs font-semibold rounded-full uppercase shrink-0">
            {term.area}
          </span>
        </div>

        <div className="space-y-4">
          <section>
            <h4 className="text-sm font-semibold text-sky-600 mb-1 flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-sky-600 rounded-full"></span>
              Definição Técnica
            </h4>
            <p className="text-slate-600 text-sm italic leading-relaxed">
              "{term.technicalDefinition}"
            </p>
          </section>

          <section>
            <h4 className="text-sm font-semibold text-emerald-600 mb-1 flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-emerald-600 rounded-full"></span>
              Significado Simples
            </h4>
            <p className="text-slate-700 font-medium">
              {term.simpleMeaning}
            </p>
          </section>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-2 border-t border-slate-100 mt-4">
            <section>
              <h4 className="text-xs font-bold text-slate-400 uppercase mb-2">Onde se aplica</h4>
              <ul className="flex flex-wrap gap-2">
                {term.whereApplies.map((item, i) => (
                  <li key={i} className="bg-slate-50 text-slate-600 text-[10px] px-2 py-1 rounded border border-slate-100">
                    {item}
                  </li>
                ))}
              </ul>
            </section>
            <section>
              <h4 className="text-xs font-bold text-slate-400 uppercase mb-2">Quem utiliza</h4>
              <ul className="flex flex-wrap gap-2">
                {term.whoUses.map((item, i) => (
                  <li key={i} className="bg-slate-50 text-slate-600 text-[10px] px-2 py-1 rounded border border-slate-100">
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <section className="bg-sky-50 p-4 rounded-xl border border-sky-100">
            <h4 className="text-sm font-semibold text-sky-800 mb-2">Exemplo Prático</h4>
            <p className="text-sky-700 text-sm leading-relaxed">
              {term.practicalExample}
            </p>
          </section>

          {term.attention && (
            <div className="flex gap-3 items-start p-3 bg-amber-50 rounded-lg border border-amber-100">
              <span className="text-amber-500 mt-0.5">⚠️</span>
              <p className="text-amber-800 text-[11px] leading-relaxed">
                <strong>Atenção:</strong> {term.attention}
              </p>
            </div>
          )}
        </div>
      </div>
      
      {/* Meta info footer */}
      <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 text-[10px] text-slate-400 space-y-1">
        <p><strong>📚 Referência:</strong> {term.reference || 'Manual de Procedimentos Padrão'}</p>
        <div className="flex justify-between items-center">
          <span><strong>✍️ Elaborado por:</strong> {term.author || 'Equipe Educativa'}</span>
          <span><strong>📅 Data:</strong> {term.creationDate || 'N/A'}</span>
        </div>
      </div>
    </div>
  );
};

export default TermCard;
