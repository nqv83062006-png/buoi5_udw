import { useState } from 'react'

function PostCard({ post, onLike, onAddComment }) {
  console.log('Render PostCard:', post.id)
  const isLiked = Boolean(post.liked)
  const [commentAuthor, setCommentAuthor] = useState('')
  const [commentText, setCommentText] = useState('')
  const [commentError, setCommentError] = useState('')
  const comments = post.comments || []

  function handleCommentSubmit(event) {
    event.preventDefault()
    const author = commentAuthor.trim()
    const text = commentText.trim()

    if (!author || !text) {
      setCommentError('Vui lòng nhập tên và nội dung bình luận.')
      return
    }

    const time = new Intl.DateTimeFormat('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date())

    onAddComment(post.id, { id: Date.now(), author, text, time })
    setCommentAuthor('')
    setCommentText('')
    setCommentError('')
  }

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
        <button
          className={`like-button${isLiked ? ' is-liked' : ''}`}
          onClick={() => onLike(post.id)}
          aria-label={isLiked ? `Bỏ thích bài viết của ${post.author}` : `Thích bài viết của ${post.author}`}
          aria-pressed={isLiked}
        >
          <span aria-hidden="true">{isLiked ? '♥' : '♡'}</span>
          {isLiked ? 'Bỏ thích' : 'Thích'}
        </button>
      </div>

      <section className="comments" aria-label={`Bình luận về bài viết của ${post.author}`}>
        <div className="comments-heading">
          <strong>Bình luận</strong>
          <span>{comments.length}</span>
        </div>

        {comments.map(comment => (
          <div className="comment-item" key={comment.id}>
            <span className="comment-avatar" aria-hidden="true">{comment.author.charAt(0)}</span>
            <div>
              <div className="comment-meta"><strong>{comment.author}</strong><span>{comment.time}</span></div>
              <p>{comment.text}</p>
            </div>
          </div>
        ))}

        <form className="comment-form" onSubmit={handleCommentSubmit}>
          <input
            value={commentAuthor}
            onChange={event => setCommentAuthor(event.target.value)}
            placeholder="Tên của bạn"
            aria-label="Tên người bình luận"
          />
          <textarea
            value={commentText}
            onChange={event => setCommentText(event.target.value)}
            placeholder="Viết bình luận..."
            aria-label="Nội dung bình luận"
            rows="2"
          />
          {commentError && <p className="comment-error" role="alert">{commentError}</p>}
          <button type="submit">Gửi bình luận</button>
        </form>
      </section>
    </article>
  )
}

export default PostCard