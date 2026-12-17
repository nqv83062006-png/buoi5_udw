import { useEffect } from 'react'
import PostCard from './PostCard.jsx'

function NewsFeed({
  loading, error, posts, totalCount, search, sortBy, filterBy,
  onSearchChange, onSortChange, onFilterChange, onLike, onAddComment,
  onReplyComment, onDeleteComment, onEditPost, onDeletePost, onSharePost,
  onLoadMore, onResetData, profileName,
}) {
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
          <h2 id="feed-title">Bảng tin <span>({totalCount} bài viết)</span></h2>
        </div>
        <button className="reset-button" type="button" onClick={onResetData}>Khôi phục dữ liệu</button>
      </div>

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
      </div>

      {loading ? (
        <div className="feed-state" aria-live="polite"><span className="spinner" />Đang tải bảng tin...</div>
      ) : error ? (
        <div className="feed-state feed-error" role="alert">{error}</div>
      ) : posts.length === 0 ? (
        <div className="feed-state">Không tìm thấy bài viết phù hợp.</div>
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
              onSharePost={onSharePost}
              profileName={profileName}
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