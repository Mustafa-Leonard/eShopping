import { ShieldCheck, Zap, Globe, Heart } from 'lucide-react';
import { motion } from 'framer-motion';

const values = [
    { icon: Zap, title: "Speed & Reliability", desc: "Our platform ensures your orders are processed instantly for the fastest possible delivery." },
    { icon: ShieldCheck, title: "Secure Shopping", desc: "Every transaction is protected. We use industry-standard encryption to keep your data safe." },
    { icon: Globe, title: "Direct Sourcing", desc: "We connect top hardware manufacturers directly to consumers, cutting out unnecessary costs." },
    { icon: Heart, title: "Tech Passion", desc: "Driven by our love for electronics, we curate the best gear from around the world." }
];

const About = () => {
    return (
        <div className="min-h-screen bg-slate-50 pt-24 pb-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto space-y-20">

                <div className="text-center max-w-3xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        <h1 className="text-5xl md:text-6xl font-bold text-slate-900 mb-6">About EShopping</h1>
                        <p className="text-xl text-slate-500 leading-relaxed font-medium mb-12">
                            We are Kenya's leading destination for premium electronics. Our mission is to make advanced technology accessible, secure, and affordable for everyone. From custom computing setups to the latest mobile devices, we provide curated high-end tech for professionals and enthusiasts alike.
                        </p>
                    </motion.div>
                </div>

                <motion.div
                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8"
                    initial="hidden" animate="visible"
                    variants={{
                        hidden: { opacity: 0 },
                        visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
                    }}
                >
                    {values.map((v, i) => (
                        <motion.div
                            key={i}
                            variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
                            className="bg-white p-10 rounded-3xl border hover:shadow-xl transition-all text-center group"
                        >
                            <div className="w-16 h-16 mx-auto bg-primary/5 rounded-2xl flex items-center justify-center mb-8 border border-primary/10 group-hover:bg-primary/10 transition-colors">
                                <v.icon className="w-8 h-8 text-primary" />
                            </div>
                            <h3 className="text-xl font-bold text-slate-800 mb-4">{v.title}</h3>
                            <p className="text-slate-500 text-sm leading-relaxed">{v.desc}</p>
                        </motion.div>
                    ))}
                </motion.div>

                <div className="bg-white p-10 md:p-16 rounded-[40px] flex flex-col md:flex-row items-center gap-16 border shadow-sm">
                    <div className="flex-1">
                        <h2 className="text-4xl font-bold text-slate-900 mb-8">Smart Shopping Experience</h2>
                        <p className="text-slate-600 mb-10 text-lg leading-relaxed">
                            We leverage intelligent systems to personalize your shopping journey. Our smart assistant helps you find exactly what you need based on your preferences and previous searches, predicting the gear you'll need for your work or play.
                        </p>
                        <button className="btn-primary h-14 px-10 text-xs font-bold uppercase tracking-widest rounded-2xl flex items-center gap-3">
                            <Zap size={18} />
                            How it works
                        </button>
                    </div>
                    <div className="flex-1 relative aspect-square w-full max-w-sm shrink-0">
                        <div className="absolute inset-0 bg-primary/10 rounded-[4rem] blur-[80px] animate-pulse"></div>
                        <img
                            src="https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=80"
                            alt="Premium Technology"
                            className="relative z-10 w-full rounded-[3rem] border-8 border-slate-50 shadow-2xl"
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default About;
