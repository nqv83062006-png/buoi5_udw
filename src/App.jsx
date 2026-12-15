import { useEffect, useState } from 'react'
import Header from './components/Header.jsx'
import NewsFeed from './components/NewsFeed.jsx'
import Footer from './components/Footer.jsx'
import { initialPosts } from './data/posts.js'

function App() {
  const [posts, setPosts] = useState(initialPosts)
  const [showFeed, setShowFeed] = useState(true)
  console.log('Render App')

  function handleLike(id) {
    setPosts(previousPosts => previousPosts.map(post =>
      post.id === id ? { ...post, likes: post.likes + 1 } : post,
    ))
  }

  useEffect(() => {
    document.title = `Letters Social - ${posts.length} bài viết`
  }, [posts.length])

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
          <div className="issue-stamp" aria-label="Ấn bản số 05">
            <span>ẤN BẢN</span>
            <strong>05</strong>
            <span>THÁNG 12</span>
          </div>
        </section>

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

        {showFeed && <div id="news-feed"><NewsFeed posts={posts} onLike={handleLike} /></div>}
      </main>
      <Footer />
    </div>
  )
}

export default App