import { useEffect, useState } from 'react'
import Header from './components/Header.jsx'
import NewsFeed from './components/NewsFeed.jsx'
import PostComposer from './components/PostComposer.jsx'
import Footer from './components/Footer.jsx'
import { initialPosts } from './data/posts.js'

const STORAGE_KEY = 'letters-social-state-v2'

function getInitialPosts() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) return JSON.parse(saved).posts || initialPosts
  } catch (error) {
    console.error('Không thể đọc dữ liệu đã lưu:', error)
  }
  return initialPosts
}

function getInitialTheme() {
  try {
    return localStorage.getItem('letters-social-theme') || 'light'
  } catch {
    return 'light'
  }
}

function App() {
  const [posts, setPosts] = useState(getInitialPosts)
  const [showFeed, setShowFeed] = useState(true)
  const [theme, setTheme] = useState(getInitialTheme)
  const [profileName, setProfileName] = useState(() => localStorage.getItem('letters-social-profile') || 'Sinh viên')
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState('newest')
  const [filterBy, setFilterBy] = useState('all')
  const [visibleCount, setVisibleCount] = useState(5)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [toast, setToast] = useState('')

  function showToast(message) {
    setToast(message)
    window.clearTimeout(showToast.timer)
    showToast.timer = window.setTimeout(() => setToast(''), 2600)
  }

  useEffect(() => {
    document.title = 'Letters Social Mini'
    document.documentElement.dataset.theme = theme
    localStorage.setItem('letters-social-theme', theme)
  }, [theme])

  useEffect(() => {
    setLoading(true)
    const timer = window.setTimeout(() => {
      setLoading(false)
    }, 650)
    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ posts }))
      setError('')
    } catch (storageError) {
      setError('Không thể lưu dữ liệu trên thiết bị.')
      console.error(storageError)
    }
  }, [posts])

  useEffect(() => {
    localStorage.setItem('letters-social-profile', profileName)
  }, [profileName])

  function handleLike(id) {
    setPosts(previousPosts => previousPosts.map(post => {
      if (post.id !== id) return post
      const isLiked = Boolean(post.liked)
      return {
        ...post,
        liked: !isLiked,
        likes: isLiked ? Math.max(0, post.likes - 1) : post.likes + 1,
      }
    }))
  }

  function handleCreatePost({ author, content }) {
    const time = new Intl.DateTimeFormat('vi-VN', {
      hour: '2-digit', minute: '2-digit', hour12: false,
    }).format(new Date())

    setPosts(previousPosts => {
      const nextId = previousPosts.reduce((largest, post) => Math.max(largest, post.id), 0) + 1
      return [{
        id: nextId,
        author,
        time,
        content,
        likes: 0,
        liked: false,
        comments: [],
        createdAt: Date.now(),
        profileColor: nextId % 5,
      }, ...previousPosts]
    })
    showToast('Đã đăng bài viết mới')
  }

  function handleEditPost(postId, content) {
    setPosts(previousPosts => previousPosts.map(post =>
      post.id === postId ? { ...post, content: content.trim(), edited: true } : post,
    ))
    showToast('Đã lưu thay đổi')
  }

  function handleDeletePost(postId) {
    setPosts(previousPosts => previousPosts.filter(post => post.id !== postId))
    showToast('Đã xóa bài viết')
  }

  function handleAddComment(postId, comment) {
    setPosts(previousPosts => previousPosts.map(post =>
      post.id === postId
        ? { ...post, comments: [...(post.comments || []), comment] }
        : post,
    ))
    showToast('Đã gửi bình luận')
  }

  function handleReplyComment(postId, commentId, reply) {
    setPosts(previousPosts => previousPosts.map(post => {
      if (post.id !== postId) return post
      return {
        ...post,
        comments: (post.comments || []).map(comment =>
          comment.id === commentId
            ? { ...comment, replies: [...(comment.replies || []), reply] }
            : comment,
        ),
      }
    }))
    showToast('Đã trả lời bình luận')
  }

  function handleDeleteComment(postId, commentId) {
    setPosts(previousPosts => previousPosts.map(post =>
      post.id === postId
        ? { ...post, comments: (post.comments || []).filter(comment => comment.id !== commentId) }
        : post,
    ))
    showToast('Đã xóa bình luận')
  }

  async function handleShare(post) {
    const shareData = {
      title: 'Letters Social Mini',
      text: `${post.author}: ${post.content}`,
      url: window.location.href,
    }

    try {
      if (navigator.share) {
        await navigator.share(shareData)
        showToast('Đã mở cửa sổ chia sẻ')
      } else {
        await navigator.clipboard.writeText(`${shareData.text}\n${shareData.url}`)
        showToast('Đã sao chép nội dung bài viết')
      }
    } catch (shareError) {
      if (shareError.name !== 'AbortError') showToast('Không thể chia sẻ bài viết')
    }
  }

  const query = search.trim().toLowerCase()
  let filteredPosts = posts.filter(post => {
    const matchesSearch = !query || post.author.toLowerCase().includes(query) || post.content.toLowerCase().includes(query)
    const matchesFilter = filterBy === 'all' || (filterBy === 'liked' && post.liked) || (filterBy === 'discussed' && (post.comments || []).length > 0)
    return matchesSearch && matchesFilter
  })

  if (sortBy === 'likes') filteredPosts = [...filteredPosts].sort((a, b) => b.likes - a.likes)
  if (sortBy === 'comments') filteredPosts = [...filteredPosts].sort((a, b) => (b.comments?.length || 0) - (a.comments?.length || 0))
  if (sortBy === 'oldest') filteredPosts = [...filteredPosts].sort((a, b) => (a.createdAt || a.id) - (b.createdAt || b.id))

  const visiblePosts = filteredPosts.slice(0, visibleCount)

  useEffect(() => {
    setVisibleCount(5)
  }, [search, sortBy, filterBy])

  function resetData() {
    setPosts(initialPosts)
    showToast('Đã khôi phục dữ liệu mẫu')
  }

  return (
    <div className="app-shell">
      <Header
        theme={theme}
        onToggleTheme={() => setTheme(previous => previous === 'light' ? 'dark' : 'light')}
        profileName={profileName}
        onProfileNameChange={setProfileName}
      />
      <main className="page">
        <section className="intro" aria-label="Giới thiệu bảng tin">
          <div>
            <p className="eyebrow">KHÔNG GIAN CHUNG · 2026</p>
            <h1>Mỗi ngày,<br /><span>một dòng chia sẻ.</span></h1>
            <p className="intro-copy">Góc nhỏ của lớp mình để lưu lại những điều đang học.</p>
          </div>
        </section>

        <PostComposer onCreatePost={handleCreatePost} profileName={profileName} />

        <div className="feed-toolbar">
          <span className="toolbar-caption">BÀI VIẾT CỦA LỚP</span>
          <button
            className="toggle-feed"
            onClick={() => setShowFeed(previous => !previous)}
            aria-expanded={showFeed}
            aria-controls="news-feed"
          >
            <span className="toggle-symbol" aria-hidden="true">{showFeed ? '−' : '+'}</span>
            {showFeed ? 'Ẩn bảng tin' : 'Hiện bảng tin'}
          </button>
        </div>

        {showFeed && (
          <NewsFeed
            loading={loading}
            error={error}
            posts={visiblePosts}
            totalCount={filteredPosts.length}
            search={search}
            sortBy={sortBy}
            filterBy={filterBy}
            onSearchChange={setSearch}
            onSortChange={setSortBy}
            onFilterChange={setFilterBy}
            onLike={handleLike}
            onAddComment={handleAddComment}
            onReplyComment={handleReplyComment}
            onDeleteComment={handleDeleteComment}
            onEditPost={handleEditPost}
            onDeletePost={handleDeletePost}
            onSharePost={handleShare}
            onLoadMore={() => setVisibleCount(previous => previous + 5)}
            onResetData={resetData}
          />
        )}
      </main>
      <Footer />
      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  )
}

export default App
