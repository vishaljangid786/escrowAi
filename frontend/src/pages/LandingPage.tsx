import { useEffect, useState, useRef } from 'react';
import {
  ArrowRight,
  ShieldCheck,
  Zap,
  Globe,
  Star,
  Quote,
  Lock,
  Cpu,
  Wallet,
  Link as LinkIcon,
  Activity,
  Database
} from 'lucide-react';
import { Button } from '../components/ui';
import { useNavigate } from 'react-router-dom';
import { motion, useSpring, useTransform, useScroll, useMotionValue } from 'framer-motion';
import { Faq } from '../components/Faq';
import { Features } from '../components/Features';

export function LandingPage() {
  const navigate = useNavigate();
  const [isHovered, setIsHovered] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Smooth mouse tracking for parallax
  const mouseX = useSpring(0, { stiffness: 40, damping: 20 });
  const mouseY = useSpring(0, { stiffness: 40, damping: 20 });

  // Exact mouse tracking for custom cursor glow
  const cursorX = useSpring(0, { stiffness: 150, damping: 25 });
  const cursorY = useSpring(0, { stiffness: 150, damping: 25 });

  const { scrollY } = useScroll();

  // Scroll-based parallax transforms
  const chainY = useTransform(scrollY, [0, 1000], [0, -300]);
  const chainRotate = useTransform(scrollY, [0, 2000], [0, 45]);
  const streamX = useTransform(scrollY, [0, 1000], [0, 100]);
  const marqueeX = useTransform(scrollY, [0, 3000], [0, -500]);
  const marquee2X = useTransform(scrollY, [0, 3000], [0, 500]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      // Normalize mouse coordinates (-1 to 1) for parallax
      const x = (e.clientX / window.innerWidth) * 2 - 1;
      const y = (e.clientY / window.innerHeight) * 2 - 1;
      mouseX.set(x);
      mouseY.set(y);

      // Exact coordinates for cursor glow
      cursorX.set(e.clientX);
      cursorY.set(e.clientY);
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [mouseX, mouseY, cursorX, cursorY]);

  // Derived parallax transforms
  const blob1X = useTransform(mouseX, [-1, 1], [-150, 150]);
  const blob1Y = useTransform(mouseY, [-1, 1], [-150, 150]);
  const blob2X = useTransform(mouseX, [-1, 1], [150, -150]);
  const blob2Y = useTransform(mouseY, [-1, 1], [150, -150]);
  const textX = useTransform(mouseX, [-1, 1], [-20, 20]);
  const textY = useTransform(mouseY, [-1, 1], [-20, 20]);
  const cardRotateX = useTransform(mouseY, [-1, 1], [5, -5]);
  const cardRotateY = useTransform(mouseX, [-1, 1], [-5, 5]);

  const testimonials = [
    {
      name: "Alex Rivera",
      role: "Senior Smart Contract Auditor",
      content: "EscrowAI completely changed how I take on freelance audits. I no longer worry about clients disappearing after the work is done.",
      rating: 5
    },
    {
      name: "Sarah Chen",
      role: "Web3 Startup Founder",
      content: "Finding reliable talent was hard, but trusting them with thousands of dollars upfront was harder. This platform creates a perfect trustless environment.",
      rating: 5
    },
    {
      name: "David Kim",
      role: "Full Stack Developer",
      content: "The zero-fee milestone system is incredible. I hit a milestone, the client approves, and the crypto is in my wallet within seconds.",
      rating: 5
    }
  ];

  return (
    <div ref={containerRef} className="min-h-screen bg-background relative overflow-x-hidden selection:bg-primary/30 selection:text-primary-foreground">

      {/* Custom Cursor Glow (visible on desktop) */}
      <motion.div
        style={{ x: cursorX, y: cursorY, translateX: '-50%', translateY: '-50%' }}
        className="fixed top-0 left-0 w-96 h-96 bg-primary/20 rounded-full blur-[120px] pointer-events-none z-50 hidden md:block"
      />

      {/* Background Scroll Parallax Elements */}
      <div className="fixed inset-0 pointer-events-none z-0">
        {/* Floating Blockchain Chain */}
        <motion.div
          style={{ y: chainY, rotate: chainRotate }}
          className="absolute top-[20%] right-[-5%] opacity-10 hidden xl:block"
        >
          <div className="flex flex-col gap-4">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="w-16 h-24 border-4 border-primary rounded-full flex items-center justify-center">
                <div className="w-2 h-10 bg-primary/20 rounded-full" />
              </div>
            ))}
          </div>
        </motion.div>

        {/* Floating Vertical Data Stream */}
        <motion.div
          style={{ x: streamX, opacity: useTransform(scrollY, [0, 500], [0.3, 0.1]) }}
          className="absolute top-0 left-[15%] h-[200vh] w-px bg-gradient-to-b from-transparent via-primary/50 to-transparent hidden lg:block"
        >
          {[1, 2, 3, 4, 5].map(i => (
            <motion.div
              key={i}
              animate={{ y: [0, 1000] }}
              transition={{ duration: 10, repeat: Infinity, delay: i * 2, ease: "linear" }}
              className="absolute top-0 -left-1 w-2 h-2 bg-primary rounded-full blur-[2px] shadow-[0_0_10px_rgba(124,58,237,0.8)]"
            />
          ))}
        </motion.div>

        {/* Ambient Floating Icons */}
        <motion.div
          style={{ y: useTransform(scrollY, [0, 2000], [0, -500]), rotate: 20 }}
          className="absolute top-[40%] left-[5%] opacity-5 hidden lg:block"
        >
          <Globe className="w-64 h-64 text-primary" />
        </motion.div>

        <motion.div
          style={{ y: useTransform(scrollY, [0, 2000], [0, -800]), rotate: -20 }}
          className="absolute top-[60%] right-[5%] opacity-5 hidden lg:block"
        >
          <Database className="w-64 h-64 text-indigo-500" />
        </motion.div>

        <div className="absolute inset-0 bg-grid-black opacity-[0.03] dark:opacity-[0.05]" />
      </div>

      {/* Hero Section */}
      <main className="relative flex-1 flex flex-col items-center text-center z-10 pt-24 lg:pt-36 pb-20 w-full max-w-7xl mx-auto overflow-visible perspective-2000">
        {/* Immersive 3D Perspective Grid */}
        <div className="absolute inset-0 pointer-events-none -z-10 overflow-hidden">
          <motion.div
            style={{
              rotateX: useTransform(mouseY, [-1, 1], [60, 45]),
              rotateY: useTransform(mouseX, [-1, 1], [-5, 5]),
              y: useTransform(mouseY, [-1, 1], [0, 50]),
            }}
            className="absolute -bottom-[20%] left-[-50%] right-[-50%] h-[100%] bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-30 transform-style-3d"
          />
        </div>

        {/* Marquee Text - Background Scroll Element */}
        <div className="absolute top-1/2 -translate-y-1/2 w-screen overflow-hidden opacity-[0.03] pointer-events-none select-none z-0">
          <motion.div style={{ x: marqueeX }} className="whitespace-nowrap text-[20rem] font-black uppercase tracking-tighter">
            Decentralized Trust Blockchain Escrow Smart Contracts Verify
          </motion.div>
          <motion.div style={{ x: marquee2X }} className="whitespace-nowrap text-[20rem] font-black uppercase tracking-tighter ml-40">
            Freelance Economy Global Infrastructure Secure Payments
          </motion.div>
        </div>

        {/* Ambient Glowing Orbs */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <motion.div
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.1, 0.2, 0.1]
            }}
            transition={{ duration: 10, repeat: Infinity }}
            className="absolute top-[20%] left-[20%] w-[400px] h-[400px] bg-primary/20 rounded-full blur-[120px]"
          />
          <motion.div
            animate={{
              scale: [1.2, 1, 1.2],
              opacity: [0.1, 0.2, 0.1]
            }}
            transition={{ duration: 12, repeat: Infinity }}
            className="absolute bottom-[20%] right-[20%] w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[150px]"
          />
        </div>

        {/* Floating 3D Elements */}
        <div className="absolute inset-0 pointer-events-none">
          <motion.div
            style={{
              x: useTransform(mouseX, [-1, 1], [-100, 100]),
              y: useTransform(mouseY, [-1, 1], [-100, 100]),
              rotateX: useTransform(mouseY, [-1, 1], [20, -20]),
              rotateY: useTransform(mouseX, [-1, 1], [-20, 20]),
            }}
            className="absolute top-40 left-[5%] transform-style-3d hidden lg:block"
          >
            <div className="w-16 h-16 bg-card/40 backdrop-blur-xl border border-white/10 rounded-2xl flex items-center justify-center shadow-2xl rotate-12">
              <ShieldCheck className="w-8 h-8 text-primary/60" />
            </div>
          </motion.div>

          <motion.div
            style={{
              x: useTransform(mouseX, [-1, 1], [150, -150]),
              y: useTransform(mouseY, [-1, 1], [150, -150]),
              rotateZ: 45
            }}
            className="absolute top-24 right-[10%] transform-style-3d hidden lg:block"
          >
            <div className="w-12 h-12 bg-primary/10 backdrop-blur-md border border-primary/20 rounded-full flex items-center justify-center shadow-lg">
              <div className="w-6 h-6 rounded-full bg-primary/40 animate-pulse" />
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-8 hover:bg-primary/20 transition-all cursor-pointer group shadow-[0_0_20px_rgba(124,58,237,0.1)] hover:shadow-[0_0_30px_rgba(124,58,237,0.3)] z-20"
        >
          <span className="flex h-2 w-2 rounded-full bg-primary animate-pulse" />
          <span className="text-[10px] sm:text-xs font-black uppercase tracking-widest text-primary">The New Standard for Freelance Trust</span>
          <ArrowRight className="w-3 h-3 text-primary group-hover:translate-x-1 transition-transform" />
        </motion.div>

        <div className="relative z-20 perspective-1000 transform-style-3d">
          <motion.h1
            style={{
              x: textX,
              y: textY,
              rotateX: cardRotateX,
              rotateY: cardRotateY,
              translateZ: 50
            }}
            className="text-5xl sm:text-7xl lg:text-9xl font-black tracking-tighter mb-8 leading-[1.05] drop-shadow-[0_20px_50px_rgba(0,0,0,0.3)]"
          >
            Decentralized <br className="hidden sm:block" />
            <span className="bg-gradient-to-br from-primary via-purple-400 to-indigo-600 bg-clip-text text-transparent filter drop-shadow-[0_0_40px_rgba(124,58,237,0.3)]">
              Escrow & Trust
            </span>
          </motion.h1>
        </div>

        {/* 3D Floating Trust Card with Depth */}
        <motion.div
          style={{
            rotateX: cardRotateX,
            rotateY: cardRotateY,
            x: useTransform(mouseX, [-1, 1], [-40, 40]),
            y: useTransform(mouseY, [-1, 1], [-40, 40]),
            translateZ: 100
          }}
          className="relative mb-16 transform-style-3d group z-20"
        >
          <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full scale-75 group-hover:scale-110 transition-transform duration-700" />

          <div className="relative bg-card/30 backdrop-blur-3xl border border-white/10 rounded-[32px] p-2 shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)] overflow-hidden">
            <div className="bg-gradient-to-br from-white/10 to-transparent p-8 rounded-[28px] relative overflow-hidden">
              <div className="absolute -top-24 -left-24 w-48 h-48 bg-primary/20 rounded-full blur-3xl" />
              <motion.p
                className="text-lg sm:text-2xl text-muted-foreground max-w-3xl font-medium px-4 leading-relaxed relative z-10"
              >
                Connect your Web3 wallet, verify your identity, and execute frictionless work agreements powered by immutable smart contracts. No middlemen, pure trust.
              </motion.p>
            </div>
          </div>

          <motion.div
            style={{ translateZ: 50 }}
            className="absolute -top-6 -right-6 w-20 h-20 bg-primary rounded-2xl shadow-2xl flex items-center justify-center transform rotate-12 group-hover:rotate-0 transition-all duration-500 hidden sm:flex"
          >
            <ShieldCheck className="w-10 h-10 text-white" />
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="flex flex-col sm:flex-row items-center gap-6 z-30"
        >
          <Button
            onClick={() => navigate('/login')}
            className="h-16 px-10 rounded-2xl font-black uppercase tracking-widest text-sm shadow-[0_30px_60px_-15px_rgba(124,58,237,0.5)] hover:scale-105 hover:shadow-[0_40px_80px_-15px_rgba(124,58,237,0.6)] transition-all duration-500 w-full sm:w-auto gap-3 relative overflow-hidden group border border-primary/50"
          >
            <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]" />
            Launch App <ArrowRight className="w-5 h-5 relative z-10" />
          </Button>
          <Button
            variant="outline"
            onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
            className="h-16 px-10 rounded-2xl font-black uppercase tracking-widest text-sm border-border/50 hover:bg-secondary/50 hover:border-primary/50 hover:text-primary transition-all duration-500 w-full sm:w-auto backdrop-blur-md shadow-xl"
          >
            Explore Platform
          </Button>
        </motion.div>

        {/* Features Bento Grid */}
        <div id="features" className="w-full mt-60 px-4 perspective-2000 transform-style-3d">
          <div className="text-center mb-16 relative">
            <motion.div
              style={{ y: useTransform(scrollY, [0, 2000], [0, -200]) }}
              className="absolute -top-20 left-1/2 -translate-x-1/2 w-64 h-64 bg-primary/20 rounded-full blur-[80px] -z-10"
            />
            <h2 className="text-3xl sm:text-5xl font-black tracking-tight mb-4">Enterprise-Grade <span className="text-primary">Features</span></h2>
            <p className="text-muted-foreground font-medium max-w-2xl mx-auto">Built from the ground up for the modern decentralized workforce.</p>
          </div>

          {/* Interactive Statistics / Counter Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-20 transform-style-3d">
            {[
              { label: "Active Escrows", val: "2.4k+", icon: LinkIcon },
              { label: "AI Resolved", val: "99.2%", icon: Activity },
              { label: "Avg. Payout", val: "0.8 ETH", icon: Zap },
              { label: "Global Users", val: "150k", icon: Globe }
            ].map((stat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ translateZ: 50, scale: 1.05 }}
                className="bg-card/30 backdrop-blur-xl border border-border/50 rounded-2xl p-6 flex flex-col items-center justify-center shadow-lg transform-style-3d"
              >
                <stat.icon className="w-6 h-6 text-primary mb-3" />
                <span className="text-2xl font-black text-foreground">{stat.val}</span>
                <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">{stat.label}</span>
              </motion.div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 transform-style-3d">
            {[
              {
                icon: ShieldCheck,
                title: "Cryptographic Escrow",
                desc: "Funds are locked in transparent smart contracts until milestones are approved by both parties. Impossible to manipulate.",
                colSpan: "md:col-span-2",
                gradient: "from-primary/20 to-purple-500/5",
                z: 40
              },
              {
                icon: Zap,
                title: "Lightning Payouts",
                desc: "Receive crypto directly to your wallet the exact second work is accepted.",
                colSpan: "md:col-span-1",
                gradient: "from-blue-500/20 to-cyan-500/5",
                z: 60
              },
              {
                icon: Lock,
                title: "Zero Middleman Risk",
                desc: "No platform freezing your funds or banning your account arbitrarily.",
                colSpan: "md:col-span-1",
                gradient: "from-orange-500/20 to-red-500/5",
                z: 60
              },
              {
                icon: Cpu,
                title: "Automated Dispute Resolution",
                desc: "Built-in decentralized arbitration ensures that if things go wrong, funds are handled fairly without massive legal fees.",
                colSpan: "md:col-span-2",
                gradient: "from-green-500/20 to-emerald-500/5",
                z: 40
              }
            ].map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.6, delay: i * 0.1 }}
                style={{
                  rotateX: cardRotateX,
                  rotateY: cardRotateY,
                  translateZ: feature.z
                }}
                className={`group p-10 rounded-[2.5rem] bg-card/40 backdrop-blur-xl border border-border/50 hover:border-primary/50 transition-all duration-500 text-left relative overflow-hidden transform-style-3d ${feature.colSpan}`}
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-700`} />

                {/* Floating Background Icon with Depth */}
                <motion.div
                  style={{ translateZ: 100 }}
                  className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 group-hover:scale-110 group-hover:rotate-12 transition-all duration-700"
                >
                  <feature.icon className="w-32 h-32 text-primary" />
                </motion.div>

                <motion.div
                  style={{ translateZ: 50 }}
                  className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-8 border border-primary/20 group-hover:bg-primary group-hover:shadow-[0_0_20px_rgba(124,58,237,0.5)] transition-all duration-500 relative z-10 transform-style-3d"
                >
                  <feature.icon className="w-8 h-8 text-primary group-hover:text-white transition-colors" />
                </motion.div>

                <div className="transform-style-3d">
                  <motion.h3 style={{ translateZ: 30 }} className="text-2xl font-black mb-4 relative z-10">{feature.title}</motion.h3>
                  <motion.p style={{ translateZ: 20 }} className="text-muted-foreground font-medium leading-relaxed opacity-80 text-lg relative z-10">{feature.desc}</motion.p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Feedback / Testimonials Section */}
        <div className="w-full mt-40 px-4 mb-20 perspective-2000 transform-style-3d">
          <div className="text-center mb-16 relative">
            <motion.div
              style={{
                rotate: useTransform(scrollY, [2000, 5000], [0, 360]),
                scale: useTransform(scrollY, [2000, 4000], [0.8, 1.2])
              }}
              className="absolute -top-20 left-1/2 -translate-x-1/2 w-[600px] h-[600px] border border-primary/5 rounded-full -z-10 flex items-center justify-center"
            >
              <div className="w-[400px] h-[400px] border border-primary/10 rounded-full flex items-center justify-center">
                <div className="w-[200px] h-[200px] border border-primary/20 rounded-full" />
              </div>
            </motion.div>

            <motion.div
              style={{ y: useTransform(scrollY, [2000, 4000], [0, -100]) }}
              className="absolute -top-10 left-1/2 -translate-x-1/2 w-48 h-48 bg-primary/20 rounded-full blur-[80px] -z-10"
            />
            <h2 className="text-3xl sm:text-5xl font-black tracking-tight mb-4">Trusted by <span className="text-primary">Pioneers</span></h2>
            <p className="text-muted-foreground font-medium max-w-2xl mx-auto">Hear what top Web3 developers and founders are saying about EscrowAI.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 transform-style-3d">
            {testimonials.map((test, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.15 }}
                style={{
                  rotateX: cardRotateX,
                  rotateY: cardRotateY,
                  translateZ: (i + 1) * 30
                }}
                className="p-8 rounded-[2rem] bg-secondary/20 border border-border/50 hover:bg-secondary/40 hover:border-primary/30 transition-all duration-300 text-left relative group transform-style-3d shadow-2xl"
              >
                <Quote className="absolute top-6 right-6 w-12 h-12 text-primary/10 group-hover:text-primary/20 transition-colors" />
                <div className="flex gap-1 mb-6">
                  {[...Array(test.rating)].map((_, j) => (
                    <Star key={j} className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                  ))}
                </div>
                <p className="text-foreground/90 font-medium leading-relaxed mb-8 italic relative z-10">"{test.content}"</p>
                <div className="flex items-center gap-4 border-t border-border/50 pt-6 relative z-10">
                  <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center font-black text-primary text-xl border border-primary/30">
                    {test.name.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-black text-sm">{test.name}</h4>
                    <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest">{test.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

      </main>

      <Features />
      <Faq />

    </div>
  );
}
