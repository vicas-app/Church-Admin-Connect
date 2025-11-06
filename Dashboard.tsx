import React, { useState, useCallback } from 'react';
import BottomNav from './components/BottomNav';
import Sidebar from './components/Sidebar';
import { View, User, Church } from './types';
import UsersView from './views/Users';
import TestimoniesView from './views/Testimonies';
import PrayersView from './views/Prayers';
import SundaySchoolView from './views/SundaySchool';
import CalendarView from './views/Calendar';
import DonationsView from './views/Donations';
import ProfileView from './views/Profile';
import { UserIcon } from './components/Icon';


const viewTitles: { [key in View]: string } = {
    [View.USERS]: 'User Management',
    [View.TESTIMONIES]: 'Testimonies',
    [View.PRAYERS]: 'Prayer Wall',
    [View.SUNDAY_SCHOOL]: 'Sunday School',
    [View.CALENDAR]: 'Event Calendar',
    [View.DONATIONS]: 'Offering & Tithing',
    [View.PROFILE]: 'My Profile',
};

interface DashboardProps {
    user: User;
    church: Church | null;
    onLogout: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ user, church, onLogout }) => {
    const [activeView, setActiveView] = useState<View>(View.USERS);

    const renderView = useCallback(() => {
        switch (activeView) {
            case View.USERS:
                return <UsersView user={user} />;
            case View.TESTIMONIES:
                return <TestimoniesView />;
            case View.PRAYERS:
                return <PrayersView />;
            case View.SUNDAY_SCHOOL:
                return <SundaySchoolView user={user} />;
            case View.CALENDAR:
                return <CalendarView user={user} />;
            case View.DONATIONS:
                return <DonationsView />;
            case View.PROFILE:
                return <ProfileView user={user} church={church} onLogout={onLogout} />;
            default:
                return <UsersView user={user} />;
        }
    }, [activeView, onLogout, user, church]);

    return (
        <div className="min-h-screen bg-brand-bg text-brand-text font-sans flex">
            <Sidebar activeView={activeView} setActiveView={setActiveView} user={user} church={church} onLogout={onLogout} />
            
            <div className="flex-grow flex flex-col md:ml-64">
                <header className="bg-brand-surface p-4 border-b border-brand-border flex justify-between items-center sticky top-0 z-10 md:hidden">
                    <h1 className="text-xl font-bold">{viewTitles[activeView]}</h1>
                    <button onClick={() => setActiveView(View.PROFILE)} className="p-2 rounded-full hover:bg-brand-bg transition-colors">
                        <UserIcon />
                    </button>
                </header>
                
                <main className="flex-grow p-4 pb-24 md:pb-4 overflow-y-auto no-scrollbar">
                    <div className="max-w-7xl mx-auto w-full">
                         <h1 className="text-3xl font-bold hidden md:block mb-6">{viewTitles[activeView]}</h1>
                         {renderView()}
                    </div>
                </main>

                <BottomNav activeView={activeView} setActiveView={setActiveView} />
            </div>
        </div>
    );
};

export default Dashboard;