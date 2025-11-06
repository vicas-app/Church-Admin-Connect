import React, { useState, useEffect, useRef, useLayoutEffect } from 'react';
import { SundaySchoolLesson, User } from '../types';
import { database } from '../firebase';
import { ref, onValue, push, set, remove, update } from 'firebase/database';
import Modal from '../components/Modal';
import { TrashIcon, EyeIcon, EyeOffIcon } from '../components/Icon';

const RichTextEditor: React.FC<{
    value: string;
    onChange: (html: string) => void;
}> = ({ value, onChange }) => {
    const editorRef = useRef<HTMLDivElement>(null);

    const execCmd = (command: string, arg?: string) => {
        editorRef.current?.focus();
        document.execCommand(command, false, arg);
    };

    useLayoutEffect(() => {
        if (editorRef.current && value !== editorRef.current.innerHTML) {
            editorRef.current.innerHTML = value;
        }
    }, [value]);

    const handleInput = (e: React.FormEvent<HTMLDivElement>) => {
        onChange(e.currentTarget.innerHTML);
    };

    return (
        <div className="bg-brand-surface border border-brand-border rounded-lg text-brand-text">
            <div className="toolbar flex items-center p-2 border-b border-brand-border space-x-2 flex-wrap">
                <button title="Bold" onClick={() => execCmd('bold')} className="p-2 hover:bg-gray-100 rounded font-bold w-8 h-8 flex items-center justify-center">B</button>
                <button title="Underline" onClick={() => execCmd('underline')} className="p-2 hover:bg-gray-100 rounded underline w-8 h-8 flex items-center justify-center">U</button>
                <button title="Italic" onClick={() => execCmd('italic')} className="p-2 hover:bg-gray-100 rounded italic w-8 h-8 flex items-center justify-center">I</button>

                <select onChange={(e) => execCmd('fontSize', e.target.value)} defaultValue="3" className="bg-brand-surface border border-brand-border rounded p-1 h-8 text-sm focus:outline-none focus:ring-1 focus:ring-brand-primary">
                    <option value="2">Small</option>
                    <option value="3">Normal</option>
                    <option value="5">Large</option>
                    <option value="7">Huge</option>
                </select>

                <button title="Insert Bullet" onClick={() => execCmd('insertText', '• ')} className="p-2 hover:bg-gray-100 rounded w-8 h-8 flex items-center justify-center">•</button>
                <button title="Insert Arrow" onClick={() => execCmd('insertText', '→ ')} className="p-2 hover:bg-gray-100 rounded w-8 h-8 flex items-center justify-center">→</button>
                <button title="Insert Cross" onClick={() => execCmd('insertText', '† ')} className="p-2 hover:bg-gray-100 rounded w-8 h-8 flex items-center justify-center">†</button>
            </div>
            <div
                ref={editorRef}
                contentEditable
                onInput={handleInput}
                className="min-h-[150px] p-3 focus:outline-none"
                style={{ direction: 'ltr', textAlign: 'left' }}
            ></div>
        </div>
    );
};


const LessonCard: React.FC<{ lesson: SundaySchoolLesson, onClick: () => void, onDelete: () => void, onToggleVisibility: () => void }> = ({ lesson, onClick, onDelete, onToggleVisibility }) => {
    const handleDelete = (e: React.MouseEvent) => {
        e.stopPropagation();
        onDelete();
    };

    const handleToggleVisibility = (e: React.MouseEvent) => {
        e.stopPropagation();
        onToggleVisibility();
    };
    
    return (
        <div onClick={onClick} className={`relative bg-brand-surface rounded-lg shadow p-4 cursor-pointer hover:bg-gray-50 transition-all border ${lesson.hidden ? 'opacity-60 border-dashed' : 'border-brand-border'}`}>
            <div className="absolute top-2 right-2 flex items-center space-x-1">
                 <button
                    onClick={handleToggleVisibility}
                    className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-gray-100 rounded-full transition-colors"
                    aria-label={lesson.hidden ? "Make lesson visible" : "Hide lesson"}
                >
                    {lesson.hidden ? <EyeOffIcon /> : <EyeIcon />}
                </button>
                <button
                    onClick={handleDelete}
                    className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-gray-100 rounded-full transition-colors"
                    aria-label="Delete lesson"
                >
                    <TrashIcon />
                </button>
            </div>
            <h3 className="font-bold text-brand-text text-lg pr-20">{lesson.title}</h3>
            <p className="text-brand-primary font-semibold text-sm">{lesson.topic}</p>
            <p className="text-brand-text-secondary text-sm mt-1 truncate">Reading: {lesson.bibleReading}</p>
            <p className="text-brand-text-secondary text-sm mt-1 truncate">Verse: {lesson.memoryVerse}</p>
            <p className="text-gray-400 text-xs mt-2">Scheduled for: {new Date(lesson.date).toLocaleDateString()}</p>
        </div>
    );
};

