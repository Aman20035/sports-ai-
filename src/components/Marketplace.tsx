'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Search, 
  Filter, 
  Star, 
  Download, 
  Eye, 
  Heart,
  Grid,
  List,
  Tag,
  Code,
  Palette,
  Database,
  Zap
} from 'lucide-react';
import toast from 'react-hot-toast';

interface MarketplaceItem {
  id: string;
  name: string;
  description: string;
  category: 'template' | 'component' | 'theme' | 'plugin';
  type: 'free' | 'premium';
  price?: number;
  rating: number;
  downloads: number;
  author: string;
  tags: string[];
  preview: string;
  features: string[];
}

const MOCK_ITEMS: MarketplaceItem[] = [
  {
    id: '1',
    name: 'E-commerce Landing Page',
    description: 'Complete e-commerce landing page with product showcase, testimonials, and CTA sections.',
    category: 'template',
    type: 'free',
    rating: 4.8,
    downloads: 1250,
    author: 'Design Studio',
    tags: ['ecommerce', 'landing', 'responsive'],
    preview: '/placeholder-template.jpg',
    features: ['Responsive Design', 'Product Showcase', 'Testimonials', 'Contact Form']
  },
  {
    id: '2',
    name: 'Modern Dashboard Layout',
    description: 'Clean and modern dashboard layout with sidebar navigation and data visualization components.',
    category: 'template',
    type: 'premium',
    price: 29,
    rating: 4.9,
    downloads: 890,
    author: 'UI Pro',
    tags: ['dashboard', 'admin', 'analytics'],
    preview: '/placeholder-dashboard.jpg',
    features: ['Sidebar Navigation', 'Data Charts', 'User Management', 'Settings Panel']
  },
  {
    id: '3',
    name: 'Animated Button Pack',
    description: 'Collection of 20+ animated buttons with hover effects and different styles.',
    category: 'component',
    type: 'free',
    rating: 4.7,
    downloads: 2100,
    author: 'Component Lab',
    tags: ['buttons', 'animations', 'interactive'],
    preview: '/placeholder-buttons.jpg',
    features: ['20+ Button Styles', 'Hover Animations', 'Customizable Colors', 'Easy Integration']
  },
  {
    id: '4',
    name: 'Dark Theme Pack',
    description: 'Professional dark theme with carefully selected colors and typography.',
    category: 'theme',
    type: 'free',
    rating: 4.6,
    downloads: 1800,
    author: 'Theme Master',
    tags: ['dark', 'professional', 'modern'],
    preview: '/placeholder-theme.jpg',
    features: ['Dark Color Palette', 'Typography System', 'Component Styles', 'Easy Customization']
  },
  {
    id: '5',
    name: 'Payment Integration Plugin',
    description: 'Complete payment integration with Stripe, PayPal, and other payment providers.',
    category: 'plugin',
    type: 'premium',
    price: 49,
    rating: 4.9,
    downloads: 650,
    author: 'Dev Tools',
    tags: ['payments', 'stripe', 'ecommerce'],
    preview: '/placeholder-payment.jpg',
    features: ['Stripe Integration', 'PayPal Support', 'Security Features', 'Documentation']
  },
  {
    id: '6',
    name: 'Blog Layout Template',
    description: 'Beautiful blog layout with article cards, sidebar, and pagination.',
    category: 'template',
    type: 'free',
    rating: 4.5,
    downloads: 950,
    author: 'Blog Builder',
    tags: ['blog', 'content', 'responsive'],
    preview: '/placeholder-blog.jpg',
    features: ['Article Cards', 'Sidebar Widgets', 'Pagination', 'SEO Optimized']
  }
];

const CATEGORIES = [
  { id: 'all', label: 'All', icon: Grid },
  { id: 'template', label: 'Templates', icon: Code },
  { id: 'component', label: 'Components', icon: Palette },
  { id: 'theme', label: 'Themes', icon: Database },
  { id: 'plugin', label: 'Plugins', icon: Zap },
];

