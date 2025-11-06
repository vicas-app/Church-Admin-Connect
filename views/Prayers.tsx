import React, { useState, useEffect } from 'react';
import { PrayerRequest } from '../types';
import { database } from '../firebase';
import { ref, onValue, update } from 'firebase/database';

const PrayerCard: React.FC<{ prayer: PrayerRequest; onTogglePrayedFor: (id: string, currentState: boolean) => void; }> = ({ prayer, onTogglePrayedFor }) => (
    <div className={`bg-brand-surface rounded-lg shadow p-4 border-l-4 ${prayer.isPrayedFor ? 'border-brand-primary' : 'border-brand-border'}`}>
        <p className="text-brand-text">{prayer.request}</p>
        <div className="flex justify-between items-center mt-3">
            <p className="text-brand-text-secondary text-xs">
                From: {prayer.isAnonymous ? 'Anonymous' : prayer.userName} &bull; {new Date(prayer.date).toLocaleDateString()}
            </p>
            <button
                onClick={() => onTogglePrayedFor(prayer.id, prayer.isPrayedFor)}
                className={`text-sm font-semibold py-1 px-3 rounded-full transition-colors ${
                    prayer.isPrayedFor
                        ? 'bg-brand-primary text-white'
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
            >
                {prayer.isPrayedFor ? 'Prayed' : 'Mark as Prayed For'}
            </button>
        </div>
    </div>
);


const PrayersView: React.FC = () => {
    const [prayers, setPrayers] = useState<PrayerRequest[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const prayersRef = ref(database, 'prayers/');
        const unsubscribe = onValue(prayersRef, (snapshot) => {
            const data = snapshot.val();
            if (data) {
                const prayerList = Object.keys(data).map(key => ({
                    id: key,
                    ...data[key]
                }));
                setPrayers(prayerList);
            } else {
                setPrayers([]);
            }
            setIsLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const togglePrayedFor = (id: string, currentState: boolean) => {
        const prayerRef = ref(database, `prayers/${id}`);
        update(prayerRef, { isPrayedFor: !currentState }).catch(console.error);
    };

    if (isLoading) {
        return <p className="text-center text-brand-text-secondary mt-8">Loading prayer requests...</p>;
    }

    const sortedPrayers = [...prayers].sort((a, b) => (a.isPrayedFor ? 1 : -1) - (b.isPrayedFor ? 1 : -1) || new Date(b.date).getTime() - new Date(a.date).getTime());

    return (
        <div className="space-y-4">
            {sortedPrayers.length > 0 ? (
                sortedPrayers.map(prayer => (
                    <PrayerCard key={prayer.id} prayer={prayer} onTogglePrayedFor={togglePrayedFor} />
                ))
            ) : (
                <p className="text-center text-brand-text-secondary mt-8">No prayer requests found.</p>
            )}
        </div>
    );
};

export default PrayersView;