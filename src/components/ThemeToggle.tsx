import { Sun, Moon } from 'lucide-react';
import { motion } from 'motion/react';

interface ThemeToggleProps {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
}

export default function ThemeToggle({ theme, toggleTheme }: ThemeToggleProps) {
  return (
    <button
      id="theme-toggle-btn"
      onClick={toggleTheme}
      className={`p-2.5 rounded-xl border transition-colors flex items-center justify-center cursor-pointer ${
        theme === 'dark'
          ? 'bg-zinc-900 border-zinc-800 text-yellow-400 hover:bg-zinc-800 hover:text-yellow-300'
          : 'bg-zinc-100 border-zinc-200 text-zinc-800 hover:bg-zinc-200 hover:text-zinc-950'
      }`}
      aria-label="Toggle Theme"
    >
      <motion.div
        initial={{ rotate: 0, scale: 0.8 }}
        animate={{ rotate: theme === 'dark' ? 180 : 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 15 }}
      >
        {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
      </motion.div>
    </button>
  );
}
