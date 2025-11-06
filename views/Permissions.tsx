import React, { useState, useEffect } from 'react';
import { User, View } from '../types';
import { database } from '../firebase';
import { ref, onValue, set } from 'firebase/database';

interface PermissionsViewProps {
    user: User;
    onBack: () => void;
}

const defaultPermissions: Record<string, boolean> = {
    [View.TESTIMONIES]: true,
    [View.PRAYERS]: true,
    [View.SUNDAY_SCHOOL]: false,
    [View.CALENDAR]: false,
    [View.DONATIONS]: false,
    [View.USERS]: false,
};

const permissionDetails = {
    [View.USERS]: {
        label: 'User Management',
        description: 'View and manage user roles and profiles.'
    },
    [View.TESTIMONIES]: {
        label: 'Manage Testimonies',
        description: 'Approve or reject submitted testimonies.'
    },
    [View.PRAYERS]: {
        label: 'Manage Prayer Wall',
        description: 'Mark prayer requests as "prayed for".'
    },
    [View.SUNDAY_SCHOOL]: {
        label: 'Sunday School Planning',
        description: 'Add and manage Sunday school lesson notes.'
    },
    [View.CALENDAR]: {
        label: 'Event Calendar Management',
        description: 'Create and update church events.'
    },
    [View.DONATIONS]: {
        label: 'View Donations',
        description: 'Access to view donation records and summaries.'
    },
};

const PermissionToggle: React.FC<{
    label: string;
    description: string;
    isEnabled: boolean;
    onToggle: () => void;
}> = ({ label, description, isEnabled, onToggle }) => (
    <div
        onClick={onToggle}
        className="flex items-center justify-between p-4 bg-brand-surface rounded-lg cursor-pointer hover:bg-gray-50 transition-colors border border-brand-border"
    >
        <div>
            <p className="font-semibold text-brand-text">{label}</p>
            <p className="text-sm text-brand-text-secondary">{description}</p>
        </div>
        <div className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${isEnabled ? 'bg-brand-primary' : 'bg-gray-300'}`}>
            <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${isEnabled ? 'translate-x-6' : ''}`}></div>
        </div>
    </div>
);


const PermissionsView: React.FC<PermissionsViewProps> = ({ user, onBack }) => {
    const [permissions, setPermissions] = useState<Record<string, boolean>>({});
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const permissionsRef = ref(database, `permissions/${user.id}`);
        const unsubscribe = onValue(permissionsRef, (snapshot) => {
            const data = snapshot.val();
            // If user has saved permissions, use them, otherwise use defaults
            setPermissions(data || defaultPermissions);
            setIsLoading(false);
        });

        return () => unsubscribe();
    }, [user.id]);

    const handleToggle = (permissionKey: string) => {
        setPermissions(prev => ({ ...prev, [permissionKey]: !prev[permissionKey] }));
    };

    const handleSaveChanges = () => {
        const permissionsRef = ref(database, `permissions/${user.id}`);
        set(permissionsRef, permissions)
            .then(() => {
                alert('Permissions updated successfully!');
                onBack();
            })
            .catch(error => {
                console.error("Error saving permissions: ", error);
                alert('Failed to update permissions.');
            });
    };
    
    const availablePermissions = Object.keys(permissionDetails) as (keyof typeof permissionDetails)[];

    if (isLoading) {
        return <p className="text-center text-brand-text-secondary mt-8">Loading permissions...</p>;
    }

    return (
        <div className="animate-fade-in max-w-2xl mx-auto">
            <header className="flex items-center mb-4">
                 <button onClick={onBack} className="text-brand-primary hover:bg-blue-100 p-2 rounded-full mr-2 -ml-2">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"></path></svg>
                </button>
                <div>
                    <h1 className="text-xl font-bold text-brand-text">Permissions</h1>
                    <p className="text-brand-text-secondary">For {user.name}</p>
                </div>
            </header>
            
            <div className="space-y-3">
                {availablePermissions.map(key => (
                    <PermissionToggle
                        key={key}
                        label={permissionDetails[key].label}
                        description={permissionDetails[key].description}
                        isEnabled={permissions[key] ?? false}
                        onToggle={() => handleToggle(key)}
                    />
                ))}
            </div>

            <div className="mt-8">
                <button
                    onClick={handleSaveChanges}
                    className="w-full bg-brand-primary hover:bg-brand-primary-dark text-white font-bold py-3 px-4 rounded-lg transition-colors"
                >
                    Save Changes
                </button>
            </div>
        </div>
    );
};

export default PermissionsView;