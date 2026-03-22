import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';

export function Header() {
  const navigate = useNavigate();
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => setTime(new Date()), 60000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="sticky top-0 z-30 bg-bg/80 backdrop-blur-md border-b border-border safe-top">
      <div className="flex items-center justify-between px-4 py-3 max-w-2xl mx-auto">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <span className="text-2xl">💸</span>
          <span className="font-display font-bold text-xl text-white">
            Dough<span className="text-gradient">Diary</span>
          </span>
        </div>

        {/* Date + Settings */}
        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <p className="text-xs text-white font-medium">
              {format(time, 'HH:mm')}
            </p>
            <p className="text-xs text-muted">
              {format(time, 'EEE, dd MMM')}
            </p>
          </div>

          <button
            onClick={() => navigate('/settings')}
            className="w-8 h-8 rounded-lg bg-surface2 border border-border flex items-center justify-center text-muted hover:text-white hover:border-savings transition-all duration-150"
            title="Settings"
          >
            ⚙️
          </button>
        </div>
      </div>
    </header>
  );
}
