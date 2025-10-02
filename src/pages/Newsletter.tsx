import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiMail, FiUsers, FiTrendingUp, FiRss, FiUser } from 'react-icons/fi';
import SubscribeForm from '../components/SubscribeForm';
import IssueList from '../components/IssueList';
import IssueDetail from '../components/IssueDetail';
import UserDashboard from '../components/UserDashboard';
import Toast from '../components/Toast';
import { trackEvent } from '../lib/utils';
import { getSubscription } from '../lib/storage';
import issuesData from '../data/issues.json';

interface Issue {
  id: string;
  title: string;
  date: string;
  excerpt: string;
  tags: string[];
  slug: string;
  readTime: string;
}

const Newsletter: React.FC = () => {
  const [showToast, setShowToast] = React.useState(false);
  const [toastMessage] = React.useState('');
  const [currentView, setCurrentView] = React.useState<'list' | 'detail' | 'dashboard'>('list');
  const [selectedIssue, setSelectedIssue] = React.useState<Issue | null>(null);
  const [showDashboard, setShowDashboard] = React.useState(false);
  const [isSubscribed, setIsSubscribed] = React.useState(false);

  useEffect(() => {
    // Check if user is subscribed
    const subscription = getSubscription();
    setIsSubscribed(!!subscription);
    
    // Update page title
    document.title = 'Newsletter - CodeHarborHub | Ship Smarter with Weekly Web Tech Insights';
    
    // Add meta description
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 
        'Join CodeHarborHub newsletter for weekly insights on web development, AI tools, and developer career tips. Short, practical content you can read in 3 minutes.'
      );
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = 'Join CodeHarborHub newsletter for weekly insights on web development, AI tools, and developer career tips. Short, practical content you can read in 3 minutes.';
      document.head.appendChild(meta);
    }

    // Add JSON-LD structured data
    const structuredData = {
      '@context': 'https://schema.org',
      '@type': 'Newsletter',
      'name': 'CodeHarborHub Newsletter',
      'description': 'Weekly insights on web development, AI tools, and developer career tips',
      'publisher': {
        '@type': 'Organization',
        'name': 'CodeHarborHub',
        'url': 'https://codeharborhub.dev'
      },
      'url': 'https://codeharborhub.dev/newsletter',
      'mainEntityOfPage': 'https://codeharborhub.dev/newsletter',
      'inLanguage': 'en-US',
      'hasPart': issuesData.map(issue => ({
        '@type': 'Article',
        'headline': issue.title,
        'datePublished': issue.date,
        'description': issue.excerpt,
        'keywords': issue.tags.join(', '),
        'url': `https://codeharborhub.dev/newsletter/issues/${issue.slug}`,
        'publisher': {
          '@type': 'Organization',
          'name': 'CodeHarborHub'
        }
      }))
    };

    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(structuredData);
    document.head.appendChild(script);

    // Track page view
    trackEvent('Newsletter Page Viewed');

    return () => {
      // Cleanup: remove added elements
      document.head.removeChild(script);
      const addedMeta = document.querySelector('meta[name="description"][content*="CodeHarborHub newsletter"]');
      if (addedMeta && addedMeta.parentNode) {
        addedMeta.parentNode.removeChild(addedMeta);
      }
    };
  }, []);

  const handleIssueClick = (issue: Issue) => {
    setSelectedIssue(issue);
    setCurrentView('detail');
  };

  const handleBackToList = () => {
    setCurrentView('list');
    setSelectedIssue(null);
  };

  const handleDashboardToggle = () => {
    setShowDashboard(!showDashboard);
  };

  // Get related issues for detail view
  const getRelatedIssues = (currentIssue: Issue): Issue[] => {
    return issuesData
      .filter(issue => 
        issue.id !== currentIssue.id && 
        issue.tags.some(tag => currentIssue.tags.includes(tag))
      )
      .slice(0, 4) as Issue[];
  };

  const stats = [
    { icon: FiUsers, label: 'Subscribers', value: '12,500+' },
    { icon: FiMail, label: 'Issues Sent', value: '156' },
    { icon: FiTrendingUp, label: 'Open Rate', value: '68%' }
  ];

  const benefits = [
    'Curated weekly insights that save you hours of research',
    'Practical tutorials and code examples you can use immediately', 
    'Career tips and industry trends from experienced developers'
  ];

  const handleCtaClick = () => {
    trackEvent('Newsletter Hero CTA Clicked');
    // Scroll to subscription form
    const subscribeForm = document.querySelector('form');
    if (subscribeForm) {
      subscribeForm.scrollIntoView({ behavior: 'smooth', block: 'center' });
      
      // Focus the first input after scrolling
      setTimeout(() => {
        const nameInput = subscribeForm.querySelector('input[type="text"]') as HTMLInputElement;
        if (nameInput) {
          nameInput.focus();
        }
      }, 500);
    }
  };

  // Show issue detail view
  if (currentView === 'detail' && selectedIssue) {
    return (
      <IssueDetail
        issue={selectedIssue}
        onBack={handleBackToList}
        relatedIssues={getRelatedIssues(selectedIssue)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* User Dashboard */}
      {showDashboard && (
        <UserDashboard
          onClose={() => setShowDashboard(false)}
          issues={issuesData}
        />
      )}
      
      {/* Hero Section */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="bg-gradient-to-br from-blue-50 via-white to-teal-50 dark:from-gray-800 dark:via-gray-900 dark:to-gray-800 py-16 lg:py-24"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Top Bar with User Dashboard Button */}
          {isSubscribed && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex justify-end mb-8"
            >
              <button
                onClick={handleDashboardToggle}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 dark:text-gray-300 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors shadow-sm"
              >
                <FiUser className="w-4 h-4" />
                My Dashboard
              </button>
            </motion.div>
          )}
          
          <div className="text-center max-w-4xl mx-auto">
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.6 }}
              className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white mb-6 leading-tight"
            >
              Ship smarter. Read weekly stories on{' '}
              <span className="bg-gradient-to-r from-blue-600 to-teal-600 bg-clip-text text-transparent">
                Web Tech, AI, and Developer Tooling
              </span>
            </motion.h1>
            
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.6 }}
              className="text-xl text-gray-600 dark:text-gray-300 mb-8 max-w-3xl mx-auto leading-relaxed"
            >
              Short, practical newsletters you can read in 3 minutes. Demos, resources, and project ideas.
            </motion.p>
            
            {/* Benefits */}
            <motion.ul
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.6 }}
              className="space-y-3 mb-8 text-left max-w-2xl mx-auto"
            >
              {benefits.map((benefit, index) => (
                <motion.li
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.8 + index * 0.1, duration: 0.5 }}
                  className="flex items-start gap-3"
                >
                  <div className="w-6 h-6 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <div className="w-2 h-2 bg-green-500 rounded-full" />
                  </div>
                  <span className="text-gray-700 dark:text-gray-300">{benefit}</span>
                </motion.li>
              ))}
            </motion.ul>
            
            <motion.button
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 1.1, duration: 0.5 }}
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleCtaClick}
              className="inline-flex items-center gap-3 px-8 py-4 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl"
              aria-label="Subscribe to the newsletter"
            >
              <FiMail className="w-5 h-5" aria-hidden="true" />
              Subscribe — it's free
            </motion.button>
            
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.3, duration: 0.5 }}
              className="text-sm text-gray-500 dark:text-gray-400 mt-4"
            >
              Join thousands of developers getting smarter every week
            </motion.p>
          </div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.5, duration: 0.6 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16 max-w-4xl mx-auto"
          >
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.7 + index * 0.1, duration: 0.5 }}
                className="text-center"
              >
                <div className="w-12 h-12 bg-white dark:bg-gray-800 rounded-lg shadow-md flex items-center justify-center mx-auto mb-3">
                  <stat.icon className="w-6 h-6 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                </div>
                <div className="text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</div>
                <div className="text-sm text-gray-600 dark:text-gray-300">{stat.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </motion.section>

      {/* Main Content */}
      <section className="py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-3 gap-8 xl:gap-12">
            {/* Left Column - Subscribe Form */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2, duration: 0.6 }}
              className="lg:col-span-1 order-2 lg:order-1"
            >
              <SubscribeForm isSticky={true} />
            </motion.div>

            {/* Right Column - Issues List */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4, duration: 0.6 }}
              className="lg:col-span-2 order-1 lg:order-2"
            >
              <IssueList 
                issues={issuesData} 
                onIssueClick={handleIssueClick}
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* RSS Section */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8, duration: 0.6 }}
        className="py-12 border-t border-gray-200 dark:border-gray-800"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex items-center justify-center gap-4 mb-4">
            <FiRss className="w-6 h-6 text-orange-500" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              RSS Feed Available
            </h2>
          </div>
          <p className="text-gray-600 dark:text-gray-300 mb-4">
            Prefer RSS? Subscribe to our feed and get updates in your favorite reader.
          </p>
          <a
            href="/rss.xml"
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-900/20 rounded-lg hover:bg-orange-100 dark:hover:bg-orange-900/40 transition-colors"
            onClick={() => trackEvent('RSS Feed Clicked')}
          >
            <FiRss className="w-4 h-4" aria-hidden="true" />
            Subscribe via RSS
          </a>
        </div>
      </motion.section>

      {/* Toast Notifications */}
      <Toast
        message={toastMessage}
        type="info"
        isVisible={showToast}
        onClose={() => setShowToast(false)}
      />
    </div>
  );
};

export default Newsletter;