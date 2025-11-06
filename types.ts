


export enum View {
    USERS = 'USERS',
    TESTIMONIES = 'TESTIMONIES',
    PRAYERS = 'PRAYERS',
    SUNDAY_SCHOOL = 'SUNDAY_SCHOOL',
    CALENDAR = 'CALENDAR',
    DONATIONS = 'DONATIONS',
    PROFILE = 'PROFILE',
}

export interface User {
    id: string;
    name: string;
    email: string;
    role: 'Admin' | 'Worker' | 'Member';
    joinDate: string;
    churchId: string;
}

export interface Church {
    id: string;
    name: string;
    abbreviation: string;
    phone: string;
    adminId: string;
    logoUrl?: string;
}

export interface Testimony {
    id: string;
    userName: string;
    title: string;
    content: string;
    date: string;
    status: 'Pending' | 'Approved' | 'Rejected';
}

export interface PrayerRequest {
    id:string;
    userName: string;
    request: string;
    date: string;
    isAnonymous: boolean;
    isPrayedFor: boolean;
}

export interface CalendarEvent {
    id: string;
    title: string;
    description: string;
    startDate: Date;
    endDate: Date;
    category: 'Service' | 'Meeting' | 'Community';
}

export interface SundaySchoolLesson {
    id: string;
    title: string;
    topic: string;
    memoryVerse: string;
    bibleReading: string;
    body: string;
    date: string;
    hidden?: boolean;
}

export interface Donation {
    id: string;
    userName: string;
    amount: number;
    type: 'Offering' | 'Tithing';
    date: string;
}