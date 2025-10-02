import React from 'react';
import { motion } from 'framer-motion';
import { FiCalendar, FiClock, FiShare2, FiArrowRight } from 'react-icons/fi';
import { FaTwitter, FaLinkedin, FaFacebook } from 'react-icons/fa';
import { formatDate, generateShareUrl, trackEvent } from '../lib/utils';
import { isIssueRead, isBookmarked } from '../lib/storage';

interface Issue {
  id: string;
  title: string;
  date: string;
  excerpt: string;
  tags: string[];
  slug: string;
  readTime: string;
}

interface IssueCardProps {
  issue: Issue;
  index: number;
  onIssueClick?: (issue: Issue) => void;
}

const IssueCard: React.FC<IssueCardProps> = ({ issue, index, onIssueClick }) => {
  const [showShareMenu, setShowShareMenu] = React.useState(false);
  const [hasRead, setHasRead] = React.useState(false);
  const [bookmarked, setBookmarked] = React.useState(false);
  const issueUrl = `https://codeharborhub.dev/newsletter/issues/${issue.slug}`;

  React.useEffect(() => {
    setHasRead(isIssueRead(issue.id));
    setBookmarked(isBookmarked(issue.id));
  }, [issue.id]);

  const handleReadMore = () => {
    trackEvent('Newsletter Issue Clicked', {
      issueId: issue.id,
      title: issue.title,
      position: index + 1
    });
    
    if (onIssueClick) {
      onIssueClick(issue);
    } else {
      // Fallback: open in new tab
      window.open(issueUrl, '_blank');
    }
  };

  const handleShare = (platform: string) => {
    trackEvent('Newsletter Issue Shared', {
      issueId: issue.id,
      platform,
      title: issue.title
    });
    
    const shareUrl = generateShareUrl(platform, issue.title, issueUrl);
    window.open(shareUrl, '_blank', 'width=600,height=400');
    setShowShareMenu(false);
  };

  const tagColors = {
    'Web Dev': 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
    'AI': 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
    'Tools': 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
    'Career': 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300',
    'Tutorials': 'bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-300',
    'React': 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900/30 dark:text-cyan-300'
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.5 }}
      whileHover={{ y: -4 }}
      className={`bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 ${
        hasRead ? 'opacity-75' : ''
      }`}
    >
      <div className="p-6">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
            <div className="flex items-center gap-1">
              <FiCalendar className="w-4 h-4" aria-hidden="true" />
              <time dateTime={issue.date}>{formatDate(issue.date)}</time>
            </div>
            <div className="flex items-center gap-1">
              <FiClock className="w-4 h-4" aria-hidden="true" />
              <span>{issue.readTime}</span>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {hasRead && (
              <span className="text-xs text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 px-2 py-1 rounded-full">
                Read
              </span>
            )}
            {bookmarked && (
              <span className="text-xs text-yellow-600 dark:text-yellow-400 bg-yellow-50 dark:bg-yellow-900/20 px-2 py-1 rounded-full">
                Bookmarked
              </span>
            )}
          </div>
          
          <div className="relative">
            <button
              onClick={() => setShowShareMenu(!showShareMenu)}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              aria-label="Share this issue"
              aria-expanded={showShareMenu}
              aria-haspopup="menu"
            >
              <FiShare2 className="w-4 h-4 text-gray-500 dark:text-gray-400" />
            </button>
            
            {showShareMenu && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: -10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="absolute right-0 top-full mt-2 bg-white dark:bg-gray-700 rounded-lg shadow-lg border border-gray-200 dark:border-gray-600 z-10"
                role="menu"
              >
                <button
                  onClick={() => handleShare('twitter')}
                  className="flex items-center gap-2 w-full px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600 rounded-t-lg"
                  role="menuitem"
                >
                  <FaTwitter className="w-4 h-4 text-blue-400" />
                  Twitter
                </button>
                <button
                  onClick={() => handleShare('linkedin')}
                  className="flex items-center gap-2 w-full px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600"
                  role="menuitem"
                >
                  <FaLinkedin className="w-4 h-4 text-blue-600" />
                  LinkedIn
                </button>
                <button
                  onClick={() => handleShare('facebook')}
                  className="flex items-center gap-2 w-full px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600 rounded-b-lg"
                  role="menuitem"
                >
                  <FaFacebook className="w-4 h-4 text-blue-500" />
                  Facebook
                </button>
              </motion.div>
            )}
          </div>
        </div>
        
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3 line-clamp-2">
          {issue.title}
        </h3>
        
        <p className="text-gray-600 dark:text-gray-300 mb-4 line-clamp-3">
          {issue.excerpt}
        </p>
        
        <div className="flex flex-wrap gap-2 mb-4">
          {issue.tags.map((tag) => (
            <span
              key={tag}
              className={`px-2 py-1 text-xs font-medium rounded-full ${
                tagColors[tag as keyof typeof tagColors] || 
                'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300'
              }`}
            >
              {tag}
            </span>
          ))}
        </div>
        
        <button
          onClick={handleReadMore}
          className="flex items-center gap-2 text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors group"
          aria-label={`Read more about ${issue.title}`}
        >
          Read more
          <FiArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
        </button>
      </div>
    </motion.article>
  );
};

export default IssueCard;