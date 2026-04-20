import { motion } from 'framer-motion';
import { Shield, Cpu, Zap, Globe, Activity } from 'lucide-react';

export function DashboardLoading() {
  return (
    <div className="min-h-[80vh] w-full flex flex-col items-center justify-center p-8 space-y-12 overflow-hidden relative">
      {/* Background Spatial Elements */}
      <div className="absolute inset-0 pointer-events-none">
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.1, 0.2, 0.1],
          }}
          transition={{ duration: 4, repeat: Infinity }}
          className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-primary/20 rounded-full blur-[120px]"
        />
        <motion.div
          animate={{
            scale: [1.2, 1, 1.2],
            opacity: [0.1, 0.2, 0.1],
          }}
          transition={{ duration: 4, repeat: Infinity, delay: 2 }}
          className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-blue-500/20 rounded-full blur-[120px]"
        />
      </div>

      {/* Central Core Animation */}
      <div className="relative">
        {/* Concentric Rotating Rings */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
          className="w-64 h-64 rounded-full border border-primary/20 flex items-center justify-center border-dashed"
        />
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
          className="absolute inset-0 w-64 h-64 rounded-full border border-blue-500/10 flex items-center justify-center border-dashed scale-75"
        />
        
        {/* Pulsing Core */}
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.div
            animate={{ 
              scale: [1, 1.1, 1],
              opacity: [0.5, 1, 0.5]
            }}
            transition={{ duration: 2, repeat: Infinity }}
            className="w-32 h-32 bg-gradient-to-br from-primary via-purple-500 to-blue-500 rounded-[2.5rem] flex items-center justify-center shadow-[0_0_50px_rgba(124,58,237,0.5)] border border-white/20"
          >
            <Shield className="w-16 h-16 text-white" />
          </motion.div>
        </div>

        {/* Orbiting Nodes */}
        {[Cpu, Zap, Globe, Activity].map((Icon, i) => (
          <motion.div
            key={i}
            animate={{
              rotate: 360,
            }}
            transition={{
              duration: 10 + i * 2,
              repeat: Infinity,
              ease: "linear",
            }}
            className="absolute inset-0 pointer-events-none"
          >
            <motion.div
              animate={{
                scale: [1, 1.2, 1],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                delay: i * 0.5,
              }}
              className="absolute -top-4 left-1/2 -translate-x-1/2 w-12 h-12 bg-card/80 backdrop-blur-xl border border-white/10 rounded-2xl flex items-center justify-center shadow-2xl"
            >
              <Icon className="w-6 h-6 text-primary" />
            </motion.div>
          </motion.div>
        ))}
      </div>

      {/* Loading Text with Typewriter Effect */}
      <div className="text-center space-y-4 relative z-10">
        <motion.h2
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="text-3xl font-black tracking-tighter uppercase"
        >
          Synchronizing Hub
        </motion.h2>
        <div className="flex items-center justify-center gap-2">
          <div className="h-1.5 w-1.5 rounded-full bg-primary animate-bounce" />
          <div className="h-1.5 w-1.5 rounded-full bg-primary animate-bounce [animation-delay:0.2s]" />
          <div className="h-1.5 w-1.5 rounded-full bg-primary animate-bounce [animation-delay:0.4s]" />
          <span className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em] ml-2">
            Verifying Encrypted Workstreams
          </span>
        </div>
      </div>

      {/* Skeleton Cards Grid (Faintly Visible) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-6xl opacity-20 scale-95 grayscale">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-64 bg-card rounded-[3rem] border border-white/5 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full animate-[shimmer_2s_infinite]" />
          </div>
        ))}
      </div>

      <style>{`
        @keyframes shimmer {
          100% { transform: translateX(100%); }
        }
      `}</style>
    </div>
  );
}
