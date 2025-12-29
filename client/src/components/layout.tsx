import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import { Terminal } from "lucide-react";

interface LayoutProps {
  children: ReactNode;
  showNav?: boolean;
}

export function Layout({ children, showNav = false }: LayoutProps) {
  const [location] = useLocation();

  return (
    <div className="min-h-screen bg-black text-white flex flex-col font-sans selection:bg-white selection:text-black">
      {showNav && (
        <header className="border-b border-white/10 bg-black/50 backdrop-blur-md sticky top-0 z-50">
          <div className="container mx-auto px-4 h-16 flex items-center justify-between">
            <Link href={location.startsWith("/admin") ? "/admin-63552" : "/projects"} className="flex items-center gap-2 font-bold text-lg tracking-tight hover:text-white/80 transition-colors">
              <img src="/logo.png" alt="LogicChef Logo" className="w-6 h-6 object-contain" />
              <span>LogicChef</span>
            </Link>
            
            <nav className="flex items-center gap-6">
              {location.startsWith("/admin") ? (
                <button 
                  onClick={() => {
                    localStorage.removeItem("logicchef_admin_key");
                    window.location.href = "/admin-login";
                  }}
                  className="text-sm text-zinc-400 hover:text-white transition-colors"
                >
                  Logout
                </button>
              ) : (
                <button 
                  onClick={() => {
                    localStorage.removeItem("logicchef_access_key");
                    window.location.href = "/";
                  }}
                  className="text-sm text-zinc-400 hover:text-white transition-colors"
                >
                  Exit
                </button>
              )}
            </nav>
          </div>
        </header>
      )}

      <main className="flex-1 w-full relative">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.3 }}
          className="w-full h-full"
        >
          {children}
        </motion.div>
      </main>

      <footer className="border-t border-white/10 py-8 text-center text-sm text-zinc-500">
        <p>© LogicChef – All Rights Reserved</p>
      </footer>
    </div>
  );
}
