function PostCard({ post, onLike }) {
  console.log('Render PostCard:', post.id)

  return (
    <article className="post-card">
      <div className="post-meta">
        <div className="author-block">
          <span className={`avatar avatar-${post.id}`} aria-hidden="true">
            {post.author.charAt(0)}
          </span>
          <div>
            <strong>{post.author}</strong>
            <span className="post-time">Hôm nay lúc {post.time}</span>
          </div>
        </div>
        <span className="post-number">#{String(post.id).padStart(2, '0')}</span>
      </div>
      <p className="post-content">{post.content}</p>
      <div className="post-actions">
        <span className="like-count"><span aria-hidden="true">♥</span> {post.likes} lượt thích</span>
        <button className="like-button" onClick={() => onLike(post.id)} aria-label={`Thích bài viết của ${post.author}`}>
          <span aria-hidden="true">♡</span> Thích
        </button>
      </div>
    </article>
  )
}

export default PostCard