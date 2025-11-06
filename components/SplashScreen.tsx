import React from 'react';

const SplashScreen: React.FC = () => {
    return (
        <div className="min-h-screen bg-brand-bg flex flex-col items-center justify-center text-brand-text animate-fade-in">
            <div className="text-center">
                <h1 className="text-4xl font-bold mb-4">Church Admin Connect</h1>
                <div className="flex justify-center items-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-brand-primary"></div>
                </div>
                 <p className="text-brand-text-secondary mt-4">Loading application...</p>
            </div>
        </div>
    );
};

export default SplashScreen;