export default function Marketplace() {
  const [items, setItems] = useState<MarketplaceItem[]>(MOCK_ITEMS);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<'popular' | 'rating' | 'newest' | 'price'>('popular');
  const [priceFilter, setPriceFilter] = useState<'all' | 'free' | 'premium'>('all');

  const filteredItems = items.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    const matchesPrice = priceFilter === 'all' || 
                        (priceFilter === 'free' && item.type === 'free') ||
                        (priceFilter === 'premium' && item.type === 'premium');
    
    return matchesSearch && matchesCategory && matchesPrice;
  });

  const sortedItems = [...filteredItems].sort((a, b) => {
    switch (sortBy) {
      case 'popular':
        return b.downloads - a.downloads;
      case 'rating':
        return b.rating - a.rating;
      case 'newest':
        return b.id.localeCompare(a.id);
      case 'price':
        return (a.price || 0) - (b.price || 0);
      default:
        return 0;
    }
  });

  const handleDownload = (item: MarketplaceItem) => {
    toast.success(`${item.name} added to your project!`);
  };

  const handlePreview = (item: MarketplaceItem) => {
    
    toast.success(`Previewing ${item.name}`);
  };

  const handleFavorite = (itemId: string) => {
    toast.success('Added to favorites!');
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      {/* Header */}
      <div className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 p-6">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl font-bold mb-2">Marketplace</h1>
          <p className="text-muted-foreground">
            Discover and download templates, components, themes, and plugins
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6">
        {/* Filters */}
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 mb-6">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search marketplace..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
                />
              </div>
            </div>

            {/* Category Filter */}
            <div className="flex space-x-2">
              {CATEGORIES.map((category) => (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    selectedCategory === category.id
                      ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200'
                      : 'text-muted-foreground hover:bg-slate-100 dark:hover:bg-slate-700'
                  }`}
                >
                  <category.icon className="w-4 h-4" />
                  <span>{category.label}</span>
                </button>
              ))}
            </div>

            {/* Sort and View */}
            <div className="flex items-center space-x-4">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
              >
                <option value="popular">Most Popular</option>
                <option value="rating">Highest Rated</option>
                <option value="newest">Newest</option>
                <option value="price">Price: Low to High</option>
              </select>

              <div className="flex border border-slate-300 dark:border-slate-600 rounded-lg">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 ${viewMode === 'grid' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200' : 'text-muted-foreground hover:bg-slate-100 dark:hover:bg-slate-700'}`}
                >
                  <Grid className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 ${viewMode === 'list' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200' : 'text-muted-foreground hover:bg-slate-100 dark:hover:bg-slate-700'}`}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Price Filter */}
          <div className="mt-4 flex items-center space-x-4">
            <span className="text-sm font-medium">Price:</span>
            <div className="flex space-x-2">
              {[
                { id: 'all', label: 'All' },
                { id: 'free', label: 'Free' },
                { id: 'premium', label: 'Premium' },
              ].map((filter) => (
                <button
                  key={filter.id}
                  onClick={() => setPriceFilter(filter.id as any)}
                  className={`px-3 py-1 rounded-full text-sm ${
                    priceFilter === filter.id
                      ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200'
                      : 'text-muted-foreground hover:bg-slate-100 dark:hover:bg-slate-700'
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Results */}
        <div className="mb-4 flex items-center justify-between">
          <p className="text-muted-foreground">
            {sortedItems.length} item{sortedItems.length !== 1 ? 's' : ''} found
          </p>
        </div>

        {/* Items Grid/List */}
        {sortedItems.length === 0 ? (
          <div className="text-center py-12">
            <Search className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No items found</h3>
            <p className="text-muted-foreground">
              Try adjusting your search or filter criteria
            </p>
          </div>
        ) : (
          <div className={viewMode === 'grid' 
            ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6'
            : 'space-y-4'
          }>
            {sortedItems.map((item) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -2 }}
                className={`bg-white dark:bg-slate-800 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 ${
                  viewMode === 'list' ? 'p-6 flex items-center space-x-6' : 'p-6'
                }`}
              >
                {viewMode === 'grid' ? (
                  <>
                    {/* Preview Image */}
                    <div className="aspect-video bg-slate-100 dark:bg-slate-700 rounded-lg mb-4 flex items-center justify-center">
                      <div className="text-center">
                        <div className="w-16 h-16 bg-slate-200 dark:bg-slate-600 rounded-lg mx-auto mb-2 flex items-center justify-center">
                          {item.category === 'template' && <Code className="w-8 h-8 text-slate-400" />}
                          {item.category === 'component' && <Palette className="w-8 h-8 text-slate-400" />}
                          {item.category === 'theme' && <Database className="w-8 h-8 text-slate-400" />}
                          {item.category === 'plugin' && <Zap className="w-8 h-8 text-slate-400" />}
                        </div>
                        <p className="text-sm text-muted-foreground">Preview</p>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="space-y-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-semibold text-lg">{item.name}</h3>
                          <p className="text-sm text-muted-foreground capitalize">{item.category}</p>
                        </div>
                        <div className="flex items-center space-x-1">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            item.type === 'free' 
                              ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                              : 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
                          }`}>
                            {item.type === 'free' ? 'Free' : `$${item.price}`}
                          </span>
                        </div>
                      </div>

                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {item.description}
                      </p>

                      <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                        <div className="flex items-center space-x-1">
                          <Star className="w-4 h-4 text-yellow-500 fill-current" />
                          <span>{item.rating}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Download className="w-4 h-4" />
                          <span>{item.downloads}</span>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-1">
                        {item.tags.slice(0, 3).map((tag, index) => (
                          <span
                            key={index}
                            className="px-2 py-1 bg-slate-100 dark:bg-slate-700 text-xs rounded-full"
                          >
                            {tag}
                          </span>
                        ))}
                        {item.tags.length > 3 && (
                          <span className="text-xs text-muted-foreground">
                            +{item.tags.length - 3} more
                          </span>
                        )}
                      </div>

                      <div className="flex items-center justify-between pt-3">
                        <span className="text-sm text-muted-foreground">by {item.author}</span>
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handlePreview(item)}
                            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleFavorite(item.id)}
                            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                          >
                            <Heart className="w-4 h-4" />
                          </button>
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleDownload(item)}
                            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm font-medium"
                          >
                            Download
                          </motion.button>
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="w-32 h-20 bg-slate-100 dark:bg-slate-700 rounded-lg flex items-center justify-center">
                      {item.category === 'template' && <Code className="w-8 h-8 text-slate-400" />}
                      {item.category === 'component' && <Palette className="w-8 h-8 text-slate-400" />}
                      {item.category === 'theme' && <Database className="w-8 h-8 text-slate-400" />}
                      {item.category === 'plugin' && <Zap className="w-8 h-8 text-slate-400" />}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="font-semibold text-lg">{item.name}</h3>
                          <p className="text-sm text-muted-foreground">{item.description}</p>
                        </div>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          item.type === 'free' 
                            ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                            : 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
                        }`}>
                          {item.type === 'free' ? 'Free' : `$${item.price}`}
                        </span>
                      </div>
                      <div className="flex items-center space-x-4 text-sm text-muted-foreground mb-2">
                        <div className="flex items-center space-x-1">
                          <Star className="w-4 h-4 text-yellow-500 fill-current" />
                          <span>{item.rating}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Download className="w-4 h-4" />
                          <span>{item.downloads} downloads</span>
                        </div>
                        <span>by {item.author}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        {item.tags.map((tag, index) => (
                          <span
                            key={index}
                            className="px-2 py-1 bg-slate-100 dark:bg-slate-700 text-xs rounded-full"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handlePreview(item)}
                        className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleFavorite(item.id)}
                        className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                      >
                        <Heart className="w-4 h-4" />
                      </button>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleDownload(item)}
                        className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm font-medium"
                      >
                        Download
                      </motion.button>
                    </div>
                  </>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
