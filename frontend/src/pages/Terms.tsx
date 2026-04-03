import { Shield, FileText, Scale, CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';

const Terms = () => {
    return (
        <div className="min-h-screen bg-slate-50 pt-24 pb-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto bg-white rounded-3xl p-8 md:p-12 border shadow-sm">
                <div className="mb-10 text-center">
                    <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                        <Scale className="w-10 h-10 text-primary" />
                    </div>
                    <h1 className="text-4xl font-bold text-slate-900 mb-4">Terms of Service</h1>
                    <p className="text-slate-500 font-medium">Agreement and Policies for EShopping</p>
                </div>

                <div className="space-y-12 text-slate-900 leading-relaxed">
                    <motion.section
                        initial={{ opacity: 0, y: 10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                    >
                        <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                            <CheckCircle className="w-6 h-6 text-primary" /> 1. Use of Our Services
                        </h2>
                        <p className="text-slate-600 mb-4">
                            By accessing and using EShopping, you agree to follow our terms and conditions. We provide a platform for electronics commerce and expect all users to engage in fair and honest shopping practices. Any misuse or fraudulent activity will result in immediate termination of account access.
                        </p>
                    </motion.section>

                    <motion.section
                        initial={{ opacity: 0, y: 10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                    >
                        <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                            <Shield className="w-6 h-6 text-primary" /> 2. Payments & Transactions
                        </h2>
                        <p className="text-slate-600 mb-4">
                            All orders placed through our platform are binding agreements. We accept M-Pesa, Bank Transfers, and Card payments. Orders will only be processed and dispatched once full payment is verified through our secure payment partners.
                        </p>
                    </motion.section>

                    <motion.section
                        initial={{ opacity: 0, y: 10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                    >
                        <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                            <FileText className="w-6 h-6 text-primary" /> 3. Shipping & Warranty
                        </h2>
                        <p className="text-slate-600 mb-4">
                            We offer standard and express shipping options. All products come with a manufacturer's warranty as specified on the product page. Returns are accepted within 7 days of delivery for defective items, provided they are in their original packaging.
                        </p>
                    </motion.section>
                </div>

                <div className="mt-16 pt-12 border-t text-center">
                    <p className="text-sm text-slate-500 italic">Last Updated: February 28, 2026</p>
                </div>
            </div>
        </div>
    );
};

export default Terms;
