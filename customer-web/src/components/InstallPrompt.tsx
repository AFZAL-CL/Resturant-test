import { useState, useEffect } from 'react';
import { Download, X } from 'lucide-react';

const InstallPrompt = () => {
    const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const handler = (e: any) => {
            e.preventDefault();
            setDeferredPrompt(e);
            setIsVisible(true);
        };

        window.addEventListener('beforeinstallprompt', handler);

        return () => {
            window.removeEventListener('beforeinstallprompt', handler);
        };
    }, []);

    const handleInstallClick = async () => {
        if (!deferredPrompt) return;

        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;

        if (outcome === 'accepted') {
            setDeferredPrompt(null);
            setIsVisible(false);
        }
    };

    if (!isVisible) return null;

    return (
        <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-80 bg-white rounded-lg shadow-lg p-4 z-50 border border-orange-100 flex items-center justify-between animate-fade-in-up">
            <div className="flex items-center">
                <div className="bg-orange-100 p-2 rounded-full mr-3">
                    <Download className="w-5 h-5 text-orange-600" />
                </div>
                <div>
                    <h4 className="font-bold text-gray-800 text-sm">Install App</h4>
                    <p className="text-xs text-gray-500">Add to home screen for better experience</p>
                </div>
            </div>
            <div className="flex items-center space-x-2">
                <button
                    onClick={() => setIsVisible(false)}
                    className="p-1 text-gray-400 hover:text-gray-600"
                >
                    <X className="w-5 h-5" />
                </button>
                <button
                    onClick={handleInstallClick}
                    className="bg-orange-600 text-white px-3 py-1.5 rounded text-xs font-bold hover:bg-orange-700"
                >
                    Install
                </button>
            </div>
        </div>
    );
};

export default InstallPrompt;
