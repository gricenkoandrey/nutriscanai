import React, { useState } from 'react';
import { Key, ArrowRight, ExternalLink, ShieldCheck, X, CheckCircle } from 'lucide-react';

interface ApiKeyModalProps {
  onSave: (key: string, remember: boolean) => void;
  onClose: () => void;
}

export const ApiKeyModal: React.FC<ApiKeyModalProps> = ({ onSave, onClose }) => {
  const [inputKey, setInputKey] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputKey.trim().length > 10) {
      setIsSuccess(true);
      setTimeout(() => {
        onSave(inputKey.trim(), rememberMe);
      }, 1500);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-md animate-fade-in">
      <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-md overflow-hidden relative transition-all duration-300">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-ios-blue to-ios-green"></div>
        
        {!isSuccess && (
          <button 
              onClick={onClose}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors active:scale-90 duration-200"
          >
              <X className="w-5 h-5" />
          </button>
        )}

        <div className="p-8">
          {isSuccess ? (
            <div className="flex flex-col items-center justify-center py-8 animate-fade-in">
              <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mb-6 shadow-sm border border-green-100 scale-110">
                <CheckCircle className="w-10 h-10 text-ios-green animate-bounce" />
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mb-2">Успешно!</h3>
              <p className="text-slate-500 font-medium">Ваш API ключ сохранен</p>
            </div>
          ) : (
            <>
              <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mb-6 mx-auto border border-blue-100">
                <Key className="w-8 h-8 text-ios-blue" />
              </div>

              <h2 className="text-2xl font-bold text-center text-slate-900 mb-2">
                API Ключ
              </h2>
              <p className="text-center text-slate-500 mb-8 text-sm leading-relaxed">
                Введите ваш ключ Gemini API для доступа к премиум функциям анализа.
              </p>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400 ml-1">
                    Ваш API Key
                  </label>
                  <div className="relative">
                    <input
                      type="password"
                      value={inputKey}
                      onChange={(e) => setInputKey(e.target.value)}
                      placeholder="AIzaSy..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 pl-11 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-ios-blue focus:ring-2 focus:ring-blue-100 transition-all font-mono text-sm"
                      autoFocus
                    />
                    <ShieldCheck className="w-5 h-5 text-slate-400 absolute left-3.5 top-3.5" />
                  </div>
                </div>

                <div 
                  className="flex items-center space-x-2 cursor-pointer group select-none" 
                  onClick={() => setRememberMe(!rememberMe)}
                >
                  <div className={`w-5 h-5 rounded flex items-center justify-center border transition-all ${rememberMe ? 'bg-ios-blue border-ios-blue' : 'bg-transparent border-slate-300'}`}>
                    {rememberMe && (
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M10 3L4.5 8.5L2 6" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    )}
                  </div>
                  <span className="text-sm text-slate-500 font-medium group-hover:text-slate-700 transition-colors">Запомнить меня</span>
                </div>

                <button
                  type="submit"
                  disabled={inputKey.length < 10}
                  className="w-full bg-slate-900 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-slate-200 active:scale-[0.98] duration-200"
                >
                  <span>Сохранить</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              <div className="mt-6 pt-6 border-t border-slate-200 text-center">
                <a
                  href="https://aistudio.google.com/app/apikey"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-ios-blue hover:text-blue-600 transition-colors active:scale-95 duration-200"
                >
                  <span>Получить бесплатный ключ</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};