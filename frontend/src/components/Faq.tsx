import { motion, useMotionValue, useSpring, useTransform, useScroll } from "framer-motion";
import { useState, useRef } from "react";
import { 
    ChevronDown, 
    HelpCircle, 
    ShieldCheck, 
    Zap, 
    Globe, 
    Lock,
    MessageSquare
} from "lucide-react";

export const Faq = () => {
    const sectionRef = useRef<HTMLDivElement>(null);
    const [openIndex, setOpenIndex] = useState<number | null>(0);
    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);

    const { scrollYProgress } = useScroll({
        target: sectionRef,
        offset: ["start end", "end start"]
    });

    const springConfig = { damping: 25, stiffness: 150 };
    const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [10, -10]), springConfig);
    const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-10, 10]), springConfig);

    // Scroll-driven transforms
    const marqueeX = useTransform(scrollYProgress, [0, 1], [-200, 200]);
    const iconY = useTransform(scrollYProgress, [0, 1], [0, -150]);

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

    const faqs = [
        {
            question: "How does the decentralized escrow work?",
            answer: "When a project starts, the client deposits funds into a secure smart contract. These funds are locked and can only be released to the freelancer once the client approves specific milestones, or by the AI arbitrator in case of a dispute.",
            icon: <ShieldCheck className="w-5 h-5" />,
            z: 30
        },
        {
            question: "What is AI-driven arbitration?",
            answer: "Our proprietary AI engine analyzes project requirements, milestone descriptions, and submitted work files. In case of a dispute, it provides a fair, data-driven resolution based on the agreed-upon criteria, settling the escrow payout automatically.",
            icon: <Zap className="w-5 h-5" />,
            z: 50
        },
        {
            question: "Are there any platform fees?",
            answer: "We charge a minimal 1% protocol fee on successful project completions to maintain the decentralized infrastructure. There are no monthly subscriptions or hidden costs for freelancers or clients.",
            icon: <Lock className="w-5 h-5" />,
            z: 30
        },
        {
            question: "Which cryptocurrencies are supported?",
            answer: "Currently, we support ETH and USDT on the Polygon and Ethereum networks. Polygon is recommended for its significantly lower gas fees and faster transaction times.",
            icon: <Globe className="w-5 h-5" />,
            z: 50
        }
    ];

    return (
        <>
            <style>
                {`
                    @import url('https://fonts.googleapis.com/css2?family=Geist:wght@100..900&display=swap');
                    *{ font-family: "Geist", sans-serif; }
                `}
            </style>
            <section 
                ref={sectionRef}
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
                className="py-32 px-4 relative overflow-hidden perspective-2000 flex flex-col items-center"
            >
                {/* Background Scroll Parallax */}
                <div className="absolute inset-0 pointer-events-none opacity-5">
                    <motion.div style={{ x: marqueeX }} className="text-[15rem] font-black uppercase whitespace-nowrap top-20 absolute">
                        VERIFY TRUST SECURE ESCROW DISPUTE RESOLUTION
                    </motion.div>
                </div>

                {/* Floating Background Icons */}
                <motion.div 
                    style={{ y: iconY }}
                    className="absolute top-[20%] right-[15%] opacity-10 pointer-events-none"
                >
                    <HelpCircle className="w-64 h-64 text-primary" />
                </motion.div>
                <motion.div 
                    style={{ y: useTransform(scrollYProgress, [0, 1], [100, -100]) }}
                    className="absolute bottom-[10%] left-[10%] opacity-10 pointer-events-none"
                >
                    <MessageSquare className="w-48 h-48 text-indigo-500" />
                </motion.div>

                <div className="max-w-4xl w-full relative z-10">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        className="text-center mb-16 space-y-4"
                    >
                        <button className="px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] font-black uppercase tracking-[0.2em]">Knowledge Base</button>
                        <h2 className="text-4xl md:text-6xl font-black tracking-tighter">Everything you <br/><span className="text-primary">need to know.</span></h2>
                    </motion.div>

                    <div className="space-y-6 transform-style-3d">
                        {faqs.map((faq, index) => (
                            <motion.div
                                key={index}
                                style={{ 
                                    rotateX: openIndex === index ? 0 : rotateX, 
                                    rotateY: openIndex === index ? 0 : rotateY,
                                    translateZ: openIndex === index ? 100 : faq.z 
                                }}
                                className={`group relative rounded-[2.5rem] border transition-all duration-500 transform-style-3d ${
                                    openIndex === index 
                                    ? "bg-primary/10 border-primary/40 shadow-[0_20px_50px_rgba(124,58,237,0.2)]" 
                                    : "bg-card/40 border-border/50 hover:border-primary/30 hover:bg-card/60 shadow-xl"
                                }`}
                            >
                                <button
                                    onClick={() => setOpenIndex(openIndex === index ? null : index)}
                                    className="w-full p-8 flex items-center justify-between text-left transform-style-3d"
                                >
                                    <div className="flex items-center gap-6 transform-style-3d">
                                        <motion.div 
                                            style={{ translateZ: 50 }}
                                            className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-500 ${
                                                openIndex === index ? "bg-primary text-white scale-110" : "bg-primary/10 text-primary group-hover:scale-110"
                                            }`}
                                        >
                                            {faq.icon}
                                        </motion.div>
                                        <motion.span style={{ translateZ: 30 }} className="text-lg md:text-xl font-black tracking-tight">{faq.question}</motion.span>
                                    </div>
                                    <motion.div
                                        animate={{ rotate: openIndex === index ? 180 : 0 }}
                                        style={{ translateZ: 40 }}
                                    >
                                        <ChevronDown className={`w-6 h-6 transition-colors ${openIndex === index ? "text-primary" : "text-muted-foreground"}`} />
                                    </motion.div>
                                </button>

                                <motion.div
                                    initial={false}
                                    animate={{ 
                                        height: openIndex === index ? "auto" : 0,
                                        opacity: openIndex === index ? 1 : 0
                                    }}
                                    className="overflow-hidden"
                                >
                                    <div className="px-8 pb-8 pl-[5.5rem] transform-style-3d">
                                        <motion.p 
                                            style={{ translateZ: 20 }}
                                            className="text-muted-foreground text-lg leading-relaxed font-medium opacity-80"
                                        >
                                            {faq.answer}
                                        </motion.p>
                                        
                                        <motion.div 
                                            style={{ translateZ: 40 }}
                                            className="mt-6 flex gap-4"
                                        >
                                            <button className="text-xs font-black uppercase tracking-widest text-primary hover:underline flex items-center gap-2">
                                                Read Documentation <Zap className="w-3 h-3" />
                                            </button>
                                        </motion.div>
                                    </div>
                                </motion.div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>
        </>
    );
};