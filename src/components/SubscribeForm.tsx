import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiLoader, FiCheck, FiAlertCircle } from 'react-icons/fi';
import { validateEmail, validateName, trackEvent } from '../lib/utils';
import subscribeToNewsletter, { SubscriptionPayload } from '../lib/api';
import Modal from './Modal';

interface FormErrors {
  name?: string;
  email?: string;
  interests?: string;
  consent?: string;
}

interface SubscribeFormProps {
  isSticky?: boolean;
}

const SubscribeForm: React.FC<SubscribeFormProps> = ({ isSticky = false }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    interests: [] as string[],
    frequency: 'weekly' as 'weekly' | 'biweekly' | 'monthly',
    doubleOptIn: true,
    consent: false
  });
  
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  
  const formRef = useRef<HTMLFormElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);

  const availableInterests = ['Web Dev', 'AI', 'Tools', 'Career', 'Tutorials'];
  const frequencyOptions = [
    { value: 'weekly', label: 'Weekly' },
    { value: 'biweekly', label: 'Bi-weekly' },
    { value: 'monthly', label: 'Monthly' }
  ];

  const validateForm = (): FormErrors => {
    const newErrors: FormErrors = {};

    if (!validateName(formData.name)) {
      newErrors.name = 'Name must be at least 2 characters';
    }

    if (!validateEmail(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (formData.interests.length === 0) {
      newErrors.interests = 'Please select at least one interest';
    }

    if (!formData.consent) {
      newErrors.consent = 'You must agree to receive emails';
    }

    return newErrors;
  };

  const handleInputChange = (field: keyof typeof formData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Clear error for this field when user starts typing
    if (errors[field as keyof FormErrors]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
    
    // Clear submit error when user makes changes
    if (submitError) {
      setSubmitError(null);
    }
  };

  const handleInterestToggle = (interest: string) => {
    const newInterests = formData.interests.includes(interest)
      ? formData.interests.filter(i => i !== interest)
      : [...formData.interests, interest];
    
    handleInputChange('interests', newInterests);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate form
    const formErrors = validateForm();
    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors);
      
      // Focus first error field
      if (formErrors.name) nameInputRef.current?.focus();
      else if (formErrors.email) document.getElementById('email')?.focus();
      else if (formErrors.interests) document.getElementById('interests-group')?.focus();
      else if (formErrors.consent) document.getElementById('consent')?.focus();
      
      return;
    }

    setIsSubmitting(true);
    setErrors({});
    setSubmitError(null);

    try {
      // Track subscription attempt
      trackEvent('Newsletter Subscription Started', {
        interests: formData.interests,
        frequency: formData.frequency,
        doubleOptIn: formData.doubleOptIn
      });

      const payload: SubscriptionPayload = {
        name: formData.name,
        email: formData.email,
        interests: formData.interests,
        frequency: formData.frequency,
        doubleOptIn: formData.doubleOptIn,
        consent: formData.consent
      };

      await subscribeToNewsletter(payload);
      
      // Track successful subscription
      trackEvent('Newsletter Subscription Completed', {
        interests: formData.interests,
        frequency: formData.frequency
      });

      // Show success modal
      setShowSuccessModal(true);
      
      // Reset form
      setFormData({
        name: '',
        email: '',
        interests: [],
        frequency: 'weekly',
        doubleOptIn: true,
        consent: false
      });
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Subscription failed. Please try again.';
      setSubmitError(errorMessage);
      
      trackEvent('Newsletter Subscription Failed', {
        error: errorMessage,
        interests: formData.interests,
        frequency: formData.frequency
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const interestColors = {
    'Web Dev': 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-700',
    'AI': 'bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-900/30 dark:text-purple-300 dark:border-purple-700',
    'Tools': 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-700',
    'Career': 'bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-900/30 dark:text-orange-300 dark:border-orange-700',
    'Tutorials': 'bg-teal-100 text-teal-800 border-teal-200 dark:bg-teal-900/30 dark:text-teal-300 dark:border-teal-700'
  };

  return (
    <>
      <motion.div
        initial={!isSticky ? { opacity: 0, y: 20 } : {}}
        animate={!isSticky ? { opacity: 1, y: 0 } : {}}
        className={`bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm ${
          isSticky ? 'lg:sticky lg:top-8' : ''
        }`}
      >
        <div className="p-6">
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              Join the Community
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Get the latest insights delivered straight to your inbox.
            </p>
          </div>

          <form ref={formRef} onSubmit={handleSubmit} className="space-y-4" noValidate>
            {/* Name Input */}
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Name
              </label>
              <input
                ref={nameInputRef}
                type="text"
                id="name"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                placeholder="Ajay"
                className={`w-full px-3 py-2 bg-white dark:bg-gray-700 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                  errors.name 
                    ? 'border-red-300 dark:border-red-600' 
                    : 'border-gray-300 dark:border-gray-600'
                }`}
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? 'name-error' : undefined}
                disabled={isSubmitting}
              />
              <AnimatePresence>
                {errors.name && (
                  <motion.p
                    id="name-error"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-1 text-sm text-red-600 dark:text-red-400"
                    role="alert"
                  >
                    <FiAlertCircle className="inline w-4 h-4 mr-1" aria-hidden="true" />
                    {errors.name}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            {/* Email Input */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Email
              </label>
              <input
                type="email"
                id="email"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                placeholder="you@codeharborhub.dev"
                className={`w-full px-3 py-2 bg-white dark:bg-gray-700 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                  errors.email 
                    ? 'border-red-300 dark:border-red-600' 
                    : 'border-gray-300 dark:border-gray-600'
                }`}
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? 'email-error' : undefined}
                disabled={isSubmitting}
              />
              <AnimatePresence>
                {errors.email && (
                  <motion.p
                    id="email-error"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-1 text-sm text-red-600 dark:text-red-400"
                    role="alert"
                  >
                    <FiAlertCircle className="inline w-4 h-4 mr-1" aria-hidden="true" />
                    {errors.email}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            {/* Interests */}
            <div>
              <fieldset>
                <legend className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Interests
                </legend>
                <div id="interests-group" className="flex flex-wrap gap-2" role="group" aria-labelledby="interests-label">
                  {availableInterests.map((interest) => (
                    <button
                      key={interest}
                      type="button"
                      onClick={() => handleInterestToggle(interest)}
                      className={`px-3 py-1.5 text-sm font-medium rounded-full border transition-all duration-200 ${
                        formData.interests.includes(interest)
                          ? interestColors[interest as keyof typeof interestColors]
                          : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600 dark:hover:bg-gray-600'
                      } ${errors.interests ? 'ring-1 ring-red-300 dark:ring-red-600' : ''}`}
                      aria-pressed={formData.interests.includes(interest)}
                      disabled={isSubmitting}
                    >
                      {interest}
                    </button>
                  ))}
                </div>
                <AnimatePresence>
                  {errors.interests && (
                    <motion.p
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mt-1 text-sm text-red-600 dark:text-red-400"
                      role="alert"
                    >
                      <FiAlertCircle className="inline w-4 h-4 mr-1" aria-hidden="true" />
                      {errors.interests}
                    </motion.p>
                  )}
                </AnimatePresence>
              </fieldset>
            </div>

            {/* Frequency */}
            <div>
              <fieldset>
                <legend className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Frequency
                </legend>
                <div className="flex gap-4" role="radiogroup">
                  {frequencyOptions.map((option) => (
                    <label key={option.value} className="flex items-center">
                      <input
                        type="radio"
                        name="frequency"
                        value={option.value}
                        checked={formData.frequency === option.value}
                        onChange={(e) => handleInputChange('frequency', e.target.value)}
                        className="w-4 h-4 text-blue-600 border-gray-300 dark:border-gray-600 focus:ring-blue-500 dark:bg-gray-700"
                        disabled={isSubmitting}
                      />
                      <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">{option.label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            </div>

            {/* Double Opt-in Toggle */}
            <div className="flex items-center">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData.doubleOptIn}
                  onChange={(e) => handleInputChange('doubleOptIn', e.target.checked)}
                  className="w-4 h-4 text-blue-600 border-gray-300 dark:border-gray-600 rounded focus:ring-blue-500 dark:bg-gray-700"
                  disabled={isSubmitting}
                />
                <span className="ml-2 text-sm text-gray-600 dark:text-gray-300">
                  Enable double opt-in (recommended)
                </span>
              </label>
            </div>

            {/* Consent Checkbox */}
            <div>
              <label className="flex items-start">
                <input
                  type="checkbox"
                  id="consent"
                  checked={formData.consent}
                  onChange={(e) => handleInputChange('consent', e.target.checked)}
                  className={`w-4 h-4 mt-1 text-blue-600 border rounded focus:ring-blue-500 dark:bg-gray-700 ${
                    errors.consent 
                      ? 'border-red-300 dark:border-red-600' 
                      : 'border-gray-300 dark:border-gray-600'
                  }`}
                  aria-invalid={!!errors.consent}
                  aria-describedby={errors.consent ? 'consent-error' : undefined}
                  disabled={isSubmitting}
                  required
                />
                <span className="ml-2 text-sm text-gray-600 dark:text-gray-300">
                  I agree to receive emails and I accept the{' '}
                  <a 
                    href="/privacy" 
                    className="text-blue-600 dark:text-blue-400 hover:underline"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    privacy policy
                  </a>
                  .
                </span>
              </label>
              <AnimatePresence>
                {errors.consent && (
                  <motion.p
                    id="consent-error"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-1 text-sm text-red-600 dark:text-red-400"
                    role="alert"
                  >
                    <FiAlertCircle className="inline w-4 h-4 mr-1" aria-hidden="true" />
                    {errors.consent}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            {/* Submit Error */}
            <AnimatePresence>
              {submitError && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg"
                  role="alert"
                  aria-live="polite"
                >
                  <p className="text-sm text-red-800 dark:text-red-200">
                    <FiAlertCircle className="inline w-4 h-4 mr-1" aria-hidden="true" />
                    {submitError}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Submit Button */}
            <motion.button
              type="submit"
              disabled={isSubmitting}
              whileHover={!isSubmitting ? { scale: 1.02 } : {}}
              whileTap={!isSubmitting ? { scale: 0.98 } : {}}
              className={`w-full flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800 transition-colors ${
                isSubmitting ? 'opacity-75 cursor-not-allowed' : ''
              }`}
              aria-describedby="submit-button-description"
            >
              <AnimatePresence mode="wait">
                {isSubmitting ? (
                  <motion.div
                    key="submitting"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex items-center gap-2"
                  >
                    <FiLoader className="w-4 h-4 animate-spin" aria-hidden="true" />
                    Joining...
                  </motion.div>
                ) : (
                  <motion.span
                    key="default"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    Join the list
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
            
            <p id="submit-button-description" className="text-xs text-gray-500 dark:text-gray-400 text-center">
              Free newsletter, unsubscribe anytime
            </p>
          </form>
        </div>
      </motion.div>

      {/* Success Modal */}
      <Modal
        isOpen={showSuccessModal}
        onClose={() => setShowSuccessModal(false)}
        title="Welcome to CodeHarborHub!"
        showLatestIssueButton={true}
      >
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
              <FiCheck className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <h4 className="font-medium text-gray-900 dark:text-white">Successfully subscribed!</h4>
              <p className="text-sm text-gray-600 dark:text-gray-300">Check your inbox for a confirmation email.</p>
            </div>
          </div>
          
          <div className="pl-13">
            <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
              You'll receive your first newsletter soon with the latest insights on web development, AI tools, and developer career tips.
            </p>
            
            {formData.doubleOptIn && (
              <p className="text-xs text-gray-500 dark:text-gray-400">
                <strong>Double opt-in enabled:</strong> Please confirm your subscription by clicking the link in your confirmation email.
              </p>
            )}
          </div>
        </div>
      </Modal>
    </>
  );
};

export default SubscribeForm;