import React, { useState, useEffect } from 'react';
import { Testimony } from '../types';
import { database } from '../firebase';
import { ref, onValue, update } from 'firebase/database';

const StatusBadge: React.FC<{ status: Testimony['status'] }> = ({ status }) => {
    const baseClasses = 'px-3 py-1 text-xs font-semibold rounded-full';
    switch (status) {
        case 'Approved':
            return <span className={`${baseClasses} bg-green-100 text-green-800`}>Approved</span>;
        case 'Pending':
            return <span className={`${baseClasses} bg-yellow-100 text-yellow-800`}>Pending</span>;
        case 'Rejected':
            return <span className={`${baseClasses} bg-red-100 text-red-800`}>Rejected</span>;
        default:
            return null;
    }
};


const TestimonyCard: React.FC<{ testimony: Testimony; onUpdateStatus: (id: string, status: Testimony['status']) => void; }> = ({ testimony, onUpdateStatus }) => {
    const [expanded, setExpanded] = useState(false);
    return (
        <div className="bg-brand-surface rounded-lg shadow p-4 border border-brand-border">
            <div className="flex justify-between items-start">
                <div>
                    <h3 className="font-bold text-brand-text text-lg">{testimony.title}</h3>
                    <p className="text-brand-text-secondary text-sm">By: {testimony.userName} on {new Date(testimony.date).toLocaleDateString()}</p>
                </div>
                <StatusBadge status={testimony.status} />
            </div>
            <p onClick={() => setExpanded(!expanded)} className={`text-gray-600 mt-2 ${!expanded ? 'line-clamp-2' : ''} cursor-pointer`}>
                {testimony.content}
            </p>
            {testimony.status === 'Pending' && (
                <div className="flex justify-end space-x-2 mt-4">
                    <button onClick={() => onUpdateStatus(testimony.id, 'Rejected')} className="bg-red-600 hover:bg-red-700 text-white font-bold py-1 px-3 rounded text-sm transition-colors">Reject</button>
                    <button onClick={() => onUpdateStatus(testimony.id, 'Approved')} className="bg-green-600 hover:bg-green-700 text-white font-bold py-1 px-3 rounded text-sm transition-colors">Approve</button>
                </div>
            )}
        </div>
    );
};


const TestimoniesView: React.FC = () => {
    const [testimonies, setTestimonies] = useState<Testimony[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [filter, setFilter] = useState<Testimony['status'] | 'All'>('All');

    useEffect(() => {
        const testimoniesRef = ref(database, 'testimonies/');
        const unsubscribe = onValue(testimoniesRef, (snapshot) => {
            const data = snapshot.val();
            if (data) {
                const testimonyList = Object.keys(data).map(key => ({
                    id: key,
                    ...data[key]
                }));
                setTestimonies(testimonyList.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
            } else {
                setTestimonies([]);
            }
            setIsLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const updateStatus = (id: string, status: Testimony['status']) => {
        const testimonyRef = ref(database, `testimonies/${id}`);
        update(testimonyRef, { status }).catch(console.error);
    };
    
    const filteredTestimonies = testimonies.filter(t => filter === 'All' || t.status === filter);

    if (isLoading) {
        return <p className="text-center text-brand-text-secondary mt-8">Loading testimonies...</p>;
    }

    return (
        <div className="space-y-4">
            <div className="flex space-x-2 bg-brand-bg p-1 rounded-lg border border-brand-border">
                {(['All', 'Pending', 'Approved', 'Rejected'] as const).map(f => (
                    <button 
                        key={f}
                        onClick={() => setFilter(f)}
                        className={`w-full py-2 text-sm font-semibold rounded-md transition-colors ${filter === f ? 'bg-brand-primary text-white shadow' : 'text-brand-text-secondary hover:bg-gray-200'}`}
                    >
                        {f}
                    </button>
                ))}
            </div>
            {filteredTestimonies.length > 0 ? (
                filteredTestimonies.map(testimony => (
                    <TestimonyCard key={testimony.id} testimony={testimony} onUpdateStatus={updateStatus} />
                ))
            ) : (
                <p className="text-center text-brand-text-secondary mt-8">No testimonies found for this filter.</p>
            )}
        </div>
    );
};

export default TestimoniesView;