import { useEffect, useState } from 'react'
import Header from './components/Header.jsx'
import NewsFeed from './components/NewsFeed.jsx'
import PostComposer from './components/PostComposer.jsx'
import Footer from './components/Footer.jsx'
import { initialPosts } from './data/posts.js'
import CommunityMap from './components/CommunityMap.jsx'
import { initialProfiles } from './data/profiles.js'
import { filterAndSortPosts, migratePostsToProfiles, parseBackupText, stringifyBackup, toggleProfileLike } from './data/postUtils.js'

const STORAGE_KEY = 'letters-social-state-v2'
const PROFILES_KEY = 'letters-social-profiles-v1'
const ACTIVE_PROFILE_KEY = 'letters-social-active-profile-v1'

function getInitialProfiles() {
  try {
    const savedProfiles = JSON.parse(localStorage.getItem(PROFILES_KEY) || 'null')
    if (Array.isArray(savedProfiles)) {
      return initialProfiles.map(profile => {
        const savedProfile = savedProfiles.find(candidate => candidate.id === profile.id)
        return savedProfile
          ? { ...profile, name: savedProfile.name || profile.name, bio: savedProfile.bio || profile.bio }
          : profile
      })
    }
  } catch (error) {
    console.error('Không thể đọc hồ sơ đã lưu:', error)
  }
  return initialProfiles
}

function getInitialActiveProfileId(profiles) {
  try {
    const savedId = localStorage.getItem(ACTIVE_PROFILE_KEY)
    if (profiles.some(profile => profile.id === savedId)) return savedId
  } catch (error) {
    console.error('Không thể đọc hồ sơ đang chọn:', error)
  }
  return profiles[0].id
}

function getLegacyProfileName() {
  try {
    return localStorage.getItem('letters-social-profile') || ''
  } catch {
    return ''
  }
}

function getInitialPosts(profiles, activeProfileId, legacyProfileName) {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      const savedPosts = JSON.parse(saved).posts
      if (Array.isArray(savedPosts)) return migratePostsToProfiles(savedPosts, profiles, activeProfileId, legacyProfileName)
    }
  } catch (error) {
    console.error('Không thể đọc dữ liệu đã lưu:', error)
  }
  return migratePostsToProfiles(initialPosts, profiles, activeProfileId, legacyProfileName)
}

function getInitialTheme() {
  try {
    return localStorage.getItem('letters-social-theme') || 'light'
  } catch {
    return 'light'
  }
}

