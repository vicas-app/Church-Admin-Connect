import React, { useState } from 'react';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { ref, push, update } from 'firebase/database';
import { auth, database } from '../firebase';
import { User } from '../types';

interface SignupViewProps {
    onSwitchToLogin: () => void;
}

const SignupView: React.FC<SignupViewProps> = ({ onSwitchToLogin }) => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [churchName, setChurchName] = useState('');
    const [churchAbbreviation, setChurchAbbreviation] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    // Check for church ID and role in URL to determine if joining an existing church
    const [urlParams] = useState(new URLSearchParams(window.location.search));
    const [isJoining] = useState(!!urlParams.get('churchid'));
    const [churchId] = useState<string | null>(urlParams.get('churchid'));
    const [joinRole] = useState<User['role']>(() => {
        const roleParam = urlParams.get('role');
        if (roleParam === 'worker') return 'Worker';
        // Default to 'Member' for any other invite link
        return 'Member';
    });


    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setIsLoading(true);

        createUserWithEmailAndPassword(auth, email, password)
            .then(userCredential => {
                const user = userCredential.user;
                const updates: { [key: string]: any } = {};

                if (isJoining && churchId) {
                    // Logic for joining an existing church
                    const userData = {
                        name: name,
                        email: email,
                        role: joinRole, // Use role from URL
                        joinDate: new Date().toISOString(),
                        churchId: churchId
                    };
                    updates[`/users/${user.uid}`] = userData;
                    updates[`/churches/${churchId}/users/${user.uid}`] = userData;

                } else {
                    // Original logic for creating a new church
                    const newChurchRef = push(ref(database, 'churches'));
                    const newChurchId = newChurchRef.key;

                    if (!newChurchId) {
                        throw new Error("Failed to generate a unique church ID.");
                    }

                    const userData = {
                        name: name,
                        email: email,
                        role: 'Admin', // Creator of the church is Admin
                        joinDate: new Date().toISOString(),
                        churchId: newChurchId
                    };

                    updates[`/churches/${newChurchId}`] = {
                        name: churchName,
                        abbreviation: churchAbbreviation,
                        phone: phoneNumber,
                        adminId: user.uid
                    };

                    updates[`/users/${user.uid}`] = userData;
                    updates[`/churches/${newChurchId}/users/${user.uid}`] = userData;
                }

                // Perform the atomic write
                return update(ref(database), updates);
            })
            .catch((err: any) => {
                if (err.code === 'auth/email-already-in-use') {
                    setError('This email address is already in use.');
                } else {
                    setError('Failed to create an account. Please try again.');
                }
                console.error(err);
            })
            .finally(() => {
                setIsLoading(false);
            });
    };

    return (
        <div className="min-h-screen bg-brand-bg flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-brand-surface rounded-xl shadow-lg border border-brand-border p-8">
                <h1 className="text-3xl font-bold text-center text-brand-text mb-2">
                    {isJoining ? 'Join Your Church' : 'Create Account'}
                </h1>
                <p className="text-center text-brand-text-secondary mb-8">
                    {isJoining ? 'Fill in your details to get started.' : 'Join the community administration.'}
                </p>
                {error && <p className="bg-red-100 text-red-700 text-center p-3 rounded-md mb-4 border border-red-300">{error}</p>}
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="name" className="block text-sm font-medium text-brand-text-secondary mb-2">
                            Full Name
                        </label>
                        <input
                            id="name"
                            name="name"
                            type="text"
                            autoComplete="name"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full bg-gray-50 border border-brand-border rounded-lg py-2 px-4 text-brand-text placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-primary"
                            placeholder="John Doe"
                        />
                    </div>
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
                            autoComplete="new-password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full bg-gray-50 border border-brand-border rounded-lg py-2 px-4 text-brand-text placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-primary"
                            placeholder="••••••••"
                        />
                    </div>

                    {!isJoining && (
                        <>
                            <div className="pt-2 border-t border-brand-border">
                                <p className="text-center text-brand-text-secondary text-sm my-2">Church Details</p>
                            </div>
                            <div>
                                <label htmlFor="churchName" className="block text-sm font-medium text-brand-text-secondary mb-2">
                                    Church Name
                                </label>
                                <input
                                    id="churchName"
                                    name="churchName"
                                    type="text"
                                    autoComplete="organization"
                                    required={!isJoining}
                                    value={churchName}
                                    onChange={(e) => setChurchName(e.target.value)}
                                    className="w-full bg-gray-50 border border-brand-border rounded-lg py-2 px-4 text-brand-text placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-primary"
                                    placeholder="Grace Community Church"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label htmlFor="churchAbbreviation" className="block text-sm font-medium text-brand-text-secondary mb-2">
                                        Abbreviation
                                    </label>
                                    <input
                                        id="churchAbbreviation"
                                        name="churchAbbreviation"
                                        type="text"
                                        required={!isJoining}
                                        value={churchAbbreviation}
                                        onChange={(e) => setChurchAbbreviation(e.target.value)}
                                        className="w-full bg-gray-50 border border-brand-border rounded-lg py-2 px-4 text-brand-text placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-primary"
                                        placeholder="GCC"
                                    />
                                </div>
                                <div>
                                    <label htmlFor="phoneNumber" className="block text-sm font-medium text-brand-text-secondary mb-2">
                                        Phone Number
                                    </label>
                                    <input
                                        id="phoneNumber"
                                        name="phoneNumber"
                                        type="tel"
                                        autoComplete="tel"
                                        required={!isJoining}
                                        value={phoneNumber}
                                        onChange={(e) => setPhoneNumber(e.target.value)}
                                        className="w-full bg-gray-50 border border-brand-border rounded-lg py-2 px-4 text-brand-text placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-primary"
                                        placeholder="(123) 456-7890"
                                    />
                                </div>
                            </div>
                        </>
                    )}

                    <div>
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-brand-primary hover:bg-brand-primary-dark text-white font-bold py-3 px-4 rounded-lg transition-colors duration-200 disabled:bg-blue-300 disabled:cursor-not-allowed"
                        >
                           {isLoading ? 'Creating Account...' : 'Sign Up'}
                        </button>
                    </div>
                </form>
                <p className="text-center text-brand-text-secondary text-sm mt-6">
                    Already have an account?{' '}
                    <button onClick={onSwitchToLogin} className="font-medium text-brand-primary hover:text-brand-primary-dark transition-colors">
                        Log In
                    </button>
                </p>
            </div>
        </div>
    );
};

export default SignupView;