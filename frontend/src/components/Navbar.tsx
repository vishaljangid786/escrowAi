import { User, LayoutDashboard, ShieldCheck, Home, Menu, X, Wallet, Loader2, Sparkles } from 'lucide-react';
import { Button } from './ui';
import { useAppSelector, useAppDispatch } from '../redux/hooks';
import { updateWallet } from '../redux/slices/authSlice';
import { userApi } from '../lib/api';
import { toast } from 'sonner';
import { useUser, UserButton } from '@clerk/clerk-react';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { useAccount } from 'wagmi';
import { useNavigate, useLocation } from 'react-router-dom';
import { useState } from 'react';
import ButtonHover from './ButtonHover';
export function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const { role, user } = useAppSelector(state => state.auth);
  const { isSignedIn } = useUser();
  const { status } = useAccount();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isTogglingWallet, setIsTogglingWallet] = useState(false);

  const handleToggleWallet = async () => {
    setIsTogglingWallet(true);
    try {
      const res = await userApi.toggleWalletMode();
      dispatch(updateWallet(res.data));
      toast.success(`Switched to ${res.data.walletType} mode`);
    } catch (err: any) {
      toast.error(err.message || 'Failed to toggle wallet mode');
    } finally {
      setIsTogglingWallet(false);
    }
  };

  const isReconnecting = status === 'reconnecting' || status === 'connecting';
  const isActive = (path: string) => location.pathname === path;

  const NavLinks = () => (
    <>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => { navigate('/'); setIsMobileMenuOpen(false); }}
        className={`gap-2 h-10 px-4 rounded-xl transition-all ${isActive('/') ? 'bg-primary/10 text-primary font-bold' : 'hover:bg-secondary'}`}
      >
        <LayoutDashboard className="w-4 h-4" /> Dashboard
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => { navigate('/showcase'); setIsMobileMenuOpen(false); }}
        className={`gap-2 h-10 px-4 rounded-xl transition-all ${isActive('/showcase') ? 'bg-primary/10 text-primary font-bold' : 'hover:bg-secondary'}`}
      >
        <Sparkles className="w-4 h-4" /> Showcase
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => { navigate('/profile'); setIsMobileMenuOpen(false); }}
        className={`gap-2 h-10 px-4 rounded-xl transition-all ${isActive('/profile') ? 'bg-primary/10 text-primary font-bold' : 'hover:bg-secondary'}`}
      >
        <User className="w-4 h-4" /> Profile
      </Button>
    </>
  );

  return (
    <>
      <nav className="border-b bg-card/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 sm:h-20 flex items-center justify-between">
          {/* Logo Section */}
          <div className="flex items-center gap-3 cursor-pointer group" onClick={() => navigate('/')}>
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-primary rounded-2xl flex items-center justify-center shadow-lg shadow-primary/30 group-hover:rotate-6 transition-transform">
              <span className="text-xl sm:text-2xl font-black text-white italic">E</span>
            </div>
            <div className="hidden xs:block">
              <span className="text-xl font-black tracking-tight bg-gradient-to-r from-foreground to-foreground/60 bg-clip-text text-transparent">EscrowAI</span>
              <div className="flex items-center gap-1 text-[8px] sm:text-[10px] text-muted-foreground uppercase font-black tracking-widest">
                <ShieldCheck className="w-3 h-3 text-primary" />
                Decentralized Trust
              </div>
            </div>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-2">
            {isSignedIn && <NavLinks />}
            {isSignedIn && (
                <ButtonHover label={role ?? ""} pulse primary='primary' />
            )}
          </div>


          {/* Action Area */}
          <div className="flex items-center gap-2 sm:gap-4">
            {isSignedIn && user && (
              <div className="hidden sm:flex items-center gap-3">
                <div className="flex flex-col items-end">
                  <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-1">
                    {user.walletType === 'DEMO' ? <><span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" /> Demo Mode</> : 'Real Wallet'}
                  </span>
                  {user.walletType === 'DEMO' && (
                    <span className="text-xs font-bold text-primary">
                      {user.demoBalance} ¢ <span className="text-muted-foreground ml-1">| {user.lockedBalance} 🔒</span>
                    </span>
                  )}
                </div>
                <Button
                  variant={user.walletType === 'DEMO' ? 'default' : 'outline'}
                  size="sm"
                  className={`h-9 px-3 rounded-xl gap-2 transition-all ${user.walletType === 'DEMO' ? 'shadow-lg shadow-primary/20' : ''}`}
                  onClick={handleToggleWallet}
                  disabled={isTogglingWallet}
                >
                  {isTogglingWallet ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wallet className="w-4 h-4" />}
                  {user.walletType === 'DEMO' ? 'DEMO' : 'REAL'}
                </Button>
              </div>
            )}

            {isSignedIn && (
              <div className="flex items-center gap-2 sm:gap-4  border-l pl-4 border-border/50">
                <div className="scale-75 sm:scale-100 origin-right">
                  {isReconnecting ? (
                    <div className="h-10 w-36 rounded-xl bg-secondary/60 animate-pulse border border-border" />
                  ) : (
                  <>
                    <ConnectButton
                      accountStatus="avatar"
                      showBalance={false}
                    /></>
                  )}
                </div>

                <div className="">
                  <UserButton
                    afterSignOutUrl="/"
                    appearance={{
                      elements: {
                        userButtonAvatarBox: "w-9 h-9 sm:w-10 sm:h-10 border-2 border-primary/20 hover:border-primary/50 transition-all shadow-lg"
                      }
                    }}
                  />
                </div>
                <button
                  onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                  className="md:hidden p-2 rounded-xl bg-secondary/50 text-foreground hover:bg-secondary transition-colors"
                >
                  {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Slide-down Menu */}
        {isMobileMenuOpen && (isSignedIn) && (
          <div className="md:hidden border-t bg-card animate-in slide-in-from-top duration-300">
            <div className="container mx-auto px-4 py-6 flex flex-col gap-4">
              <NavLinks />
              <div className="h-px bg-border/50 w-full my-2" />
              <div className="flex items-center justify-between px-2">
                <span className="text-xs font-bold text-muted-foreground uppercase">Current Identity</span>
                <div className="flex items-center gap-2 bg-primary/10 px-3 py-1 rounded-full border border-primary/20">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                  <span className="text-[10px] font-black text-primary uppercase tracking-widest">{role || 'GUEST'}</span>
                </div>
              </div>
              <div className="xs:hidden mt-4 pt-4 border-t flex justify-center">
                <UserButton afterSignOutUrl="/" />
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Bottom Navigation for Mobile (Optional/Alternative) */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-card/80 backdrop-blur-xl border-t border-border/50 z-50 flex items-center justify-around px-4 pb-safe">
        <button
          onClick={() => navigate('/')}
          className={`flex flex-col items-center gap-1 transition-all ${isActive('/') ? 'text-primary scale-110' : 'text-muted-foreground'}`}
        >
          <Home className="w-6 h-6" />
          <span className="text-[10px] font-bold uppercase tracking-tighter">Home</span>
        </button>
        <button
          onClick={() => navigate('/profile')}
          className={`flex flex-col items-center gap-1 transition-all ${isActive('/profile') ? 'text-primary scale-110' : 'text-muted-foreground'}`}
        >
          <User className="w-6 h-6" />
          <span className="text-[10px] font-bold uppercase tracking-tighter">Profile</span>
        </button>
        <div className="xs:hidden">
          <UserButton afterSignOutUrl="/" />
        </div>
      </div>
    </>
  );
}
