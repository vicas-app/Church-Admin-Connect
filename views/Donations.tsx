import React, { useState, useEffect } from 'react';
import { Donation } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { database } from '../firebase';
import { ref, onValue } from 'firebase/database';

const processChartData = (donations: Donation[]) => {
    const monthlyData: { [key: string]: { Tithing: number; Offering: number } } = {};
    
    donations.forEach(donation => {
        const date = new Date(donation.date);
        const monthYear = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

        if (!monthlyData[monthYear]) {
            monthlyData[monthYear] = { Tithing: 0, Offering: 0 };
        }
        monthlyData[monthYear][donation.type] += donation.amount;
    });

    return Object.keys(monthlyData).sort().slice(-4).map(key => {
         const date = new Date(key + '-02'); // Use day 2 to avoid timezone issues
         const monthName = date.toLocaleString('default', { month: 'short' });
        return {
            name: monthName,
            ...monthlyData[key]
        }
    });
}

const DonationRow: React.FC<{ donation: Donation }> = ({ donation }) => (
    <div className="bg-brand-surface p-3 rounded-lg flex justify-between items-center border border-brand-border">
        <div>
            <p className="font-semibold text-brand-text">{donation.userName}</p>
            <p className="text-xs text-brand-text-secondary">{new Date(donation.date).toLocaleDateString()}</p>
        </div>
        <div className="text-right">
             <p className="font-bold text-lg text-green-600">${donation.amount.toFixed(2)}</p>
             <span className={`px-2 py-0.5 text-xs rounded-full ${donation.type === 'Tithing' ? 'bg-indigo-100 text-indigo-800' : 'bg-sky-100 text-sky-800'}`}>
                {donation.type}
            </span>
        </div>
    </div>
);


const DonationsView: React.FC = () => {
    const [donations, setDonations] = useState<Donation[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const donationsRef = ref(database, 'donations/');
        const unsubscribe = onValue(donationsRef, (snapshot) => {
            const data = snapshot.val();
            if (data) {
                const donationList = Object.keys(data).map(key => ({
                    id: key,
                    ...data[key]
                }));
                setDonations(donationList);
            } else {
                setDonations([]);
            }
            setIsLoading(false);
        });

        return () => unsubscribe();
    }, []);
    
    if (isLoading) {
        return <p className="text-center text-brand-text-secondary mt-8">Loading donations...</p>;
    }
    
    const chartData = processChartData(donations);
    const recentDonations = [...donations].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 10);

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-xl font-bold text-brand-text mb-2">Giving Summary (Last 4 Months)</h2>
                <div className="bg-brand-surface p-4 rounded-lg h-64 border border-brand-border">
                    {chartData.length > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                <XAxis dataKey="name" stroke="#718096" fontSize={12} />
                                <YAxis stroke="#718096" fontSize={12} />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: '#ffffff',
                                        border: '1px solid #e2e8f0',
                                        color: '#2d3748'
                                    }}
                                />
                                <Bar dataKey="Tithing" fill="#667eea" />
                                <Bar dataKey="Offering" fill="#38b2ac" />
                            </BarChart>
                        </ResponsiveContainer>
                    ) : <p className="text-center text-brand-text-secondary h-full flex items-center justify-center">Not enough data for chart.</p>}
                </div>
            </div>

            <div>
                <h2 className="text-xl font-bold text-brand-text mb-2">Recent Donations</h2>
                 <div className="space-y-3">
                    {recentDonations.length > 0 ? (
                        recentDonations.map(donation => (
                            <DonationRow key={donation.id} donation={donation} />
                        ))
                    ) : (
                        <p className="text-center text-brand-text-secondary mt-8">No donations have been recorded.</p>
                    )}
                 </div>
            </div>
        </div>
    );
};

export default DonationsView;