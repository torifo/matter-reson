// usePosts Hook — Task 15.1
// Req: 5.1, 5.2, 7.1-7.4

import { useState, useCallback } from 'react'
import { APIClient, APIError } from '../utils/apiClient'
import type { Post, PostCategory, LocationInput } from '../types'

interface PostsState {
  posts: Post[]
  isLoading: boolean
  error: string | null
}

interface UsePostsReturn extends PostsState {
  fetchPosts: (filters?: { category?: PostCategory; jisCode?: string }) => Promise<void>
  createPost: (content: string, category: PostCategory, location?: LocationInput) => Promise<Post>
  updatePost: (postId: string, content: string) => Promise<Post>
  deletePost: (postId: string) => Promise<void>
}

/**
 * Custom hook for post data management
 * 投稿データ管理のカスタムフック
 */
export const usePosts = (apiClient: APIClient): UsePostsReturn => {
  const [state, setState] = useState<PostsState>({
    posts: [],
    isLoading: false,
    error: null,
  })

  const fetchPosts = useCallback(
    async (filters?: { category?: PostCategory; jisCode?: string }) => {
      setState(prev => ({ ...prev, isLoading: true, error: null }))
      try {
        const posts = await apiClient.listPosts(filters)
        setState({ posts, isLoading: false, error: null })
      } catch (err) {
        const message = err instanceof APIError ? err.message : 'Failed to load posts'
        setState(prev => ({ ...prev, isLoading: false, error: message }))
      }
    },
    [apiClient],
  )

  const createPost = useCallback(
    async (content: string, category: PostCategory, location?: LocationInput): Promise<Post> => {
      const post = await apiClient.createPost(content, category, location)
      // Prepend new post to list
      setState(prev => ({ ...prev, posts: [post, ...prev.posts] }))
      return post
    },
    [apiClient],
  )

  const updatePost = useCallback(
    async (postId: string, content: string): Promise<Post> => {
      const updated = await apiClient.updatePost(postId, content)
      setState(prev => ({
        ...prev,
        posts: prev.posts.map(p => (p.postId === postId ? updated : p)),
      }))
      return updated
    },
    [apiClient],
  )

  const deletePost = useCallback(
    async (postId: string): Promise<void> => {
      await apiClient.deletePost(postId)
      setState(prev => ({
        ...prev,
        posts: prev.posts.filter(p => p.postId !== postId),
      }))
    },
    [apiClient],
  )

  return { ...state, fetchPosts, createPost, updatePost, deletePost }
}