function App() {
  const [profiles, setProfiles] = useState(getInitialProfiles)
  const [activeProfileId, setActiveProfileId] = useState(() => getInitialActiveProfileId(getInitialProfiles()))
  const [posts, setPosts] = useState(() => getInitialPosts(profiles, activeProfileId, getLegacyProfileName()))
  const [showFeed, setShowFeed] = useState(true)
  const [showComposer, setShowComposer] = useState(false)
  const [theme, setTheme] = useState(getInitialTheme)
  const activeProfile = profiles.find(profile => profile.id === activeProfileId) || profiles[0]
  const profileName = activeProfile.name
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState('newest')
  const [filterBy, setFilterBy] = useState('all')
  const [selectedTopic, setSelectedTopic] = useState('Tất cả')
  const [likedOnly, setLikedOnly] = useState(false)
  const [savedOnly, setSavedOnly] = useState(false)
  const [selectedAuthor, setSelectedAuthor] = useState('Tất cả')
  const [showActivity, setShowActivity] = useState(false)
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
    localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles))
  }, [profiles])

  useEffect(() => {
    localStorage.setItem(ACTIVE_PROFILE_KEY, activeProfileId)
    localStorage.setItem('letters-social-profile', profileName)
  }, [activeProfileId, profileName])

  function handleProfileNameChange(nextName) {
    const normalizedName = nextName.trim()
    if (!normalizedName || normalizedName === profileName.trim()) return

    setProfiles(previousProfiles => previousProfiles.map(profile =>
      profile.id === activeProfileId ? { ...profile, name: normalizedName } : profile,
    ))

    setPosts(previousPosts => previousPosts.map(post => {
      const postIsOwned = post.profileId === activeProfileId
      const updatedPost = postIsOwned
        ? { ...post, author: normalizedName, profileOwned: true }
        : { ...post }

      return {
        ...updatedPost,
        comments: (post.comments || []).map(comment => {
          const commentIsOwned = comment.profileId === activeProfileId
          return {
            ...comment,
            profileOwned: commentIsOwned || comment.profileOwned,
            author: commentIsOwned ? normalizedName : comment.author,
            replies: (comment.replies || []).map(reply => {
              const replyIsOwned = reply.profileId === activeProfileId
              return {
                ...reply,
                profileOwned: replyIsOwned || reply.profileOwned,
                author: replyIsOwned ? normalizedName : reply.author,
              }
            }),
          }
        }),
      }
    }))
  }

  function handleLike(id) {
    setPosts(previousPosts => previousPosts.map(post => {
      if (post.id !== id) return post
      return toggleProfileLike(post, activeProfileId)
    }))
  }

  function handleCreatePost({ author, content, topic, image, location }) {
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
        topic,
        image,
        location,
        profileId: activeProfileId,
        likes: 0,
        liked: false,
        comments: [],
        createdAt: Date.now(),
        profileColor: nextId % 5,
        profileOwned: true,
      }, ...previousPosts]
    })
    showToast('Đã đăng bài viết mới')
  }

  function handleEditPost(postId, changes) {
    if (!posts.some(post => post.id === postId && post.profileId === activeProfileId)) return
    const content = changes.content.trim()
    if (!content) return
    setPosts(previousPosts => previousPosts.map(post =>
      post.id === postId ? { ...post, content, topic: changes.topic, edited: true } : post,
    ))
    showToast('Đã lưu thay đổi')
  }

  function handleDeletePost(postId) {
    const targetPost = posts.find(post => post.id === postId)
    if (!targetPost || targetPost.profileId !== activeProfileId) return
    if (!window.confirm('Bạn có chắc muốn xóa bài viết này?')) return
    setPosts(previousPosts => previousPosts.filter(post => post.id !== postId))
    showToast('Đã xóa bài viết')
  }

  function handleToggleSaved(postId) {
    setPosts(previousPosts => previousPosts.map(post =>
      post.id === postId ? { ...post, saved: !post.saved } : post,
    ))
  }

  function handleAddComment(postId, comment) {
    setPosts(previousPosts => previousPosts.map(post =>
      post.id === postId
        ? { ...post, comments: [...(post.comments || []), { ...comment, author: profileName, profileId: activeProfileId, profileOwned: true }] }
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
            ? { ...comment, replies: [...(comment.replies || []), { ...reply, author: profileName, profileId: activeProfileId, profileOwned: true }] }
            : comment,
        ),
      }
    }))
    showToast('Đã trả lời bình luận')
  }

  function handleDeleteComment(postId, commentId) {
    setPosts(previousPosts => previousPosts.map(post =>
      post.id === postId
        ? {
          ...post,
          comments: (post.comments || []).filter(comment =>
            comment.id !== commentId || comment.profileId !== activeProfileId,
          ),
        }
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

  const postsForActiveProfile = posts.map(post => ({
    ...post,
    liked: (post.likedBy || []).includes(activeProfileId),
  }))
  const filteredPosts = filterAndSortPosts(postsForActiveProfile, {
    query: search,
    selectedTopic,
    selectedAuthor,
    filterBy,
    likedOnly,
    savedOnly,
    sortBy,
  })

  const visiblePosts = filteredPosts.slice(0, visibleCount)

  useEffect(() => {
    setVisibleCount(5)
  }, [search, sortBy, filterBy, selectedTopic, selectedAuthor, likedOnly, savedOnly])

  function clearAllFilters() {
    setSearch('')
    setSortBy('newest')
    setFilterBy('all')
    setSelectedTopic('Tất cả')
    setSelectedAuthor('Tất cả')
    setLikedOnly(false)
    setSavedOnly(false)
    showToast('Đã xóa tất cả bộ lọc')
  }

  function exportBackup() {
    const backup = stringifyBackup(posts, profileName)
    const url = URL.createObjectURL(new Blob([backup], { type: 'application/json' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `letters-social-backup-${new Date().toISOString().slice(0, 10)}.json`
    document.body.append(link)
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    showToast('Đã xuất bản sao dữ liệu')
  }

  async function importBackup(file) {
    try {
      const backup = parseBackupText(await file.text())
      if (!window.confirm(`Thay thế bảng tin hiện tại bằng ${backup.posts.length} bài trong tệp sao lưu?`)) return
      setPosts(migratePostsToProfiles(backup.posts, profiles, activeProfileId, profileName))
      if (backup.profileName) handleProfileNameChange(backup.profileName)
      clearAllFilters()
      showToast('Đã nhập bản sao dữ liệu')
    } catch (importError) {
      showToast(importError instanceof SyntaxError ? 'Tệp JSON không hợp lệ' : importError.message)
    }
  }

  function resetData() {
    if (!window.confirm('Khôi phục dữ liệu mẫu sẽ thay thế các bài viết hiện tại. Tiếp tục?')) return
    setPosts(migratePostsToProfiles(initialPosts, profiles, activeProfileId, profileName))
    showToast('Đã khôi phục dữ liệu mẫu')
  }

  const profilePosts = posts.filter(post => post.profileId === activeProfileId)
  const totalLikes = profilePosts.reduce((total, post) => total + post.likes, 0)
  const authors = [...new Set(posts.map(post => post.author))].sort((first, second) => first.localeCompare(second, 'vi'))
  const activityItems = posts
    .filter(post => post.profileId === activeProfileId)
    .flatMap(post => (post.comments || []).flatMap(comment => [
      { id: `${post.id}-${comment.id}`, author: comment.author, text: comment.text, post, time: comment.time, type: 'bình luận' },
      ...(comment.replies || []).map(reply => ({
        id: `${post.id}-${comment.id}-${reply.id}`,
        author: reply.author,
        text: reply.text,
        post,
        time: reply.time,
        type: 'trả lời',
      })),
    ]))
    .reverse()
  const totalComments = profilePosts.reduce((total, post) =>
    total + (post.comments || []).reduce((sum, comment) => sum + 1 + (comment.replies?.length || 0), 0), 0)

  return (
    <div className="app-shell">
      <Header
        theme={theme}
        onToggleTheme={() => setTheme(previous => previous === 'light' ? 'dark' : 'light')}
        profiles={profiles}
        activeProfileId={activeProfileId}
        onSwitchProfile={setActiveProfileId}
        profileName={profileName}
        onProfileNameChange={handleProfileNameChange}
      />
      <main className="page profile-page">
        <section className="profile-hero" aria-label="Trang cá nhân">
          <div className="profile-cover">
            <div className="cover-orbit cover-orbit-one" />
            <div className="cover-orbit cover-orbit-two" />
          </div>
          <div className="profile-overview">
            <div className="profile-large-avatar" aria-hidden="true">
              {(profileName.trim().charAt(0) || 'S').toUpperCase()}
            </div>
            <div className="profile-heading">
              <h1>{profileName || 'Sinh viên'}</h1>
              <p>{profilePosts.length} bài viết · {totalLikes} lượt thích · {totalComments} bình luận</p>
            </div>
            <button className="profile-edit-button" type="button" onClick={() => document.querySelector('.profile-name-edit')?.click()}>
              ✎ Chỉnh sửa trang cá nhân
            </button>
          </div>
          <nav className="profile-tabs" aria-label="Tùy chọn trang cá nhân">
            <button className="active" type="button">Bài viết</button>
          </nav>
        </section>

        <div className="profile-layout">
          <aside className="profile-sidebar">
            <section className="profile-card">
              <h2>Giới thiệu</h2>
              <p>{activeProfile.bio}</p>
              <div className="profile-info-row"><span>⌂</span><span>Cộng đồng học tập · TP.HCM</span></div>
              <div className="profile-info-row"><span>◎</span><span>Hồ sơ {profiles.findIndex(profile => profile.id === activeProfileId) + 1}/5</span></div>
            </section>
            <section className="profile-card profile-stats-card">
              <h2>Hoạt động</h2>
              <div className="profile-stat-grid">
                <div><strong>{profilePosts.length}</strong><span>Bài viết</span></div>
                <div><strong>{totalLikes}</strong><span>Lượt thích</span></div>
                <div><strong>{totalComments}</strong><span>Bình luận</span></div>
              </div>
            </section>
          </aside>

          <div className="profile-main-column">
            <div className="composer-toggle-row">
              <button
                className="composer-toggle"
                type="button"
                onClick={() => setShowComposer(previous => !previous)}
                aria-expanded={showComposer}
                aria-controls="post-composer"
              >
                {showComposer ? 'Đóng biểu mẫu' : 'Tạo bài viết'}
              </button>
            </div>
            {showComposer && <PostComposer onCreatePost={handleCreatePost} profileName={profileName} />}

            <div className="feed-toolbar">
              <span className="toolbar-caption">Bài viết</span>
              <div className="feed-toolbar-actions">
                <button className="toggle-feed activity-toggle" type="button" onClick={() => setShowActivity(previous => !previous)} aria-expanded={showActivity} aria-controls="profile-activity">
                  Hoạt động <span>{activityItems.length}</span>
                </button>
                <button
                  className="toggle-feed"
                  type="button"
                  onClick={() => setShowFeed(previous => !previous)}
                  aria-expanded={showFeed}
                  aria-controls="news-feed"
                >
                  <span className="toggle-symbol" aria-hidden="true">{showFeed ? '−' : '+'}</span>
                  {showFeed ? 'Ẩn bài viết' : 'Hiện bài viết'}
                </button>
              </div>
            </div>

            {showActivity && (
              <section className="activity-panel" id="profile-activity" aria-label="Hoạt động trên bài viết của bạn">
                <h2>Hoạt động trên bài viết của bạn</h2>
                {activityItems.length === 0 ? (
                  <p>Chưa có bình luận hoặc trả lời mới.</p>
                ) : (
                  <ul>
                    {activityItems.map(item => (
                      <li key={item.id}>
                        <span className="activity-avatar" aria-hidden="true">{item.author.charAt(0)}</span>
                        <p><strong>{item.author}</strong> đã thêm {item.type} trên bài viết của bạn: “{item.text}”</p>
                        <small>{item.time}</small>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            )}

            {showFeed && (
              <NewsFeed
                loading={loading}
                error={error}
                posts={visiblePosts}
                totalCount={filteredPosts.length}
                allPostCount={posts.length}
                search={search}
                sortBy={sortBy}
                filterBy={filterBy}
                selectedTopic={selectedTopic}
                selectedAuthor={selectedAuthor}
                authors={authors}
                likedOnly={likedOnly}
                savedOnly={savedOnly}
                onSearchChange={setSearch}
                onSortChange={setSortBy}
                onFilterChange={setFilterBy}
                onTopicChange={setSelectedTopic}
                onAuthorChange={setSelectedAuthor}
                onLikedOnlyChange={setLikedOnly}
                onSavedOnlyChange={setSavedOnly}
                onClearFilters={clearAllFilters}
                showClearFilters={search.trim() !== '' || sortBy !== 'newest' || filterBy !== 'all' || selectedTopic !== 'Tất cả' || selectedAuthor !== 'Tất cả' || likedOnly || savedOnly}
                onExportBackup={exportBackup}
                onImportBackup={importBackup}
                onLike={handleLike}
                onAddComment={handleAddComment}
                onReplyComment={handleReplyComment}
                onDeleteComment={handleDeleteComment}
                onEditPost={handleEditPost}
                onDeletePost={handleDeletePost}
                onToggleSaved={handleToggleSaved}
                onSharePost={handleShare}
                onLoadMore={() => setVisibleCount(previous => previous + 5)}
                onResetData={resetData}
                profileName={profileName}
                activeProfileId={activeProfileId}
              />
            )}
          </div>
        </div>
      </main>
      <Footer />
      <CommunityMap
        profiles={profiles}
        posts={posts}
        activeProfileId={activeProfileId}
        onSelectProfile={setActiveProfileId}
      />
      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  )
}

export default App
