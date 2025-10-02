import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiSearch, FiFilter, FiX } from 'react-icons/fi';
import IssueCard from './IssueCard';
import { debounce } from '../lib/utils';

interface Issue {
  id: string;
  title: string;
  date: string;
  excerpt: string;
  tags: string[];
  slug: string;
  readTime: string;
}

interface IssueListProps {
  issues: Issue[];
  onIssueClick?: (issue: Issue) => void;
}

const IssueList: React.FC<IssueListProps> = ({ issues, onIssueClick }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  
  // Add search to history when user searches
  const debouncedSearch = useMemo(
    () => debounce((term: string) => {
      setSearchTerm(term);
      if (term.trim()) {
        // Import and use addToSearchHistory
        import('../lib/storage').then(({ addToSearchHistory }) => {
          addToSearchHistory(term);
        });
      }
    }, 300),
    []
  );

  // Get all unique tags
  const allTags = useMemo(() => {
    const tags = new Set<string>();
    issues.forEach(issue => issue.tags.forEach(tag => tags.add(tag)));
    return Array.from(tags).sort();
  }, [issues]);


  // Filter issues
  const filteredIssues = useMemo(() => {
    return issues.filter(issue => {
      const matchesSearch = searchTerm === '' || 
        issue.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        issue.excerpt.toLowerCase().includes(searchTerm.toLowerCase());
        
      const matchesTags = selectedTags.length === 0 ||
        selectedTags.some(tag => issue.tags.includes(tag));
        
      return matchesSearch && matchesTags;
    });
  }, [issues, searchTerm, selectedTags]);

  const handleTagToggle = (tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag) 
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    );
  };

  const clearAllFilters = () => {
    setSearchTerm('');
    setSelectedTags([]);
  };

  const hasActiveFilters = searchTerm !== '' || selectedTags.length > 0;

  return (
    <section className="space-y-6" aria-label="Newsletter issues">
      {/* Search and Filter Header */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            Recent Issues
          </h2>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
            aria-expanded={showFilters}
            aria-controls="filter-panel"
          >
            <FiFilter className="w-4 h-4" aria-hidden="true" />
            Filters
            {hasActiveFilters && (
              <span className="w-2 h-2 bg-blue-500 rounded-full" aria-label="Active filters" />
            )}
          </button>
        </div>

        {/* Search Input */}
        <div className="relative">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" aria-hidden="true" />
          <input
            type="text"
            placeholder="Search articles..."
            onChange={(e) => debouncedSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            aria-label="Search newsletter issues"
          />
        </div>

        {/* Filter Panel */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              id="filter-panel"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg border border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-medium text-gray-900 dark:text-white">
                    Filter by Topic
                  </h3>
                  {hasActiveFilters && (
                    <button
                      onClick={clearAllFilters}
                      className="flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300"
                    >
                      <FiX className="w-3 h-3" />
                      Clear all
                    </button>
                  )}
                </div>
                
                <div className="flex flex-wrap gap-2">
                  {allTags.map((tag) => (
                    <button
                      key={tag}
                      onClick={() => handleTagToggle(tag)}
                      className={`px-3 py-1.5 text-sm font-medium rounded-full border transition-colors ${
                        selectedTags.includes(tag)
                          ? 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-700'
                          : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600 dark:hover:bg-gray-600'
                      }`}
                      aria-pressed={selectedTags.includes(tag)}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Results */}
      <div className="space-y-4">
        {filteredIssues.length > 0 ? (
          <>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              {filteredIssues.length} {filteredIssues.length === 1 ? 'issue' : 'issues'} found
            </p>
            
            <div className="grid gap-6">
              <AnimatePresence mode="popLayout">
                {filteredIssues.map((issue, index) => (
                  <IssueCard 
                    key={issue.id} 
                    issue={issue} 
                    index={index}
                    onIssueClick={onIssueClick}
                  />
                ))}
              </AnimatePresence>
            </div>
          </>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <p className="text-gray-500 dark:text-gray-400 mb-4">
              No issues found matching your criteria.
            </p>
            {hasActiveFilters && (
              <button
                onClick={clearAllFilters}
                className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium"
              >
                Clear filters to see all issues
              </button>
            )}
          </motion.div>
        )}
      </div>
    </section>
  );
};

export default IssueList;