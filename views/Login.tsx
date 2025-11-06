import React, { useState } from 'react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../firebase';

interface LoginViewProps {
    onSwitchToSignup: () => void;
}

const LoginView: React.FC<LoginViewProps> = ({ onSwitchToSignup }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setIsLoading(true);
        try {
            await signInWithEmailAndPassword(auth, email, password);
            // onAuthStateChanged in App.tsx will handle the redirect
        } catch (err: any) {
            setError('Failed to log in. Please check your credentials.');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-brand-bg flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-brand-surface rounded-xl shadow-lg border border-brand-border p-8">
                <h1 className="text-3xl font-bold text-center text-brand-text mb-2">Church Admin Connect</h1>
                <p className="text-center text-brand-text-secondary mb-8">Welcome back! Please log in.</p>
                {error && <p className="bg-red-100 text-red-700 text-center p-3 rounded-md mb-4 border border-red-300">{error}</p>}
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label htmlFor="email" className="block text-sm font-medium text-brand-text-secondary mb-2">
                            Email Address
                        </label>
                        <input
                            id="email"
                            name="email"
                            type="email"
                            autoComplete="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full bg-gray-50 border border-brand-border rounded-lg py-2 px-4 text-brand-text placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-primary"
                            placeholder="you@example.com"
                        />
                    </div>
                    <div>
                        <label htmlFor="password"className="block text-sm font-medium text-brand-text-secondary mb-2">
                            Password
                        </label>
                        <input
                            id="password"
                            name="password"
                            type="password"
                            autoComplete="current-password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full bg-gray-50 border border-brand-border rounded-lg py-2 px-4 text-brand-text placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-primary"
                            placeholder="••••••••"
                        />
                    </div>
                    <div>
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-brand-primary hover:bg-brand-primary-dark text-white font-bold py-3 px-4 rounded-lg transition-colors duration-200 disabled:bg-blue-300 disabled:cursor-not-allowed"
                        >
                            {isLoading ? 'Logging In...' : 'Log In'}
                        </button>
                    </div>
                </form>
                <p className="text-center text-brand-text-secondary text-sm mt-6">
                    Don't have an account?{' '}
                    <button onClick={onSwitchToSignup} className="font-medium text-brand-primary hover:text-brand-primary-dark transition-colors">
                        Sign Up
                    </button>
                </p>
            </div>
        </div>
    );
};

export default LoginView;