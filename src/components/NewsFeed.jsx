import { useEffect } from 'react'
import { useRef } from 'react'
import PostCard from './PostCard.jsx'

function NewsFeed({
  loading, error, posts, totalCount, allPostCount, search, sortBy, filterBy,
  selectedTopic, selectedAuthor, authors, likedOnly, savedOnly, onSearchChange, onSortChange, onFilterChange,
  onTopicChange, onAuthorChange, onLikedOnlyChange, onSavedOnlyChange, onClearFilters, showClearFilters,
  onExportBackup, onImportBackup, onLike, onAddComment,
  onReplyComment, onDeleteComment, onEditPost, onDeletePost, onToggleSaved, onSharePost,
  onLoadMore, onResetData, profileName, activeProfileId,
}) {
  const importInput = useRef(null)
  console.log('Render NewsFeed')

  useEffect(() => {
    console.log('NewsFeed: effect setup')
    return () => console.log('NewsFeed: effect cleanup')
  }, [])

  return (
    <section className="feed" aria-labelledby="feed-title">
      <div className="feed-heading">
        <div>
          <p className="eyebrow">DÒNG THỜI GIAN</p>
          <h2 id="feed-title">Bảng tin <span>({totalCount} phù hợp)</span></h2>
        </div>
        <div className="feed-data-actions">
          <button className="reset-button" type="button" onClick={onExportBackup}>Xuất JSON</button>
          <button className="reset-button" type="button" onClick={() => importInput.current?.click()}>Nhập JSON</button>
          <input
            ref={importInput}
            className="visually-hidden"
            type="file"
            accept="application/json,.json"
            onChange={event => {
              const [file] = event.target.files || []
              if (file) onImportBackup(file)
              event.target.value = ''
            }}
            aria-label="Chọn tệp sao lưu JSON"
          />
          <button className="reset-button reset-sample" type="button" onClick={onResetData}>Dữ liệu mẫu</button>
        </div>
      </div>
      <p className="feed-count" aria-live="polite">Đang hiển thị {posts.length}/{totalCount} bài viết</p>

      <div className="feed-controls">
        <label className="search-control">
          <span aria-hidden="true">⌕</span>
          <input
            value={search}
            onChange={event => onSearchChange(event.target.value)}
            placeholder="Tìm bài viết hoặc tác giả"
            aria-label="Tìm bài viết"
          />
        </label>
        <select value={sortBy} onChange={event => onSortChange(event.target.value)} aria-label="Sắp xếp bài viết">
          <option value="newest">Mới nhất</option>
          <option value="oldest">Cũ nhất</option>
          <option value="likes">Nhiều lượt thích</option>
          <option value="comments">Nhiều bình luận</option>
        </select>
        <select value={filterBy} onChange={event => onFilterChange(event.target.value)} aria-label="Lọc bài viết">
          <option value="all">Tất cả</option>
          <option value="liked">Đã thích</option>
          <option value="discussed">Có bình luận</option>
        </select>
        <select value={selectedTopic} onChange={event => onTopicChange(event.target.value)} aria-label="Lọc theo chủ đề">
          <option value="Tất cả">Tất cả chủ đề</option>
          <option value="Học tập">Học tập</option>
          <option value="Công nghệ">Công nghệ</option>
          <option value="Chia sẻ">Chia sẻ</option>
        </select>
        <select value={selectedAuthor} onChange={event => onAuthorChange(event.target.value)} aria-label="Lọc theo tác giả">
          <option value="Tất cả">Tất cả tác giả</option>
          {authors.map(author => <option key={author} value={author}>{author}</option>)}
        </select>
        <label className="liked-only-control">
          <input type="checkbox" checked={likedOnly} onChange={event => onLikedOnlyChange(event.target.checked)} />
          Chỉ xem bài đã thích
        </label>
        <label className="liked-only-control saved-only-control">
          <input type="checkbox" checked={savedOnly} onChange={event => onSavedOnlyChange(event.target.checked)} />
          Bài đã lưu
        </label>
        {showClearFilters && <button className="clear-filters" type="button" onClick={onClearFilters}>Xóa bộ lọc</button>}
      </div>
      {showClearFilters && (
        <div className="active-filters" aria-label="Bộ lọc đang bật">
          <span>Đang áp dụng:</span>
          {search.trim() && <span className="filter-chip">Từ khóa: {search.trim()}</span>}
          {selectedTopic !== 'Tất cả' && <span className="filter-chip">{selectedTopic}</span>}
          {selectedAuthor !== 'Tất cả' && <span className="filter-chip">Tác giả: {selectedAuthor}</span>}
          {filterBy !== 'all' && <span className="filter-chip">{filterBy === 'liked' ? 'Đã thích' : 'Có bình luận'}</span>}
          {likedOnly && <span className="filter-chip">Chỉ bài đã thích</span>}
          {savedOnly && <span className="filter-chip">Chỉ bài đã lưu</span>}
          {sortBy !== 'newest' && <span className="filter-chip">Sắp xếp khác mặc định</span>}
        </div>
      )}

      {loading ? (
        <div className="feed-state" aria-live="polite"><span className="spinner" />Đang tải bảng tin...</div>
      ) : error ? (
        <div className="feed-state feed-error" role="alert">{error}</div>
      ) : posts.length === 0 ? (
        <div className={`feed-state${allPostCount === 0 ? ' empty-feed' : ''}`} role="status">
          {allPostCount === 0 ? 'Chưa có bài viết nào. Hãy đăng bài đầu tiên!' : 'Không tìm thấy bài viết phù hợp.'}
        </div>
      ) : (
        <>
          {posts.map(post => (
            <PostCard
              key={post.id}
              post={post}
              onLike={onLike}
              onAddComment={onAddComment}
              onReplyComment={onReplyComment}
              onDeleteComment={onDeleteComment}
              onEditPost={onEditPost}
              onDeletePost={onDeletePost}
              onToggleSaved={onToggleSaved}
              onSharePost={onSharePost}
              profileName={profileName}
              activeProfileId={activeProfileId}
              canManage={post.profileId === activeProfileId}
              isSaved={Boolean(post.saved)}
            />
          ))}
          {posts.length < totalCount && (
            <button className="load-more" type="button" onClick={onLoadMore}>Xem thêm bài viết</button>
          )}
        </>
      )}
    </section>
  )
}

export default NewsFeed