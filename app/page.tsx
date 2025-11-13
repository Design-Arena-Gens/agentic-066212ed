'use client'

import { useState } from 'react'
import { format } from 'date-fns'

interface Platform {
  id: string
  name: string
  icon: string
  enabled: boolean
}

interface BlogPost {
  title: string
  content: string
  url: string
  image?: string
  scheduledTime?: string
}

interface PostResult {
  platform: string
  success: boolean
  message: string
  postUrl?: string
}

export default function Home() {
  const [platforms, setPlatforms] = useState<Platform[]>([
    { id: 'twitter', name: 'Twitter/X', icon: '𝕏', enabled: false },
    { id: 'linkedin', name: 'LinkedIn', icon: '💼', enabled: false },
    { id: 'facebook', name: 'Facebook', icon: '📘', enabled: false },
    { id: 'instagram', name: 'Instagram', icon: '📷', enabled: false },
    { id: 'reddit', name: 'Reddit', icon: '🤖', enabled: false },
    { id: 'mastodon', name: 'Mastodon', icon: '🐘', enabled: false },
  ])

  const [blogPost, setBlogPost] = useState<BlogPost>({
    title: '',
    content: '',
    url: '',
    image: '',
    scheduledTime: '',
  })

  const [posting, setPosting] = useState(false)
  const [results, setResults] = useState<PostResult[]>([])
  const [apiKeys, setApiKeys] = useState<Record<string, string>>({})
  const [showApiKeys, setShowApiKeys] = useState(false)

  const togglePlatform = (id: string) => {
    setPlatforms(platforms.map(p =>
      p.id === id ? { ...p, enabled: !p.enabled } : p
    ))
  }

  const handlePost = async () => {
    if (!blogPost.title || !blogPost.content) {
      alert('Please fill in title and content')
      return
    }

    const enabledPlatforms = platforms.filter(p => p.enabled)
    if (enabledPlatforms.length === 0) {
      alert('Please select at least one platform')
      return
    }

    setPosting(true)
    setResults([])

    try {
      const response = await fetch('/api/post', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          post: blogPost,
          platforms: enabledPlatforms.map(p => p.id),
          apiKeys,
        }),
      })

      const data = await response.json()
      setResults(data.results || [])
    } catch (error) {
      console.error('Error posting:', error)
      setResults([{
        platform: 'System',
        success: false,
        message: 'Failed to post. Please try again.',
      }])
    } finally {
      setPosting(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <header className="text-center mb-12">
          <h1 className="text-5xl font-bold text-gray-900 dark:text-white mb-3">
            📱 Social Media Blog Poster
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300">
            Automatically share your blog posts across multiple platforms
          </p>
        </header>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Left Column - Blog Post Form */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
              ✍️ Blog Post Details
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Title *
                </label>
                <input
                  type="text"
                  value={blogPost.title}
                  onChange={(e) => setBlogPost({ ...blogPost, title: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="Enter your blog post title"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Content *
                </label>
                <textarea
                  value={blogPost.content}
                  onChange={(e) => setBlogPost({ ...blogPost, content: e.target.value })}
                  rows={6}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="Enter your blog post content or excerpt"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Blog URL
                </label>
                <input
                  type="url"
                  value={blogPost.url}
                  onChange={(e) => setBlogPost({ ...blogPost, url: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="https://yourblog.com/post"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Image URL
                </label>
                <input
                  type="url"
                  value={blogPost.image}
                  onChange={(e) => setBlogPost({ ...blogPost, image: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="https://yourblog.com/image.jpg"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Schedule Time (Optional)
                </label>
                <input
                  type="datetime-local"
                  value={blogPost.scheduledTime}
                  onChange={(e) => setBlogPost({ ...blogPost, scheduledTime: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                />
              </div>
            </div>
          </div>

          {/* Right Column - Platform Selection */}
          <div className="space-y-6">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
                🌐 Select Platforms
              </h2>

              <div className="space-y-3">
                {platforms.map((platform) => (
                  <div
                    key={platform.id}
                    onClick={() => togglePlatform(platform.id)}
                    className={`flex items-center justify-between p-4 rounded-xl cursor-pointer transition-all ${
                      platform.enabled
                        ? 'bg-blue-100 dark:bg-blue-900 border-2 border-blue-500'
                        : 'bg-gray-50 dark:bg-gray-700 border-2 border-transparent hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <span className="text-2xl">{platform.icon}</span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {platform.name}
                      </span>
                    </div>
                    <div
                      className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                        platform.enabled
                          ? 'bg-blue-500 border-blue-500'
                          : 'border-gray-300 dark:border-gray-600'
                      }`}
                    >
                      {platform.enabled && (
                        <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" />
                        </svg>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6">
                <button
                  onClick={() => setShowApiKeys(!showApiKeys)}
                  className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
                >
                  {showApiKeys ? '🔒 Hide API Keys' : '🔑 Configure API Keys (Optional)'}
                </button>

                {showApiKeys && (
                  <div className="mt-4 space-y-3">
                    {platforms.filter(p => p.enabled).map((platform) => (
                      <input
                        key={platform.id}
                        type="password"
                        placeholder={`${platform.name} API Key`}
                        value={apiKeys[platform.id] || ''}
                        onChange={(e) => setApiKeys({ ...apiKeys, [platform.id]: e.target.value })}
                        className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white"
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>

            <button
              onClick={handlePost}
              disabled={posting}
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold py-4 px-6 rounded-xl shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed text-lg"
            >
              {posting ? '📤 Posting...' : '🚀 Post to Selected Platforms'}
            </button>
          </div>
        </div>

        {/* Results Section */}
        {results.length > 0 && (
          <div className="mt-8 bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
              📊 Posting Results
            </h2>
            <div className="space-y-3">
              {results.map((result, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-lg border-2 ${
                    result.success
                      ? 'bg-green-50 dark:bg-green-900/20 border-green-500'
                      : 'bg-red-50 dark:bg-red-900/20 border-red-500'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-bold text-gray-900 dark:text-white">
                        {result.success ? '✅' : '❌'} {result.platform}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                        {result.message}
                      </p>
                      {result.postUrl && (
                        <a
                          href={result.postUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-blue-600 dark:text-blue-400 hover:underline mt-1 inline-block"
                        >
                          View Post →
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Instructions */}
        <div className="mt-8 bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
            💡 How It Works
          </h2>
          <div className="space-y-2 text-gray-600 dark:text-gray-300">
            <p>1. ✍️ Enter your blog post details (title and content are required)</p>
            <p>2. 🎯 Select the social media platforms you want to post to</p>
            <p>3. 🔑 Optionally configure API keys for each platform for actual posting</p>
            <p>4. 🚀 Click the post button to share across all selected platforms</p>
            <p className="text-sm mt-4 text-gray-500 dark:text-gray-400">
              Note: This is a demo system. For production use, configure actual API credentials for each platform.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