const LessonDetailsModal: React.FC<{
    lesson: SundaySchoolLesson | null;
    isOpen: boolean;
    onClose: () => void;
    onDelete: (lessonId: string) => void;
}> = ({ lesson, isOpen, onClose, onDelete }) => {
    if (!lesson) return null;

    const handleDeleteClick = () => {
        if (lesson) {
            onDelete(lesson.id);
            onClose();
        }
    };
    
    return (
        <Modal isOpen={isOpen} onClose={onClose} title={lesson.title}>
            <div className="space-y-4">
                <div>
                    <h4 className="font-semibold text-brand-primary">Topic</h4>
                    <p className="text-brand-text">{lesson.topic}</p>
                </div>
                <div>
                    <h4 className="font-semibold text-brand-primary">Date</h4>
                    <p className="text-brand-text">{new Date(lesson.date).toLocaleDateString()}</p>
                </div>
                <div>
                    <h4 className="font-semibold text-brand-primary">Bible Reading</h4>
                    <p className="text-brand-text">{lesson.bibleReading}</p>
                </div>
                <div>
                    <h4 className="font-semibold text-brand-primary">Memory Verse</h4>
                    <p className="text-brand-text">{lesson.memoryVerse}</p>
                </div>
                <div className="pt-2 border-t border-brand-border">
                    <h4 className="font-semibold text-brand-primary mb-2">Body</h4>
                    <div 
                        className="text-brand-text-secondary space-y-2 prose"
                        dangerouslySetInnerHTML={{ __html: lesson.body }} 
                    />
                </div>
            </div>
            <div className="pt-4 mt-4 border-t border-brand-border flex justify-end">
                <button
                    onClick={handleDeleteClick}
                    className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg transition-colors flex items-center space-x-2"
                    aria-label={`Delete lesson titled ${lesson.title}`}
                >
                    <TrashIcon />
                    <span>Delete Lesson</span>
                </button>
            </div>
        </Modal>
    );
};

