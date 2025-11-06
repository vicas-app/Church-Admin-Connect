import React from 'react';
import { View, User, Church } from '../types';
import { UsersIcon, TestimonyIcon, PrayerIcon, SundaySchoolIcon, CalendarIcon, DonationIcon, UserIcon, ChurchIcon } from './Icon';

interface SidebarProps {
    activeView: View;
    setActiveView: (view: View) => void;
    user: User;
    church: Church | null;
    onLogout: () => void;
}

const NavItem: React.FC<{
    view: View;
    label: string;
    IconComponent: React.FC;
    isActive: boolean;
    onClick: () => void;
}> = ({ label, IconComponent, isActive, onClick }) => (
    <li>
        <button
            onClick={onClick}
            className={`flex items-center w-full p-3 text-base font-normal rounded-lg transition-all duration-200 group ${
                isActive 
                ? 'bg-brand-primary text-white shadow-md' 
                : 'text-brand-text-secondary hover:bg-gray-100 hover:text-brand-text'
            }`}
        >
            <IconComponent />
            <span className="ml-3">{label}</span>
        </button>
    </li>
);

const Sidebar: React.FC<SidebarProps> = ({ activeView, setActiveView, user, church, onLogout }) => {
    const navItems = [
        { view: View.USERS, label: 'Users', Icon: UsersIcon },
        { view: View.TESTIMONIES, label: 'Testimonies', Icon: TestimonyIcon },
        { view: View.PRAYERS, label: 'Prayers', Icon: PrayerIcon },
        { view: View.SUNDAY_SCHOOL, label: 'Classes', Icon: SundaySchoolIcon },
        { view: View.CALENDAR, label: 'Events', Icon: CalendarIcon },
        { view: View.DONATIONS, label: 'Giving', Icon: DonationIcon },
    ];

    return (
        <aside className="w-64 fixed top-0 left-0 z-40 h-screen transition-transform -translate-x-full md:translate-x-0" aria-label="Sidebar">
            <div className="h-full px-3 py-4 overflow-y-auto bg-brand-surface border-r border-brand-border flex flex-col">
                <div className="p-4 mb-4 flex items-center space-x-3">
                    {church?.logoUrl ? (
                        <img src={church.logoUrl} alt={`${church?.name || ''} logo`} className="w-10 h-10 rounded-full object-cover border-2 border-brand-border" />
                    ) : (
                        <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center border-2 border-brand-border text-gray-400 flex-shrink-0">
                            <ChurchIcon />
                        </div>
                    )}
                    <div>
                        <h1 className="text-lg font-bold text-brand-text truncate leading-tight">{church?.name || 'Admin Connect'}</h1>
                        {church?.abbreviation && <p className="text-sm text-brand-text-secondary leading-tight">{church.abbreviation}</p>}
                    </div>
                </div>
                <ul className="space-y-2 font-medium flex-grow">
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
                </ul>
                <div className="mt-auto pt-4 border-t border-brand-border">
                    <button
                        onClick={() => setActiveView(View.PROFILE)}
                        className={`flex items-center w-full p-3 text-base font-normal rounded-lg transition-all duration-200 group ${
                            activeView === View.PROFILE
                            ? 'bg-gray-200'
                            : 'hover:bg-gray-100'
                        }`}
                    >
                        <UserIcon />
                        <div className="ml-3 text-left">
                            <p className="text-sm font-semibold text-brand-text">{user.name}</p>
                            <p className="text-xs text-brand-text-secondary">{user.role}</p>
                        </div>
                    </button>
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;