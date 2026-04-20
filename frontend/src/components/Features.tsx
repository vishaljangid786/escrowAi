import { motion, useMotionValue, useSpring, useTransform, useScroll } from 'framer-motion';
import { useRef } from 'react';
import { 
    ShieldCheck, 
    Cpu, 
    Layers, 
    Wallet, 
    Sparkles, 
    Zap,
    Link as LinkIcon,
    Terminal,
    Code2
} from 'lucide-react';

export const Features = () => {
    const sectionRef = useRef<HTMLDivElement>(null);
    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);

    const { scrollYProgress } = useScroll({
        target: sectionRef,
        offset: ["start end", "end start"]
    });

    const springConfig = { damping: 20, stiffness: 150 };
    const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [15, -15]), springConfig);
    const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-15, 15]), springConfig);

    // Scroll-driven transforms for internal elements
    const marqueeX = useTransform(scrollYProgress, [0, 1], [0, -400]);
    const floatingY = useTransform(scrollYProgress, [0, 1], [0, -200]);

    const handleMouseMove = (e: React.MouseEvent) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        mouseX.set(x);
        mouseY.set(y);
    };

    const handleMouseLeave = () => {
        mouseX.set(0);
        mouseY.set(0);
    };

    const featuresData = [
        {
            icon: <ShieldCheck className="w-6 h-6" />,
            title: "Decentralized Escrow",
            description: "Securely lock funds in smart contracts. Payments are only released when milestones are met, ensuring total trust.",
            z: 40
        },
        {
            icon: <Cpu className="w-6 h-6" />,
            title: "AI Arbitration",
            description: "Fair, automated dispute resolution. Our AI analyzes deliverables against requirements to settle conflicts instantly.",
            z: 60
        },
        {
            icon: <Layers className="w-6 h-6" />,
            title: "Smart Milestones",
            description: "Break down complex projects into trackable steps. Manage delivery, feedback, and payments with granular precision.",
            z: 40
        },
        {
            icon: <Wallet className="w-6 h-6" />,
            title: "Web3 Integration",
            description: "Connect your favorite wallet. Receive payments directly in ETH on the Polygon network with minimal fees.",
            z: 60
        },
        {
            icon: <Sparkles className="w-6 h-6" />,
            title: "Expert Showcases",
            description: "Highlight your specialized Web3 skills. A public feed of technical expertise to attract high-value corporate clients.",
            z: 40
        },
        {
            icon: <Zap className="w-6 h-6" />,
            title: "Zero-Risk Sandbox",
            description: "Switch to Demo Mode to test the full escrow and bidding workflow using simulated funds before going live.",
            z: 60
        }
    ];

    return (
        <>
            <style>
                {`@import url("https://fonts.googleapis.com/css2?family=Poppins:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&display=swap");

                * {
                    font-family: "Poppins", sans-serif;
                }`}
            </style>

            <section 
                ref={sectionRef}
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
                className="py-32 px-4 flex flex-col justify-center items-center gap-6 perspective-2000 relative overflow-hidden"
            >
                {/* Scroll-Driven Horizontal Protocol Bar */}
                <div className="absolute top-20 w-full overflow-hidden opacity-5 whitespace-nowrap pointer-events-none">
                    <motion.div style={{ x: marqueeX }} className="text-9xl font-black uppercase tracking-tighter">
                        SOL EVM POLYGON ERC20 SMART CONTRACTS BLOCKCHAIN PROTOCOL 
                    </motion.div>
                </div>

                {/* Floating Background Connectors */}
                <motion.div 
                    style={{ y: floatingY }}
                    className="absolute top-[30%] left-[10%] opacity-10 pointer-events-none"
                >
                    <Terminal className="w-48 h-48 text-primary" />
                </motion.div>
                <motion.div 
                    style={{ y: useTransform(scrollYProgress, [0, 1], [100, -100]) }}
                    className="absolute bottom-[20%] right-[10%] opacity-10 pointer-events-none"
                >
                    <Code2 className="w-64 h-64 text-indigo-500" />
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    className='relative z-10'
                >
                    <button className='px-4 h-8 border border-primary/20 bg-primary/5 text-primary text-xs rounded-full font-bold uppercase tracking-wider mb-4'>Core Infrastructure</button>
                </motion.div>
                
                <h2 className="text-3xl md:text-[50px]/12 font-black text-foreground max-w-2xl text-center leading-tight tracking-tight relative z-10">The Future of Freelance Governance.</h2>
                <p className='text-base/7 text-muted-foreground max-w-xl text-center font-medium relative z-10'>Eliminate middleman fees and trust issues with our blockchain-powered escrow and AI arbitration engine.</p>
                
                <div className="relative max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mt-12 transform-style-3d z-10">
                    {featuresData.map((feature, index) => (
                        <motion.div 
                            key={index} 
                            style={{ rotateX, rotateY, translateZ: feature.z }}
                            className='bg-card/40 border border-border rounded-[2.5rem] p-10 space-y-6 hover:border-primary/50 transition-colors duration-500 glass group transform-style-3d shadow-[0_30px_60px_-15px_rgba(0,0,0,0.3)]'
                        >
                            <motion.div 
                                style={{ translateZ: 80 }}
                                className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all duration-500 shadow-[0_10px_30px_rgba(124,58,237,0.3)] transform-style-3d"
                            >
                                <div className="relative z-10">{feature.icon}</div>
                            </motion.div>
                            <div className="transform-style-3d">
                                <motion.h3 style={{ translateZ: 50 }} className='font-black text-2xl text-foreground mb-4 tracking-tight'>{feature.title}</motion.h3>
                                <motion.p style={{ translateZ: 30 }} className='text-sm/7 text-muted-foreground font-medium opacity-80'>{feature.description}</motion.p>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </section>
        </>
    )
}