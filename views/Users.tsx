import React, { useState, useEffect } from 'react';
import { User } from '../types';
import Modal from '../components/Modal';
import PermissionsView from './Permissions';
import { database } from '../firebase';
import { ref, onValue, update, get } from 'firebase/database';
import { PlusIcon } from '../components/Icon';

const UserCard: React.FC<{ 
    user: User, 
    onSelect: (user: User) => void,
    onEditPermissions: (user: User) => void
}> = ({ user, onSelect, onEditPermissions }) => (
    <div className="w-full bg-brand-surface rounded-lg shadow p-4 border border-brand-border">
        <div className="w-full text-left flex items-start space-x-4">
            <button onClick={() => onSelect(user)} className="flex-grow text-left">
                <p className="font-bold text-brand-text text-lg">{user.name}</p>
                <p className="text-brand-text-secondary text-sm">{user.email}</p>
                <p className="text-gray-400 text-xs mt-1">Joined: {new Date(user.joinDate).toLocaleDateString()}</p>
            </button>
            <span className={`px-3 py-1 text-xs font-semibold rounded-full self-start ${
                user.role === 'Admin' ? 'bg-blue-100 text-blue-800' : 
                user.role === 'Worker' ? 'bg-yellow-100 text-yellow-800' : 
                'bg-gray-100 text-gray-800'
            }`}>
                {user.role}
            </span>
        </div>
        {user.role === 'Worker' && (
            <div className="mt-3 pt-3 border-t border-brand-border flex justify-end">
                <button
                    onClick={() => onEditPermissions(user)}
                    className="bg-brand-primary hover:bg-brand-primary-dark text-white font-semibold py-1 px-4 rounded-lg transition-colors text-sm"
                >
                    Permissions
                </button>
            </div>
        )}
    </div>
);

const UserProfileModal: React.FC<{
    user: User | null;
    isOpen: boolean;
    onClose: () => void;
    onUpdateRole: (userId: string, newRole: User['role']) => void;
}> = ({ user, isOpen, onClose, onUpdateRole }) => {
    
    const [currentRole, setCurrentRole] = useState<User['role'] | undefined>(user?.role);

    React.useEffect(() => {
        if(user) {
            setCurrentRole(user.role);
        }
    }, [user]);

    if (!user) return null;

    const handleSave = () => {
        if (currentRole) {
            onUpdateRole(user.id, currentRole);
        }
    };
    
    return (
        <Modal isOpen={isOpen} onClose={onClose} title="User Profile">
            <div className="flex flex-col items-center text-center space-y-4">
                <div>
                    <h2 className="text-2xl font-bold text-brand-text">{user.name}</h2>
                    <p className="text-brand-primary">{user.email}</p>
                    <p className="text-brand-text-secondary text-sm mt-1">Member Since: {new Date(user.joinDate).toLocaleDateString()}</p>
                </div>
                
                <div className="w-full pt-4 border-t border-brand-border">
                    <label htmlFor="role-select" className="block text-sm font-medium text-brand-text-secondary mb-2">Change Role</label>
                    <select
                        id="role-select"
                        value={currentRole}
                        onChange={(e) => setCurrentRole(e.target.value as User['role'])}
                        className="w-full bg-brand-bg border border-brand-border rounded-lg py-2 px-3 text-brand-text focus:outline-none focus:ring-2 focus:ring-brand-primary"
                    >
                        <option value="Member">Member</option>
                        <option value="Worker">Worker</option>
                        <option value="Admin">Admin</option>
                    </select>
                </div>

                <button 
                    onClick={handleSave}
                    className="w-full bg-brand-primary hover:bg-brand-primary-dark text-white font-bold py-2 px-4 rounded-lg transition-colors mt-4">
                    Save Changes
                </button>
            </div>
        </Modal>
    )
}

const InviteChoiceModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    onSelect: (type: 'worker' | 'member') => void;
}> = ({ isOpen, onClose, onSelect }) => {
    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Select Invitation Type">
            <div className="flex flex-col space-y-4">
                <p className="text-brand-text-secondary">
                    Choose the role for the new user you want to invite.
                </p>
                <button
                    onClick={() => onSelect('worker')}
                    className="w-full bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-3 px-4 rounded-lg transition-colors"
                >
                    Invite Worker
                </button>
                <button
                    onClick={() => onSelect('member')}
                    className="w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-4 rounded-lg transition-colors"
                >
                    Invite Member
                </button>
            </div>
        </Modal>
    );
};

const InviteLinkModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    adminId: string;
    churchId: string;
    inviteType: 'worker' | 'member';
}> = ({ isOpen, onClose, adminId, churchId, inviteType }) => {
    const [inviteUrl, setInviteUrl] = useState('');
    const [isLoadingUrl, setIsLoadingUrl] = useState(true);
    const [copied, setCopied] = useState(false);
    
    const modalTitle = `Invite New ${inviteType.charAt(0).toUpperCase() + inviteType.slice(1)}`;

    useEffect(() => {
        if (isOpen) {
            setIsLoadingUrl(true);
            setInviteUrl(''); // Reset on open
            
            const urlPath = inviteType === 'worker' ? 'url/url_admin' : 'url/url_users';

            const urlRef = ref(database, urlPath);
            get(urlRef).then((snapshot) => {
                if (snapshot.exists()) {
                    const baseUrl = snapshot.val();
                    const finalUrl = `${baseUrl}?churchid=${churchId}&uid=${adminId}&role=${inviteType}`;
                    setInviteUrl(finalUrl);
                } else {
                    console.error(`URL not found in database at path: '${urlPath}'`);
                    setInviteUrl(`Error: Invitation URL for ${inviteType} is not configured.`);
                }
            }).catch(error => {
                console.error(`Error fetching invitation URL for ${inviteType}:`, error);
                setInviteUrl('Error: Could not fetch invitation URL.');
            }).finally(() => {
                setIsLoadingUrl(false);
            });
        }
    }, [isOpen, adminId, churchId, inviteType]);

    const handleCopy = () => {
        if (!inviteUrl || inviteUrl.startsWith('Error:')) return;
        navigator.clipboard.writeText(inviteUrl).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2500);
        }).catch(err => {
            console.error('Failed to copy text: ', err);
            alert('Failed to copy link.');
        });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={modalTitle}>
            <p className="text-brand-text-secondary mb-4">
                Share this link with new members to allow them to sign up directly to your church.
            </p>
            <div className="flex items-center space-x-2">
                <input
                    type="text"
                    readOnly
                    value={isLoadingUrl ? 'Generating link...' : inviteUrl}
                    className="w-full bg-brand-bg border border-brand-border rounded-lg py-2 px-3 text-brand-text-secondary focus:outline-none"
                    aria-label="Invitation Link"
                />
                <button
                    onClick={handleCopy}
                    disabled={isLoadingUrl || !inviteUrl || inviteUrl.startsWith('Error:')}
                    className="bg-brand-primary hover:bg-brand-primary-dark text-white font-semibold py-2 px-4 rounded-lg transition-colors flex-shrink-0 min-w-[90px] disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                    {copied ? 'Copied!' : 'Copy'}
                </button>
            </div>
        </Modal>
    );
};

interface UsersViewProps {
    user: User;
}

const UsersView: React.FC<UsersViewProps> = ({ user: loggedInUser }) => {
    const [users, setUsers] = useState<User[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingPermissionsFor, setEditingPermissionsFor] = useState<User | null>(null);
    const [isInviteChoiceModalOpen, setIsInviteChoiceModalOpen] = useState(false);
    const [isInviteLinkModalOpen, setIsInviteLinkModalOpen] = useState(false);
    const [inviteType, setInviteType] = useState<'worker' | 'member' | null>(null);

    useEffect(() => {
        if (!loggedInUser.churchId) {
            console.error("No churchId found for the current user. Cannot fetch users.");
            setIsLoading(false);
            return;
        }
        const usersRef = ref(database, `churches/${loggedInUser.churchId}/users/`);
        const unsubscribe = onValue(usersRef, (snapshot) => {
            const data = snapshot.val();
            if (data) {
                const userList = Object.keys(data).map(key => ({
                    id: key,
                    ...data[key]
                }));
                setUsers(userList);
            } else {
                setUsers([]);
            }
            setIsLoading(false);
        });

        return () => unsubscribe();
    }, [loggedInUser.churchId]);

    const handleSelectUser = (user: User) => {
        setSelectedUser(user);
        setIsModalOpen(true);
    };

    const handleEditPermissions = (user: User) => {
        setEditingPermissionsFor(user);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setSelectedUser(null);
    };
    
    const handleUpdateRole = (userId: string, newRole: User['role']) => {
        const updates: { [key: string]: any } = {};
        updates[`/users/${userId}/role`] = newRole;
        updates[`/churches/${loggedInUser.churchId}/users/${userId}/role`] = newRole;

        update(ref(database), updates)
            .then(() => handleCloseModal())
            .catch(error => console.error("Error updating role: ", error));
    };

    const handleInviteTypeSelect = (type: 'worker' | 'member') => {
        setInviteType(type);
        setIsInviteChoiceModalOpen(false);
        setIsInviteLinkModalOpen(true);
    };

    const filteredUsers = users.filter(user =>
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (editingPermissionsFor) {
        return <PermissionsView user={editingPermissionsFor} onBack={() => setEditingPermissionsFor(null)} />;
    }

    if (isLoading) {
        return <p className="text-center text-brand-text-secondary mt-8">Loading users...</p>;
    }

    return (
        <div className="space-y-4">
             <div className="relative">
                <input
                    type="text"
                    placeholder="Search users..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-brand-surface border border-brand-border rounded-lg py-2 px-4 text-brand-text placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-primary"
                />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredUsers.length > 0 ? (
                    filteredUsers.map(user => 
                        <UserCard 
                            key={user.id} 
                            user={user} 
                            onSelect={handleSelectUser}
                            onEditPermissions={handleEditPermissions} 
                        />)
                ) : (
                    <p className="text-center text-brand-text-secondary mt-8 col-span-full">No users found.</p>
                )}
            </div>

            <UserProfileModal 
                user={selectedUser}
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                onUpdateRole={handleUpdateRole}
            />

            <button
                onClick={() => setIsInviteChoiceModalOpen(true)}
                className="fixed bottom-24 md:bottom-8 right-4 md:right-8 bg-brand-accent hover:bg-brand-accent-dark text-white rounded-full p-4 shadow-lg transition-transform hover:scale-110 z-20"
                aria-label="Invite new user"
                title="Invite new user"
            >
                <PlusIcon />
            </button>
            
            <InviteChoiceModal
                isOpen={isInviteChoiceModalOpen}
                onClose={() => setIsInviteChoiceModalOpen(false)}
                onSelect={handleInviteTypeSelect}
            />

            {inviteType && (
                 <InviteLinkModal
                    isOpen={isInviteLinkModalOpen}
                    onClose={() => {
                        setIsInviteLinkModalOpen(false);
                        setInviteType(null);
                    }}
                    inviteType={inviteType}
                    adminId={loggedInUser.id}
                    churchId={loggedInUser.churchId}
                />
            )}
        </div>
    );
};

export default UsersView;