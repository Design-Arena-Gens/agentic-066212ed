import { NextRequest, NextResponse } from 'next/server'

interface BlogPost {
  title: string
  content: string
  url?: string
  image?: string
  scheduledTime?: string
}

interface PostRequest {
  post: BlogPost
  platforms: string[]
  apiKeys: Record<string, string>
}

interface PostResult {
  platform: string
  success: boolean
  message: string
  postUrl?: string
}

// Simulate posting to different platforms
async function postToTwitter(post: BlogPost, apiKey?: string): Promise<PostResult> {
  // In production, use Twitter API v2
  await new Promise(resolve => setTimeout(resolve, 1000))

  const content = `${post.title}\n\n${post.content.substring(0, 200)}${post.content.length > 200 ? '...' : ''}\n\n${post.url || ''}`

  if (apiKey) {
    // Simulate API call
    return {
      platform: 'Twitter/X',
      success: true,
      message: `Posted successfully! Content: "${content.substring(0, 50)}..."`,
      postUrl: 'https://twitter.com/demo/status/123456789',
    }
  }

  return {
    platform: 'Twitter/X',
    success: true,
    message: `Ready to post (Demo mode). Configure API key for actual posting.`,
  }
}

async function postToLinkedIn(post: BlogPost, apiKey?: string): Promise<PostResult> {
  // In production, use LinkedIn API
  await new Promise(resolve => setTimeout(resolve, 1200))

  if (apiKey) {
    return {
      platform: 'LinkedIn',
      success: true,
      message: `Posted successfully! Professional post shared.`,
      postUrl: 'https://linkedin.com/feed/update/demo:123456789',
    }
  }

  return {
    platform: 'LinkedIn',
    success: true,
    message: `Ready to post (Demo mode). Configure API key for actual posting.`,
  }
}

async function postToFacebook(post: BlogPost, apiKey?: string): Promise<PostResult> {
  // In production, use Facebook Graph API
  await new Promise(resolve => setTimeout(resolve, 900))

  if (apiKey) {
    return {
      platform: 'Facebook',
      success: true,
      message: `Posted to Facebook page successfully!`,
      postUrl: 'https://facebook.com/demo/posts/123456789',
    }
  }

  return {
    platform: 'Facebook',
    success: true,
    message: `Ready to post (Demo mode). Configure API key for actual posting.`,
  }
}

async function postToInstagram(post: BlogPost, apiKey?: string): Promise<PostResult> {
  // In production, use Instagram Graph API
  await new Promise(resolve => setTimeout(resolve, 1500))

  if (!post.image) {
    return {
      platform: 'Instagram',
      success: false,
      message: 'Instagram requires an image URL',
    }
  }

  if (apiKey) {
    return {
      platform: 'Instagram',
      success: true,
      message: `Photo posted successfully!`,
      postUrl: 'https://instagram.com/p/demo123456',
    }
  }

  return {
    platform: 'Instagram',
    success: true,
    message: `Ready to post (Demo mode). Configure API key for actual posting.`,
  }
}

async function postToReddit(post: BlogPost, apiKey?: string): Promise<PostResult> {
  // In production, use Reddit API
  await new Promise(resolve => setTimeout(resolve, 800))

  if (apiKey) {
    return {
      platform: 'Reddit',
      success: true,
      message: `Posted to subreddit successfully!`,
      postUrl: 'https://reddit.com/r/demo/comments/123456',
    }
  }

  return {
    platform: 'Reddit',
    success: true,
    message: `Ready to post (Demo mode). Configure API key for actual posting.`,
  }
}

async function postToMastodon(post: BlogPost, apiKey?: string): Promise<PostResult> {
  // In production, use Mastodon API
  await new Promise(resolve => setTimeout(resolve, 700))

  if (apiKey) {
    return {
      platform: 'Mastodon',
      success: true,
      message: `Tooted successfully!`,
      postUrl: 'https://mastodon.social/@demo/123456789',
    }
  }

  return {
    platform: 'Mastodon',
    success: true,
    message: `Ready to post (Demo mode). Configure API key for actual posting.`,
  }
}

export async function POST(request: NextRequest) {
  try {
    const body: PostRequest = await request.json()
    const { post, platforms, apiKeys } = body

    if (!post.title || !post.content) {
      return NextResponse.json(
        { error: 'Title and content are required' },
        { status: 400 }
      )
    }

    const results: PostResult[] = []

    // Post to each platform concurrently
    const postPromises = platforms.map(async (platformId) => {
      const apiKey = apiKeys[platformId]

      try {
        switch (platformId) {
          case 'twitter':
            return await postToTwitter(post, apiKey)
          case 'linkedin':
            return await postToLinkedIn(post, apiKey)
          case 'facebook':
            return await postToFacebook(post, apiKey)
          case 'instagram':
            return await postToInstagram(post, apiKey)
          case 'reddit':
            return await postToReddit(post, apiKey)
          case 'mastodon':
            return await postToMastodon(post, apiKey)
          default:
            return {
              platform: platformId,
              success: false,
              message: 'Unknown platform',
            }
        }
      } catch (error) {
        return {
          platform: platformId,
          success: false,
          message: `Error: ${error instanceof Error ? error.message : 'Unknown error'}`,
        }
      }
    })

    const postResults = await Promise.all(postPromises)
    results.push(...postResults)

    return NextResponse.json({ results })
  } catch (error) {
    console.error('API Error:', error)
    return NextResponse.json(
      { error: 'Failed to process request' },
      { status: 500 }
    )
  }
}
