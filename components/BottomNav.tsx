
import React from 'react';
import { View } from '../types';
import { UsersIcon, TestimonyIcon, PrayerIcon, SundaySchoolIcon, CalendarIcon, DonationIcon } from './Icon';

interface BottomNavProps {
    activeView: View;
    setActiveView: (view: View) => void;
}

const NavItem: React.FC<{
    view: View;
    label: string;
    IconComponent: React.FC;
    isActive: boolean;
    onClick: () => void;
}> = ({ view, label, IconComponent, isActive, onClick }) => (
    <button
        onClick={onClick}
        className={`flex flex-col items-center justify-center w-full pt-2 pb-1 transition-colors duration-200 ${
            isActive ? 'text-brand-primary' : 'text-gray-500 hover:text-brand-text'
        }`}
    >
        <IconComponent />
        <span className="text-xs mt-1">{label}</span>
    </button>
);

const BottomNav: React.FC<BottomNavProps> = ({ activeView, setActiveView }) => {
    const navItems = [
        { view: View.USERS, label: 'Users', Icon: UsersIcon },
        { view: View.TESTIMONIES, label: 'Testimonies', Icon: TestimonyIcon },
        { view: View.PRAYERS, label: 'Prayers', Icon: PrayerIcon },
        { view: View.SUNDAY_SCHOOL, label: 'Classes', Icon: SundaySchoolIcon },
        { view: View.CALENDAR, label: 'Events', Icon: CalendarIcon },
        { view: View.DONATIONS, label: 'Giving', Icon: DonationIcon },
    ];

    return (
        <nav className="fixed bottom-0 left-0 right-0 bg-brand-surface shadow-lg z-10 border-t border-brand-border md:hidden">
            <div className="flex justify-around max-w-screen-sm mx-auto">
                {navItems.map(item => (
                    <NavItem
                        key={item.view}
                        view={item.view}
                        label={item.label}
                        IconComponent={item.Icon}
                        isActive={activeView === item.view}
                        onClick={() => setActiveView(item.view)}
                    />
                ))}
            </div>
        </nav>
    );
};

export default BottomNav;