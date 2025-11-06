import React, { useState, useEffect } from 'react';
import { CalendarEvent, User } from '../types';
import { database } from '../firebase';
import { ref, onValue, push, set, remove, update } from 'firebase/database';
import Modal from '../components/Modal';
import { TrashIcon, EditIcon, PlusIcon } from '../components/Icon';

const formatDateForInput = (date: Date): string => {
    // This function formats a Date object into 'YYYY-MM-DDTHH:mm' for datetime-local input
    // It correctly handles timezone offsets to display the user's local time
    const timezoneOffset = date.getTimezoneOffset() * 60000; // in milliseconds
    const localISOTime = new Date(date.getTime() - timezoneOffset).toISOString().slice(0, 16);
    return localISOTime;
};

const EventFormModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    onSave: (event: Omit<CalendarEvent, 'id'>) => void;
    eventToEdit: CalendarEvent | null;
}> = ({ isOpen, onClose, onSave, eventToEdit }) => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [category, setCategory] = useState<CalendarEvent['category']>('Service');

    useEffect(() => {
        if (eventToEdit) {
            setTitle(eventToEdit.title);
            setDescription(eventToEdit.description);
            setStartDate(formatDateForInput(eventToEdit.startDate));
            setEndDate(formatDateForInput(eventToEdit.endDate));
            setCategory(eventToEdit.category);
        } else {
            // Reset form for new event
            setTitle('');
            setDescription('');
            const now = new Date();
            setStartDate(formatDateForInput(now));
            setEndDate(formatDateForInput(new Date(now.getTime() + 60 * 60 * 1000))); // Default to 1 hour later
            setCategory('Service');
        }
    }, [eventToEdit, isOpen]);

    const handleSubmit = () => {
        if (!title || !startDate || !endDate) {
            alert('Please fill in all required fields.');
            return;
        }
        onSave({
            title,
            description,
            startDate: new Date(startDate),
            endDate: new Date(endDate),
            category,
        });
        onClose();
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={eventToEdit ? 'Edit Event' : 'Add New Event'}>
            <div className="space-y-4">
                <div>
                    <label htmlFor="event-title" className="block text-sm font-medium text-brand-text-secondary mb-1">Title</label>
                    <input id="event-title" type="text" value={title} onChange={e => setTitle(e.target.value)} className="w-full bg-brand-bg border border-brand-border rounded-lg py-2 px-3 text-brand-text focus:outline-none focus:ring-2 focus:ring-brand-primary" />
                </div>
                <div>
                    <label htmlFor="event-desc" className="block text-sm font-medium text-brand-text-secondary mb-1">Description</label>
                    <textarea id="event-desc" value={description} onChange={e => setDescription(e.target.value)} rows={4} className="w-full bg-brand-bg border border-brand-border rounded-lg py-2 px-3 text-brand-text focus:outline-none focus:ring-2 focus:ring-brand-primary" />
                </div>
                <div>
                    <label htmlFor="event-category" className="block text-sm font-medium text-brand-text-secondary mb-1">Category</label>
                    <select id="event-category" value={category} onChange={e => setCategory(e.target.value as CalendarEvent['category'])} className="w-full bg-brand-bg border border-brand-border rounded-lg py-2 px-3 text-brand-text focus:outline-none focus:ring-2 focus:ring-brand-primary">
                        <option>Service</option>
                        <option>Meeting</option>
                        <option>Community</option>
                    </select>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="start-date" className="block text-sm font-medium text-brand-text-secondary mb-1">Start Time</label>
                        <input id="start-date" type="datetime-local" value={startDate} onChange={e => setStartDate(e.target.value)} className="w-full bg-brand-bg border border-brand-border rounded-lg py-2 px-3 text-brand-text focus:outline-none focus:ring-2 focus:ring-brand-primary" />
                    </div>
                    <div>
                        <label htmlFor="end-date" className="block text-sm font-medium text-brand-text-secondary mb-1">End Time</label>
                        <input id="end-date" type="datetime-local" value={endDate} onChange={e => setEndDate(e.target.value)} className="w-full bg-brand-bg border border-brand-border rounded-lg py-2 px-3 text-brand-text focus:outline-none focus:ring-2 focus:ring-brand-primary" />
                    </div>
                </div>
                <div className="flex justify-end space-x-2 pt-4">
                    <button onClick={onClose} className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded-lg transition-colors">Cancel</button>
                    <button onClick={handleSubmit} className="bg-brand-primary hover:bg-brand-primary-dark text-white font-bold py-2 px-4 rounded-lg transition-colors">Save Event</button>
                </div>
            </div>
        </Modal>
    );
};

