import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FiUser, 
  FiBookmark, 
  FiClock, 
  FiTrendingUp,
  FiSettings,
  FiDownload,
  FiTrash2,
  FiEdit3,
  FiEye,
  FiCalendar
} from 'react-icons/fi';
import { 
  getSubscription, 
  updateSubscription,
  getReadingHistory,
  getReadingStats,
  getBookmarks,
  getPreferences,
  savePreferences,
  exportUserData,
  clearAllData,
  StoredSubscription,
  UserPreferences
} from '../lib/storage';
import { validateEmail, validateName, trackEvent } from '../lib/utils';
import Toast from './Toast';
import Modal from './Modal';

interface UserDashboardProps {
  onClose: () => void;
  issues: any[];
}

const UserDashboard: React.FC<UserDashboardProps> = ({ onClose, issues }) => {
  const [subscription, setSubscription] = useState<StoredSubscription | null>(null);
  const [preferences, setPreferences] = useState<UserPreferences | null>(null);
  const [readingStats, setReadingStats] = useState<any>(null);
  const [bookmarkedIssues, setBookmarkedIssues] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'profile' | 'reading' | 'bookmarks' | 'preferences'>('profile');
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<{ name: string; email: string; interests: string[]; frequency: 'weekly' | 'biweekly' | 'monthly' }>({
    name: '',
    email: '',
    interests: [],
    frequency: 'weekly'
  });
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState<'success' | 'error' | 'info'>('success');

  useEffect(() => {
    loadUserData();
    trackEvent('User Dashboard Opened');
  }, []);

  const loadUserData = () => {
    const sub = getSubscription();
    const prefs = getPreferences();
    const stats = getReadingStats();
    const bookmarks = getBookmarks();
    
    setSubscription(sub);
    setPreferences(prefs);
    setReadingStats(stats);
    
    if (sub) {
      setEditForm({
        name: sub.name,
        email: sub.email,
        interests: sub.interests,
        frequency: sub.frequency
      });
    }
    
    // Get bookmarked issues
    const bookmarkedIssuesList = issues.filter(issue => bookmarks.includes(issue.id));
    setBookmarkedIssues(bookmarkedIssuesList);
  };

  const handleSaveProfile = () => {
    if (!subscription) return;
    
    // Validate form
    if (!validateName(editForm.name)) {
      showToastMessage('Name must be at least 2 characters', 'error');
      return;
    }
    
    if (!validateEmail(editForm.email)) {
      showToastMessage('Please enter a valid email address', 'error');
      return;
    }
    
    if (editForm.interests.length === 0) {
      showToastMessage('Please select at least one interest', 'error');
      return;
    }
    
    const updated = updateSubscription({
      name: editForm.name,
      email: editForm.email,
      interests: editForm.interests,
      frequency: editForm.frequency
    });
    
    if (updated) {
      setSubscription(updated);
      setIsEditing(false);
      showToastMessage('Profile updated successfully!', 'success');
      trackEvent('User Profile Updated', {
        interests: editForm.interests,
        frequency: editForm.frequency
      });
    } else {
      showToastMessage('Failed to update profile', 'error');
    }
  };

  const handlePreferenceChange = (key: keyof UserPreferences, value: any) => {
    if (!preferences) return;
    
    const updated = { ...preferences, [key]: value };
    savePreferences(updated);
    setPreferences(updated);
    
    trackEvent('User Preferences Updated', { [key]: value });
  };

  const handleExportData = () => {
    try {
      const data = exportUserData();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `codeharborhub-data-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      showToastMessage('Data exported successfully!', 'success');
      trackEvent('User Data Exported');
    } catch (error) {
      showToastMessage('Failed to export data', 'error');
    }
  };

  const handleDeleteAllData = () => {
    clearAllData();
    setShowDeleteModal(false);
    showToastMessage('All data cleared successfully', 'success');
    trackEvent('User Data Cleared');
    onClose();
  };

  const showToastMessage = (message: string, type: 'success' | 'error' | 'info') => {
    setToastMessage(message);
    setToastType(type);
    setShowToast(true);
  };

  const handleInterestToggle = (interest: string) => {
    const newInterests = editForm.interests.includes(interest)
      ? editForm.interests.filter(i => i !== interest)
      : [...editForm.interests, interest];
    
    setEditForm(prev => ({ ...prev, interests: newInterests }));
  };

  const availableInterests = ['Web Dev', 'AI', 'Tools', 'Career', 'Tutorials'];
  
  const interestColors = {
    'Web Dev': 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-700',
    'AI': 'bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-900/30 dark:text-purple-300 dark:border-purple-700',
    'Tools': 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-700',
    'Career': 'bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-900/30 dark:text-orange-300 dark:border-orange-700',
    'Tutorials': 'bg-teal-100 text-teal-800 border-teal-200 dark:bg-teal-900/30 dark:text-teal-300 dark:border-teal-700'
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: FiUser },
    { id: 'reading', label: 'Reading', icon: FiClock },
    { id: 'bookmarks', label: 'Bookmarks', icon: FiBookmark },
    { id: 'preferences', label: 'Settings', icon: FiSettings }
  ];

  if (!subscription) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-md w-full p-6">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            No Subscription Found
          </h2>
          <p className="text-gray-600 dark:text-gray-300 mb-6">
            You need to subscribe to the newsletter first to access your dashboard.
          </p>
          <button
            onClick={onClose}
            className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            Your Dashboard
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            <FiSettings className="w-5 h-5 text-gray-500 dark:text-gray-400" />
          </button>
        </div>

        <div className="flex h-[calc(90vh-80px)]">
          {/* Sidebar */}
          <div className="w-64 border-r border-gray-200 dark:border-gray-700 p-4">
            <nav className="space-y-2">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-3 w-full px-3 py-2 rounded-lg text-left transition-colors ${
                    activeTab === tab.id
                      ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300'
                      : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`}
                >
                  <tab.icon className="w-5 h-5" />
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          {/* Main Content */}
          <div className="flex-1 overflow-y-auto p-6">
            <AnimatePresence mode="wait">
              {activeTab === 'profile' && (
                <motion.div
                  key="profile"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                      Profile Information
                    </h3>
                    <button
                      onClick={() => setIsEditing(!isEditing)}
                      className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                    >
                      <FiEdit3 className="w-4 h-4" />
                      {isEditing ? 'Cancel' : 'Edit'}
                    </button>
                  </div>

                  {isEditing ? (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Name
                        </label>
                        <input
                          type="text"
                          value={editForm.name}
                          onChange={(e) => setEditForm(prev => ({ ...prev, name: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Email
                        </label>
                        <input
                          type="email"
                          value={editForm.email}
                          onChange={(e) => setEditForm(prev => ({ ...prev, email: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Interests
                        </label>
                        <div className="flex flex-wrap gap-2">
                          {availableInterests.map((interest) => (
                            <button
                              key={interest}
                              type="button"
                              onClick={() => handleInterestToggle(interest)}
                              className={`px-3 py-1.5 text-sm font-medium rounded-full border transition-all ${
                                editForm.interests.includes(interest)
                                  ? interestColors[interest as keyof typeof interestColors]
                                  : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600 dark:hover:bg-gray-600'
                              }`}
                            >
                              {interest}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Frequency
                        </label>
                        <div className="flex gap-4">
                          {[
                            { value: 'weekly', label: 'Weekly' },
                            { value: 'biweekly', label: 'Bi-weekly' },
                            { value: 'monthly', label: 'Monthly' }
                          ].map((option) => (
                            <label key={option.value} className="flex items-center">
                              <input
                                type="radio"
                                name="frequency"
                                value={option.value}
                                checked={editForm.frequency === option.value}
                                onChange={(e) => setEditForm(prev => ({ ...prev, frequency: e.target.value as any }))}
                                className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                              />
                              <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                                {option.label}
                              </span>
                            </label>
                          ))}
                        </div>
                      </div>

                      <div className="flex gap-3">
                        <button
                          onClick={handleSaveProfile}
                          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                        >
                          Save Changes
                        </button>
                        <button
                          onClick={() => setIsEditing(false)}
                          className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                            Name
                          </label>
                          <p className="text-gray-900 dark:text-white">{subscription.name}</p>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                            Email
                          </label>
                          <p className="text-gray-900 dark:text-white">{subscription.email}</p>
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
                          Interests
                        </label>
                        <div className="flex flex-wrap gap-2">
                          {subscription.interests.map((interest) => (
                            <span
                              key={interest}
                              className={`px-3 py-1 text-sm font-medium rounded-full ${
                                interestColors[interest as keyof typeof interestColors] ||
                                'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                              }`}
                            >
                              {interest}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                            Frequency
                          </label>
                          <p className="text-gray-900 dark:text-white capitalize">{subscription.frequency}</p>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                            Status
                          </label>
                          <span className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded-full ${
                            subscription.status === 'active'
                              ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                              : subscription.status === 'pending'
                              ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300'
                              : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
                          }`}>
                            {subscription.status}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </motion.div>
              )}

              {activeTab === 'reading' && readingStats && (
                <motion.div
                  key="reading"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Reading Statistics
                  </h3>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <FiEye className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                        <span className="text-sm font-medium text-blue-600 dark:text-blue-400">Issues Read</span>
                      </div>
                      <p className="text-2xl font-bold text-blue-700 dark:text-blue-300">
                        {readingStats.totalIssuesRead}
                      </p>
                    </div>

                    <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <FiClock className="w-5 h-5 text-green-600 dark:text-green-400" />
                        <span className="text-sm font-medium text-green-600 dark:text-green-400">Total Time</span>
                      </div>
                      <p className="text-2xl font-bold text-green-700 dark:text-green-300">
                        {Math.floor(readingStats.totalReadingTime / 60)}m
                      </p>
                    </div>

                    <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <FiTrendingUp className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                        <span className="text-sm font-medium text-purple-600 dark:text-purple-400">Avg Time</span>
                      </div>
                      <p className="text-2xl font-bold text-purple-700 dark:text-purple-300">
                        {Math.floor(readingStats.averageReadingTime / 60)}m
                      </p>
                    </div>

                    <div className="bg-orange-50 dark:bg-orange-900/20 p-4 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <FiCalendar className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                        <span className="text-sm font-medium text-orange-600 dark:text-orange-400">Last Read</span>
                      </div>
                      <p className="text-sm font-bold text-orange-700 dark:text-orange-300">
                        {readingStats.lastReadAt 
                          ? new Date(readingStats.lastReadAt).toLocaleDateString()
                          : 'Never'
                        }
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'bookmarks' && (
                <motion.div
                  key="bookmarks"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Bookmarked Issues ({bookmarkedIssues.length})
                  </h3>

                  {bookmarkedIssues.length > 0 ? (
                    <div className="space-y-4">
                      {bookmarkedIssues.map((issue) => (
                        <div
                          key={issue.id}
                          className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg"
                        >
                          <h4 className="font-semibold text-gray-900 dark:text-white mb-2">
                            {issue.title}
                          </h4>
                          <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
                            {issue.excerpt}
                          </p>
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-gray-500 dark:text-gray-400">
                              {new Date(issue.date).toLocaleDateString()}
                            </span>
                            <div className="flex flex-wrap gap-1">
                              {issue.tags.slice(0, 2).map((tag: string) => (
                                <span
                                  key={tag}
                                  className="px-2 py-1 text-xs font-medium rounded-full bg-gray-200 text-gray-700 dark:bg-gray-600 dark:text-gray-300"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <FiBookmark className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-500 dark:text-gray-400">
                        No bookmarked issues yet. Start bookmarking issues you want to read later!
                      </p>
                    </div>
                  )}
                </motion.div>
              )}

              {activeTab === 'preferences' && preferences && (
                <motion.div
                  key="preferences"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Preferences & Settings
                  </h3>

                  <div className="space-y-6">
                    <div>
                      <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                        Notifications
                      </h4>
                      <div className="space-y-3">
                        <label className="flex items-center justify-between">
                          <span className="text-sm text-gray-600 dark:text-gray-300">
                            Email notifications
                          </span>
                          <input
                            type="checkbox"
                            checked={preferences.emailNotifications}
                            onChange={(e) => handlePreferenceChange('emailNotifications', e.target.checked)}
                            className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                          />
                        </label>
                        <label className="flex items-center justify-between">
                          <span className="text-sm text-gray-600 dark:text-gray-300">
                            Browser notifications
                          </span>
                          <input
                            type="checkbox"
                            checked={preferences.browserNotifications}
                            onChange={(e) => handlePreferenceChange('browserNotifications', e.target.checked)}
                            className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                          />
                        </label>
                      </div>
                    </div>

                    <div>
                      <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                        Reading Preferences
                      </h4>
                      <div className="space-y-2">
                        {[
                          { value: 'morning', label: 'Morning (6-12 PM)' },
                          { value: 'afternoon', label: 'Afternoon (12-6 PM)' },
                          { value: 'evening', label: 'Evening (6-12 AM)' }
                        ].map((option) => (
                          <label key={option.value} className="flex items-center">
                            <input
                              type="radio"
                              name="readingTime"
                              value={option.value}
                              checked={preferences.preferredReadingTime === option.value}
                              onChange={(e) => handlePreferenceChange('preferredReadingTime', e.target.value)}
                              className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                            />
                            <span className="ml-2 text-sm text-gray-600 dark:text-gray-300">
                              {option.label}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
                      <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                        Data Management
                      </h4>
                      <div className="space-y-3">
                        <button
                          onClick={handleExportData}
                          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors"
                        >
                          <FiDownload className="w-4 h-4" />
                          Export My Data
                        </button>
                        <button
                          onClick={() => setShowDeleteModal(true)}
                          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors"
                        >
                          <FiTrash2 className="w-4 h-4" />
                          Delete All Data
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Delete All Data"
      >
        <div className="space-y-4">
          <p className="text-gray-600 dark:text-gray-300">
            Are you sure you want to delete all your data? This action cannot be undone and will remove:
          </p>
          <ul className="list-disc list-inside text-sm text-gray-600 dark:text-gray-300 space-y-1">
            <li>Your subscription information</li>
            <li>Reading history and statistics</li>
            <li>Bookmarked issues</li>
            <li>All preferences and settings</li>
          </ul>
          <div className="flex gap-3 pt-4">
            <button
              onClick={handleDeleteAllData}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              Delete Everything
            </button>
            <button
              onClick={() => setShowDeleteModal(false)}
              className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>

      {/* Toast Notifications */}
      <Toast
        message={toastMessage}
        type={toastType}
        isVisible={showToast}
        onClose={() => setShowToast(false)}
      />
    </div>
  );
};

export default UserDashboard;