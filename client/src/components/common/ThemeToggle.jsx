import { Moon, Sun } from "lucide-react";
import { useTheme } from "../../context/ThemeContext.jsx";

const ThemeToggle = ({ className = "" }) => {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className={`inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E6DFD5] bg-white text-[#111111] transition-colors hover:border-[#111111] ${className}`}
    >
      {isDark ? (
        <Sun size={17} strokeWidth={1.8} className="text-[#F59E0B]" />
      ) : (
        <Moon size={17} strokeWidth={1.8} className="text-[#438D93]" />
      )}
    </button>
  );
};

export default ThemeToggle;
