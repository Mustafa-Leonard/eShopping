import { Shield, Lock, Eye, FileText } from 'lucide-react';

const Privacy = () => {
    return (
        <div className="min-h-screen bg-slate-50 pt-24 pb-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto bg-white rounded-3xl p-8 md:p-12 border shadow-sm">
                <div className="mb-10 text-center">
                    <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                        <Shield className="w-10 h-10 text-primary" />
                    </div>
                    <h1 className="text-4xl font-bold text-slate-900 mb-4">Privacy Policy</h1>
                    <p className="text-slate-500 font-medium">How we protect and handle your information</p>
                </div>

                <div className="space-y-10 text-slate-900 leading-relaxed">
                    <section>
                        <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                            <Eye className="w-6 h-6 text-primary" /> Information We Collect
                        </h2>
                        <p className="text-slate-600 mb-4">
                            We collect information to provide better services to our users. This includes:
                        </p>
                        <ul className="list-disc list-inside text-slate-600 space-y-2 ml-4">
                            <li>Account Details (Name, Email, Phone Number)</li>
                            <li>Delivery Addresses for order fulfillment</li>
                            <li>Secure payment information processed by our partners</li>
                            <li>Browsing activity and purchase history to provide better recommendations</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                            <Lock className="w-6 h-6 text-primary" /> Data Protection
                        </h2>
                        <p className="text-slate-600">
                            We use industry-standard encryption to protect your data during transmission and storage. We do not store sensitive payment details on our local servers; all financial transactions are handled by verified, PCI-compliant payment gateways.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                            <FileText className="w-6 h-6 text-primary" /> Your Privacy Choices
                        </h2>
                        <p className="text-slate-600">
                            You have full control over your data. You can request a copy of your stored information, update your details, or request account deletion at any time through your profile settings or by contacting our support team.
                        </p>
                    </section>
                </div>
            </div>
        </div>
    );
};

export default Privacy;