const AddLessonForm: React.FC<{
    onSave: (lesson: Omit<SundaySchoolLesson, 'id' | 'hidden'>) => Promise<void>;
    onCancel: () => void;
}> = ({ onSave, onCancel }) => {
    const [title, setTitle] = useState('');
    const [topic, setTopic] = useState('');
    const [memoryVerse, setMemoryVerse] = useState('');
    const [bibleReading, setBibleReading] = useState('');
    const [body, setBody] = useState('');
    const [date, setDate] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    const handleSave = async () => {
        if (!title || !topic || !memoryVerse || !bibleReading || !body || !date) {
            alert('Please fill all fields before saving.');
            return;
        }
        setIsSaving(true);
        try {
            await onSave({ title, topic, memoryVerse, bibleReading, body, date });
        } catch (error) {
            console.error("Failed to save lesson:", error);
            alert("An error occurred while saving the lesson. Please try again.");
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="bg-brand-surface p-4 sm:p-6 rounded-lg space-y-4 animate-fade-in border border-brand-border shadow-md">
            <h2 className="text-xl font-bold text-brand-text mb-2">Add New Lesson Note</h2>
            
            <div>
                <label htmlFor="lesson-title" className="block text-sm font-medium text-brand-text-secondary mb-1">Title</label>
                <input id="lesson-title" type="text" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g., The Story of Noah" className="w-full bg-brand-bg border border-brand-border rounded-lg py-2 px-3 text-brand-text focus:outline-none focus:ring-2 focus:ring-brand-primary" />
            </div>
            
            <div>
                <label htmlFor="lesson-topic" className="block text-sm font-medium text-brand-text-secondary mb-1">Topic</label>
                <input id="lesson-topic" type="text" value={topic} onChange={e => setTopic(e.target.value)} placeholder="e.g., Faith and Obedience" className="w-full bg-brand-bg border border-brand-border rounded-lg py-2 px-3 text-brand-text focus:outline-none focus:ring-2 focus:ring-brand-primary" />
            </div>

            <div>
                <label htmlFor="lesson-memory-verse" className="block text-sm font-medium text-brand-text-secondary mb-1">Memory Verse</label>
                <input id="lesson-memory-verse" type="text" value={memoryVerse} onChange={e => setMemoryVerse(e.target.value)} placeholder="e.g., John 3:16" className="w-full bg-brand-bg border border-brand-border rounded-lg py-2 px-3 text-brand-text focus:outline-none focus:ring-2 focus:ring-brand-primary" />
            </div>
            
            <div>
                <label htmlFor="lesson-bible-reading" className="block text-sm font-medium text-brand-text-secondary mb-1">Bible Reading</label>
                <input id="lesson-bible-reading" type="text" value={bibleReading} onChange={e => setBibleReading(e.target.value)} placeholder="e.g., Genesis 6-9" className="w-full bg-brand-bg border border-brand-border rounded-lg py-2 px-3 text-brand-text focus:outline-none focus:ring-2 focus:ring-brand-primary" />
            </div>
            
            <div>
                <label htmlFor="lesson-date" className="block text-sm font-medium text-brand-text-secondary mb-1">Date</label>
                <input id="lesson-date" type="date" value={date} onChange={e => setDate(e.target.value)} className="w-full bg-brand-bg border border-brand-border rounded-lg py-2 px-3 text-brand-text focus:outline-none focus:ring-2 focus:ring-brand-primary" />
            </div>

            <div>
                <label className="block text-sm font-medium text-brand-text-secondary mb-1">Body</label>
                <RichTextEditor value={body} onChange={setBody} />
            </div>
            
            <div className="flex justify-end space-x-2 pt-2">
                <button onClick={onCancel} className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded-lg transition-colors">Cancel</button>
                <button
                    onClick={handleSave}
                    disabled={isSaving}
                    className="bg-brand-primary hover:bg-brand-primary-dark text-white font-bold py-2 px-4 rounded-lg transition-colors disabled:bg-blue-300 disabled:cursor-not-allowed flex items-center justify-center min-w-[130px]"
                >
                    {isSaving ? (
                        <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                    ) : (
                        'Save Lesson'
                    )}
                </button>
            </div>
        </div>
    );
};

interface SundaySchoolViewProps {
    user: User;
}

const SundaySchoolView: React.FC<SundaySchoolViewProps> = ({ user }) => {
    const [lessons, setLessons] = useState<SundaySchoolLesson[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isAdding, setIsAdding] = useState(false);
    const [selectedLesson, setSelectedLesson] = useState<SundaySchoolLesson | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [showHidden, setShowHidden] = useState(false);

    useEffect(() => {
        if (!user.churchId) {
            console.error("No churchId found for the current user. Cannot fetch lessons.");
            setIsLoading(false);
            return;
        }
        const lessonsRef = ref(database, `churches/${user.churchId}/lessons/`);
        const unsubscribe = onValue(lessonsRef, (snapshot) => {
            const data = snapshot.val();
            if (data) {
                const lessonList = Object.keys(data).map(key => ({
                    id: key,
                    ...data[key]
                }));
                setLessons(lessonList.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
            } else {
                setLessons([]);
            }
            setIsLoading(false);
        });

        return () => unsubscribe();
    }, [user.churchId]);

    const handleSaveLesson = (newLessonData: Omit<SundaySchoolLesson, 'id' | 'hidden'>): Promise<void> => {
        if (!user.churchId) {
            alert("Error: Cannot save lesson as user is not associated with a church.");
            return Promise.reject(new Error("User is not associated with a church."));
        }
        const lessonsRef = ref(database, `churches/${user.churchId}/lessons`);
        const newLessonRef = push(lessonsRef);
        const completeLessonData = { ...newLessonData, hidden: false };
        return set(newLessonRef, completeLessonData)
            .then(() => {
                setIsAdding(false);
            });
    };

    const handleDeleteLesson = (lessonId: string) => {
        if (!user.churchId) {
            alert("Error: Cannot delete lesson as user is not associated with a church.");
            return;
        }
        if (window.confirm("Are you sure you want to delete this lesson permanently?")) {
            const lessonRef = ref(database, `churches/${user.churchId}/lessons/${lessonId}`);
            remove(lessonRef).catch(error => {
                console.error("Error deleting lesson:", error);
                alert("Failed to delete the lesson.");
            });
        }
    };

    const handleToggleVisibility = (lessonId: string, currentHiddenState: boolean) => {
        if (!user.churchId) return;
        const lessonRef = ref(database, `churches/${user.churchId}/lessons/${lessonId}`);
        update(lessonRef, { hidden: !currentHiddenState }).catch(error => {
            console.error("Error toggling visibility:", error);
            alert("Failed to update visibility.");
        });
    };

    const handleSelectLesson = (lesson: SundaySchoolLesson) => {
        setSelectedLesson(lesson);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setSelectedLesson(null);
    };

    if (isAdding) {
        return <AddLessonForm onSave={handleSaveLesson} onCancel={() => setIsAdding(false)} />;
    }
    
    if (isLoading) {
        return <p className="text-center text-brand-text-secondary mt-8">Loading lessons...</p>;
    }

    const filteredLessons = lessons.filter(lesson => showHidden || !lesson.hidden);

    return (
        <div className="space-y-4">
             <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
                <button 
                    onClick={() => setIsAdding(true)}
                    className="w-full sm:w-auto bg-brand-primary hover:bg-brand-primary-dark text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center space-x-2 transition-colors"
                >
                    <span>+ Add Note</span>
                </button>
                <div className="flex items-center space-x-2 self-end sm:self-center">
                    <label htmlFor="show-hidden" className="text-sm font-medium text-brand-text-secondary">Show Hidden</label>
                    <div
                        onClick={() => setShowHidden(!showHidden)}
                        className={`relative inline-flex items-center h-6 rounded-full w-11 cursor-pointer transition-colors ${showHidden ? 'bg-brand-primary' : 'bg-gray-300'}`}
                        role="switch"
                        aria-checked={showHidden}
                    >
                        <span className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform ${showHidden ? 'translate-x-6' : 'translate-x-1'}`} />
                    </div>
                </div>
            </div>
            
            <h2 className="text-lg font-semibold text-brand-text-secondary pt-4 border-t border-brand-border">Upcoming Lessons</h2>
            {filteredLessons.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredLessons.map(lesson => (
                    <LessonCard 
                        key={lesson.id} 
                        lesson={lesson} 
                        onClick={() => handleSelectLesson(lesson)}
                        onDelete={() => handleDeleteLesson(lesson.id)}
                        onToggleVisibility={() => handleToggleVisibility(lesson.id, !!lesson.hidden)}
                    />
                ))}
                </div>
            ) : (
                <p className="text-center text-brand-text-secondary mt-8">No lessons have been added yet.</p>
            )}
            <LessonDetailsModal lesson={selectedLesson} isOpen={isModalOpen} onClose={handleCloseModal} onDelete={handleDeleteLesson} />
        </div>
    );
};

export default SundaySchoolView;