const CategoryBadge: React.FC<{ category: CalendarEvent['category'] }> = ({ category }) => {
    const styles = {
        'Service': 'bg-blue-100 text-blue-800',
        'Meeting': 'bg-purple-100 text-purple-800',
        'Community': 'bg-teal-100 text-teal-800',
    };
    return <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${styles[category]}`}>{category}</span>;
};

const EventCard: React.FC<{ event: CalendarEvent; onEdit: (event: CalendarEvent) => void; onDelete: (eventId: string) => void; }> = ({ event, onEdit, onDelete }) => {
    const timeFormat: Intl.DateTimeFormatOptions = { hour: 'numeric', minute: '2-digit', hour12: true };

    return (
        <div className="bg-brand-surface rounded-lg shadow p-4 flex flex-col sm:flex-row sm:space-x-4 sm:items-center border border-brand-border relative">
            <div className="flex items-center space-x-4 sm:border-r sm:border-brand-border sm:pr-4">
                <div className="text-center">
                    <p className="text-brand-primary font-bold text-lg">{event.startDate.toLocaleString('default', { month: 'short' }).toUpperCase()}</p>
                    <p className="text-brand-text font-bold text-3xl">{event.startDate.getDate()}</p>
                </div>
                <div className="flex-grow sm:hidden">
                    <h3 className="font-bold text-brand-text text-md">{event.title}</h3>
                </div>
            </div>
            <div className="flex-grow mt-3 sm:mt-0">
                <h3 className="font-bold text-brand-text text-md hidden sm:block">{event.title}</h3>
                <p className="text-brand-text-secondary text-sm">{event.startDate.toLocaleTimeString([], timeFormat)} - {event.endDate.toLocaleTimeString([], timeFormat)}</p>
                <div className="mt-2">
                    <CategoryBadge category={event.category} />
                </div>
            </div>
            <div className="absolute top-2 right-2 flex items-center space-x-1">
                <button onClick={() => onEdit(event)} className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-gray-100 rounded-full transition-colors" aria-label="Edit event"><EditIcon /></button>
                <button onClick={() => onDelete(event.id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-gray-100 rounded-full transition-colors" aria-label="Delete event"><TrashIcon /></button>
            </div>
        </div>
    );
};

const CalendarView: React.FC<{ user: User }> = ({ user }) => {
    const [events, setEvents] = useState<CalendarEvent[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);

    useEffect(() => {
        if (!user.churchId) {
            console.error("No churchId found for the current user. Cannot fetch events.");
            setIsLoading(false);
            return;
        }
        const eventsRef = ref(database, `churches/${user.churchId}/events/`);
        const unsubscribe = onValue(eventsRef, (snapshot) => {
            const data = snapshot.val();
            if (data) {
                const twoWeeksAgo = new Date();
                twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);

                const updates: { [key: string]: null } = {};
                const validEvents: CalendarEvent[] = [];

                Object.keys(data).forEach(key => {
                    const eventData = data[key];
                    const endDate = new Date(eventData.endDate);

                    if (endDate < twoWeeksAgo) {
                        updates[`churches/${user.churchId}/events/${key}`] = null;
                    } else {
                        validEvents.push({
                            id: key,
                            ...eventData,
                            startDate: new Date(eventData.startDate),
                            endDate: endDate
                        });
                    }
                });

                if (Object.keys(updates).length > 0) {
                    const dbRootRef = ref(database);
                    update(dbRootRef, updates).catch(error => {
                        console.error("Error auto-deleting old events:", error);
                    });
                }
                
                setEvents(validEvents);
            } else {
                setEvents([]);
            }
            setIsLoading(false);
        });
        return () => unsubscribe();
    }, [user.churchId]);

    const handleOpenModalForCreate = () => {
        setEditingEvent(null);
        setIsModalOpen(true);
    };

    const handleOpenModalForEdit = (event: CalendarEvent) => {
        setEditingEvent(event);
        setIsModalOpen(true);
    };

    const handleSaveEvent = (eventData: Omit<CalendarEvent, 'id'>) => {
        if (!user.churchId) return;

        const eventPayload = {
            ...eventData,
            startDate: eventData.startDate.toISOString(),
            endDate: eventData.endDate.toISOString(),
        };

        if (editingEvent) {
            // Update existing event
            const eventRef = ref(database, `churches/${user.churchId}/events/${editingEvent.id}`);
            set(eventRef, eventPayload).catch(console.error);
        } else {
            // Create new event
            const eventsRef = ref(database, `churches/${user.churchId}/events/`);
            push(eventsRef, eventPayload).catch(console.error);
        }
    };

    const handleDeleteEvent = (eventId: string) => {
        if (!user.churchId) return;
        if (window.confirm('Are you sure you want to delete this event?')) {
            const eventRef = ref(database, `churches/${user.churchId}/events/${eventId}`);
            remove(eventRef).catch(console.error);
        }
    };

    if (isLoading) {
        return <p className="text-center text-brand-text-secondary mt-8">Loading events...</p>;
    }

    const sortedEvents = [...events].sort((a, b) => a.startDate.getTime() - b.startDate.getTime());

    return (
        <div className="space-y-4">
            <button
                onClick={handleOpenModalForCreate}
                className="w-full sm:w-auto bg-brand-primary hover:bg-brand-primary-dark text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center space-x-2 transition-colors"
            >
                <PlusIcon />
                <span>Add Event</span>
            </button>

            {sortedEvents.length > 0 ? (
                sortedEvents.map(event => (
                    <EventCard key={event.id} event={event} onEdit={handleOpenModalForEdit} onDelete={handleDeleteEvent} />
                ))
            ) : (
                <p className="text-center text-brand-text-secondary mt-8">No events scheduled.</p>
            )}

            <EventFormModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={handleSaveEvent}
                eventToEdit={editingEvent}
            />
        </div>
    );
};

export default CalendarView;