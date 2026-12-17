import { useEffect, useState } from 'react'
import Header from './components/Header.jsx'
import NewsFeed from './components/NewsFeed.jsx'
import PostComposer from './components/PostComposer.jsx'
import Footer from './components/Footer.jsx'
import { initialPosts } from './data/posts.js'

function App() {
  const [posts, setPosts] = useState(initialPosts)
  const [showFeed, setShowFeed] = useState(true)
  console.log('Render App')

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
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date())

    setPosts(previousPosts => {
      const nextId = previousPosts.reduce((largest, post) => Math.max(largest, post.id), 0) + 1
      return [{ id: nextId, author, time, content, likes: 0, liked: false, comments: [] }, ...previousPosts]
    })
  }

  function handleAddComment(postId, comment) {
    setPosts(previousPosts => previousPosts.map(post =>
      post.id === postId
        ? { ...post, comments: [...(post.comments || []), comment] }
        : post,
    ))
  }

  useEffect(() => {
    document.title = 'Letters Social Mini'
  }, [])

  return (
    <div id="top" className="app-shell">
      <Header />
      <main className="page">
        <section className="intro" aria-label="Giới thiệu bảng tin">
          <div>
            <p className="eyebrow">KHÔNG GIAN CHUNG · 2026</p>
            <h1>Mỗi ngày,<br /><span>một dòng chia sẻ.</span></h1>
            <p className="intro-copy">Góc nhỏ của lớp mình để lưu lại những điều đang học.</p>
          </div>
        </section>

        <PostComposer onCreatePost={handleCreatePost} />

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

        {showFeed && <div id="news-feed"><NewsFeed posts={posts} onLike={handleLike} onAddComment={handleAddComment} /></div>}
      </main>
      <Footer />
    </div>
  )
}

export default App
