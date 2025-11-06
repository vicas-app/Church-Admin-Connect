import React, { useRef, useState } from 'react';
import { User, Church } from '../types';
import { database } from '../firebase';
import { ref as dbRef, set } from 'firebase/database';
import { ChurchIcon } from '../components/Icon';


interface ProfileViewProps {
    user: User;
    church: Church | null;
    onLogout: () => void;
}

const ProfileView: React.FC<ProfileViewProps> = ({ user, church, onLogout }) => {
    const [isUploading, setIsUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleLogoClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file || !user.churchId) {
            return;
        }

        setIsUploading(true);

        const CLOUDINARY_URL = 'https://api.cloudinary.com/v1_1/dhojhfbsz/image/upload';
        // IMPORTANT: For this to work, create an 'unsigned' upload preset in your Cloudinary account's settings (under Upload -> Upload Presets).
        // Name the preset 'church_logos_preset' or update the name below.
        // The API Secret should NEVER be exposed in frontend code.
        const UPLOAD_PRESET = 'church_logos_preset'; 

        const formData = new FormData();
        formData.append('file', file);
        formData.append('upload_preset', UPLOAD_PRESET);
        formData.append('folder', `church/${user.churchId}`);

        try {
            const response = await fetch(CLOUDINARY_URL, {
                method: 'POST',
                body: formData,
            });

            if (!response.ok) {
                 const errorData = await response.json();
                 console.error('Cloudinary error:', errorData);
                 throw new Error('Upload to Cloudinary failed.');
            }

            const data = await response.json();
            const logoUrl = data.secure_url;

            // Save the URL to Firebase
            const logoDbRef = dbRef(database, `churches/${user.churchId}/logoUrl`);
            await set(logoDbRef, logoUrl);

        } catch (error) {
            console.error("Error uploading logo:", error);
            alert("Failed to upload logo. Please ensure your Cloudinary account is set up with an unsigned upload preset named 'church_logos_preset'.");
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <div className="flex flex-col items-center">
            <div className="bg-brand-surface p-8 rounded-lg shadow-lg border border-brand-border w-full max-w-sm text-center">
                
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    className="hidden"
                    accept="image/*"
                />
                <div className="relative w-32 h-32 mx-auto mb-4 rounded-full group">
                    {church?.logoUrl ? (
                        <img src={church.logoUrl} alt="Church Logo" className="w-full h-full object-cover rounded-full border-2 border-brand-border" />
                    ) : (
                        <div className="w-full h-full rounded-full bg-gray-100 flex items-center justify-center border-2 border-brand-border text-gray-400">
                           <ChurchIcon />
                        </div>
                    )}
                     {isUploading ? (
                        <div className="absolute inset-0 bg-black bg-opacity-50 rounded-full flex items-center justify-center">
                            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-white"></div>
                        </div>
                    ) : (
                        <div onClick={handleLogoClick} className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 rounded-full flex items-center justify-center cursor-pointer transition-all">
                            <p className="text-white opacity-0 group-hover:opacity-100 text-sm font-semibold">Change Logo</p>
                        </div>
                    )}
                </div>

                <h2 className="text-xl font-bold text-brand-text">{church?.name || 'Your Church'}</h2>
                {church?.abbreviation && <p className="text-brand-text-secondary -mt-1 mb-4">{church.abbreviation}</p>}
                <h3 className="text-2xl font-bold text-brand-text mb-2">{user.name}</h3>
                <p className="text-brand-primary">{user.email}</p>
                <span className={`mt-4 inline-block px-4 py-1 text-sm font-semibold rounded-full ${
                    user.role === 'Admin' ? 'bg-blue-100 text-blue-800' : 
                    user.role === 'Worker' ? 'bg-yellow-100 text-yellow-800' : 
                    'bg-gray-100 text-gray-800'
                 }`}>
                    {user.role}
                </span>

                <div className="mt-6 text-left space-y-3 text-brand-text-secondary">
                    <div className="flex justify-between">
                        <span className="font-semibold text-brand-text">Member Since:</span>
                        <span>{new Date(user.joinDate).toLocaleDateString()}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="font-semibold text-brand-text">Permissions:</span>
                        <span>{user.role === 'Admin' ? 'Full Access' : user.role === 'Worker' ? 'Partial Access' : 'Standard Access'}</span>
                    </div>
                </div>

                <button 
                    onClick={onLogout}
                    className="mt-8 w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg transition-colors">
                    Log Out
                </button>
            </div>
        </div>
    );
};

export default ProfileView;