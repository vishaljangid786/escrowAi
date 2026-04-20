import { ShieldCheck, Twitter, Github, DiscIcon as Discord } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function Footer() {
  const navigate = useNavigate();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-border/50 bg-card/50 backdrop-blur-xl mt-auto relative z-10">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand Section */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-3 cursor-pointer group" onClick={() => navigate('/')}>
              <div className="w-10 h-10 bg-primary rounded-2xl flex items-center justify-center shadow-lg shadow-primary/30 group-hover:rotate-6 transition-transform">
                <span className="text-xl font-black text-white italic">E</span>
              </div>
              <div>
                <span className="text-xl font-black tracking-tight bg-gradient-to-r from-foreground to-foreground/60 bg-clip-text text-transparent">EscrowAI</span>
                <div className="flex items-center gap-1 text-[10px] text-muted-foreground uppercase font-black tracking-widest">
                  <ShieldCheck className="w-3 h-3 text-primary" />
                  Decentralized Trust
                </div>
              </div>
            </div>
            <p className="text-sm text-muted-foreground max-w-sm font-medium leading-relaxed">
              Empowering freelancers and clients with secure, transparent, and frictionless smart contract agreements globally.
            </p>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-black uppercase tracking-widest text-xs mb-4 text-foreground/80">Platform</h4>
            <ul className="space-y-3 text-sm text-muted-foreground font-medium">
              <li><a href="#" className="hover:text-primary transition-colors">How it Works</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Smart Contracts</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Pricing</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">FAQ</a></li>
            </ul>
          </div>

          {/* Socials */}
          <div>
            <h4 className="font-black uppercase tracking-widest text-xs mb-4 text-foreground/80">Connect</h4>
            <div className="flex gap-4">
              <a href="#" className="w-10 h-10 rounded-xl bg-secondary/50 flex items-center justify-center hover:bg-primary/20 hover:text-primary transition-all text-muted-foreground">
                <Twitter className="w-4 h-4" />
              </a>
              <a href="#" className="w-10 h-10 rounded-xl bg-secondary/50 flex items-center justify-center hover:bg-primary/20 hover:text-primary transition-all text-muted-foreground">
                <Discord className="w-4 h-4" />
              </a>
              <a href="#" className="w-10 h-10 rounded-xl bg-secondary/50 flex items-center justify-center hover:bg-primary/20 hover:text-primary transition-all text-muted-foreground">
                <Github className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="pt-8 border-t border-border/50 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-medium text-muted-foreground">
          <p>&copy; {currentYear} EscrowAI Protocol. All rights reserved.</p>
          <div className="flex gap-4">
            <a href="#" className="hover:text-primary transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-primary transition-colors">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
