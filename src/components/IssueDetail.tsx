import React, { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiArrowLeft,
  FiCalendar,
  FiClock,
  FiShare2,
  FiBookmark,
  FiBookOpen,
  FiEye,
  FiThumbsUp,
  FiMessageCircle,
  FiExternalLink
} from "react-icons/fi";



import { FaTwitter, FaLinkedin, FaFacebook, FaCopy } from "react-icons/fa";
import { formatDate, generateShareUrl, trackEvent } from "../lib/utils";
import {
  addToReadingHistory,
  addBookmark,
  removeBookmark,
  isBookmarked,
  isIssueRead,
} from "../lib/storage";
import Toast from "./Toast";
import { i } from "framer-motion/client";

interface Issue {
  id: string;
  title: string;
  date: string;
  excerpt: string;
  tags: string[];
  slug: string;
  readTime: string;
  content?: string;
  author?: {
    name: string;
    avatar: string;
    bio: string;
  };
  stats?: {
    views: number;
    likes: number;
    comments: number;
  };
}

interface IssueDetailProps {
  issue: Issue;
  onBack: () => void;
  relatedIssues?: Issue[];
}

const IssueDetail: React.FC<IssueDetailProps> = ({
  issue,
  onBack,
  relatedIssues = [],
}) => {
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [readingTime, setReadingTime] = useState(0);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState<"success" | "error" | "info">(
    "success"
  );
  const [hasRead, setHasRead] = useState(false);

  const contentRef = useRef<HTMLDivElement>(null);
  const startTimeRef = useRef<number>(Date.now());
  const shareMenuRef = useRef<HTMLDivElement>(null);

  const issueUrl = `https://codeharborhub.github.io/newsletter/issues/${issue.slug}`;

  useEffect(() => {
    setBookmarked(isBookmarked(issue.id));
    setHasRead(isIssueRead(issue.id));
    startTimeRef.current = Date.now();

    // Track page view
    trackEvent("Newsletter Issue Viewed", {
      issueId: issue.id,
      title: issue.title,
      slug: issue.slug,
    });

    // Update page title
    document.title = `${issue.title} - CodeHarborHub Newsletter`;

    // Add reading time tracking
    const handleBeforeUnload = () => {
      const timeSpent = Math.floor((Date.now() - startTimeRef.current) / 1000);
      if (timeSpent > 10) {
        // Only track if spent more than 10 seconds
        addToReadingHistory(issue.id, timeSpent);
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    // Mark as read after 30 seconds or when scrolled to bottom
    const markAsReadTimer = setTimeout(() => {
      if (!hasRead) {
        addToReadingHistory(issue.id, 30);
        setHasRead(true);
      }
    }, 30000);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      clearTimeout(markAsReadTimer);

      // Save reading time on unmount
      const timeSpent = Math.floor((Date.now() - startTimeRef.current) / 1000);
      if (timeSpent > 5) {
        addToReadingHistory(issue.id, timeSpent);
      }
    };
  }, [issue.id, issue.title, issue.slug, hasRead]);

  // Close share menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        shareMenuRef.current &&
        !shareMenuRef.current.contains(event.target as Node)
      ) {
        setShowShareMenu(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Scroll tracking for reading progress
  useEffect(() => {
    const handleScroll = () => {
      if (contentRef.current) {
        const { scrollTop, scrollHeight, clientHeight } =
          document.documentElement;
        const scrollPercent = (scrollTop / (scrollHeight - clientHeight)) * 100;

        // Mark as read when 80% scrolled
        if (scrollPercent > 80 && !hasRead) {
          const timeSpent = Math.floor(
            (Date.now() - startTimeRef.current) / 1000
          );
          addToReadingHistory(issue.id, timeSpent);
          setHasRead(true);
        }
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [issue.id, hasRead]);

  const handleBookmarkToggle = () => {
    if (bookmarked) {
      removeBookmark(issue.id);
      setBookmarked(false);
      showToastMessage("Bookmark removed", "info");
      trackEvent("Newsletter Issue Unbookmarked", {
        issueId: issue.id,
        title: issue.title,
      });
    } else {
      addBookmark(issue.id);
      setBookmarked(true);
      showToastMessage("Issue bookmarked!", "success");
      trackEvent("Newsletter Issue Bookmarked", {
        issueId: issue.id,
        title: issue.title,
      });
    }
  };

  const handleShare = (platform: string) => {
    trackEvent("Newsletter Issue Shared", {
      issueId: issue.id,
      platform,
      title: issue.title,
    });

    if (platform === "copy") {
      navigator.clipboard
        .writeText(issueUrl)
        .then(() => {
          showToastMessage("Link copied to clipboard!", "success");
        })
        .catch(() => {
          showToastMessage("Failed to copy link", "error");
        });
    } else {
      const shareUrl = generateShareUrl(platform, issue.title, issueUrl);
      window.open(shareUrl, "_blank", "width=600,height=400");
    }

    setShowShareMenu(false);
  };

  const showToastMessage = (
    message: string,
    type: "success" | "error" | "info"
  ) => {
    setToastMessage(message);
    setToastType(type);
    setShowToast(true);
  };

  const handleRelatedIssueClick = (relatedIssue: Issue) => {
    trackEvent("Related Issue Clicked", {
      fromIssueId: issue.id,
      toIssueId: relatedIssue.id,
      title: relatedIssue.title,
    });
  };

  const tagColors = {
    "Web Dev":
      "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
    AI: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
    Tools:
      "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
    Career:
      "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300",
    Tutorials:
      "bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-300",
    React: "bg-cyan-100 text-cyan-800 dark:bg-cyan-900/30 dark:text-cyan-300",
  };

  // Mock content for demonstration
  const mockContent = `
  <div class="w-full h-64 flex flex-col items-center justify-center border-4 border-dashed border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-800 text-center p-6">
  <h2 class="text-2xl font-bold mb-4">Coming Soon!</h2>
  <p class="text-gray-600 dark:text-gray-300">The full content of this newsletter issue will be available here soon. Stay tuned!</p>
</div>
`;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-40"
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <button
              onClick={onBack}
              className="flex items-center gap-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors"
              aria-label="Go back to newsletter list"
            >
              <FiArrowLeft className="w-5 h-5" />
              <span className="hidden sm:inline">Back to Newsletter</span>
            </button>

            <div className="flex items-center gap-3">
              <button
                onClick={handleBookmarkToggle}
                className={`p-2 rounded-lg transition-colors ${bookmarked
                    ? "text-yellow-600 bg-yellow-50 dark:bg-yellow-900/20 dark:text-yellow-400"
                    : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
                  }`}
                aria-label={bookmarked ? "Remove bookmark" : "Add bookmark"}
              >
                <FiBookmark
                  className={`w-5 h-5 ${bookmarked ? "fill-current" : ""}`}
                />
              </button>

              <div className="relative" ref={shareMenuRef}>
                <button
                  onClick={() => setShowShareMenu(!showShareMenu)}
                  className="p-2 rounded-lg text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  aria-label="Share this issue"
                  aria-expanded={showShareMenu}
                >
                  <FiShare2 className="w-5 h-5" />
                </button>

                <AnimatePresence>
                  {showShareMenu && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95, y: -10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: -10 }}
                      className="absolute right-0 top-full mt-2 bg-white dark:bg-gray-700 rounded-lg shadow-lg border border-gray-200 dark:border-gray-600 z-50 min-w-[160px]"
                    >
                      <div className="py-2">
                        <button
                          onClick={() => handleShare("twitter")}
                          className="flex items-center gap-3 w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600"
                        >
                          <FaTwitter className="w-4 h-4 text-blue-400" />
                          Twitter
                        </button>
                        <button
                          onClick={() => handleShare("linkedin")}
                          className="flex items-center gap-3 w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600"
                        >
                          <FaLinkedin className="w-4 h-4 text-blue-600" />
                          LinkedIn
                        </button>
                        <button
                          onClick={() => handleShare("facebook")}
                          className="flex items-center gap-3 w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600"
                        >
                          <FaFacebook className="w-4 h-4 text-blue-500" />
                          Facebook
                        </button>
                        <hr className="my-1 border-gray-200 dark:border-gray-600" />
                        <button
                          onClick={() => handleShare("copy")}
                          className="flex items-center gap-3 w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600"
                        >
                          <FaCopy className="w-4 h-4 text-gray-500" />
                          Copy Link
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <article>
          {/* Article Header */}
          <motion.header
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mb-8"
          >
            <div className="flex flex-wrap gap-2 mb-4">
              {issue.tags.map((tag) => (
                <span
                  key={tag}
                  className={`px-3 py-1 text-sm font-medium rounded-full ${tagColors[tag as keyof typeof tagColors] ||
                    "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300"
                    }`}
                >
                  {tag}
                </span>
              ))}
            </div>

            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4 leading-tight">
              {issue.title}
            </h1>

            <p className="text-xl text-gray-600 dark:text-gray-300 mb-6 leading-relaxed">
              {issue.excerpt}
            </p>

            <div className="flex flex-wrap items-center gap-6 text-sm text-gray-500 dark:text-gray-400">
              <div className="flex items-center gap-2">
                <FiCalendar className="w-4 h-4" />
                <time dateTime={issue.date}>{formatDate(issue.date)}</time>
              </div>
              <div className="flex items-center gap-2">
                <FiClock className="w-4 h-4" />
                <span>{issue.readTime}</span>
              </div>
              {issue.stats && (
                <>
                  <div className="flex items-center gap-2">
                    <FiEye className="w-4 h-4" />
                    <span>{issue.stats.views.toLocaleString()} views</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <FiThumbsUp className="w-4 h-4" />
                    <span>{issue.stats.likes} likes</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <FiMessageCircle className="w-4 h-4" />
                    <span>{issue.stats.comments} comments</span>
                  </div>
                </>
              )}
              {hasRead && (
                <div className="flex items-center gap-2 text-green-600 dark:text-green-400">
                  <FiBookOpen className="w-4 h-4" />
                  <span>Read</span>
                </div>
              )}
            </div>
          </motion.header>

          {/* Article Content */}
          <motion.div
            ref={contentRef}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="prose prose-lg dark:prose-invert max-w-none mb-12 text-gray-800 dark:text-gray-200"
            dangerouslySetInnerHTML={{ __html: issue.content || mockContent }}
          />

          {/* Author Info */}
          {issue.author && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-gray-50 dark:bg-gray-800 rounded-xl p-6 mb-8"
            >
              <div className="flex items-start gap-4">
                <img
                  src={issue.author.avatar}
                  alt={issue.author.name}
                  className="w-16 h-16 rounded-full object-cover"
                />
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
                    {issue.author.name}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-300">
                    {issue.author.bio}
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {/* Related Issues */}
          {relatedIssues.length > 0 && (
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="border-t border-gray-200 dark:border-gray-700 pt-8"
            >
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
                Related Issues
              </h2>
              <div className="grid gap-6 md:grid-cols-2">
                {relatedIssues.slice(0, 4).map((relatedIssue, index) => (
                  <motion.article
                    key={relatedIssue.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 + index * 0.1 }}
                    className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4 hover:shadow-md transition-shadow cursor-pointer"
                    onClick={() => handleRelatedIssueClick(relatedIssue)}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <time className="text-sm text-gray-500 dark:text-gray-400">
                        {formatDate(relatedIssue.date)}
                      </time>
                      <FiExternalLink className="w-4 h-4 text-gray-400" />
                    </div>
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-2 line-clamp-2">
                      {relatedIssue.title}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-2 mb-3">
                      {relatedIssue.excerpt}
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {relatedIssue.tags.slice(0, 2).map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </motion.article>
                ))}
              </div>
            </motion.section>
          )}
        </article>
      </main>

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

export default IssueDetail;
