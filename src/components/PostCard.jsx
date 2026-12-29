import { useEffect, useState } from 'react'

function PostCard({ post, onLike, onAddComment, onReplyComment, onDeleteComment, onEditPost, onDeletePost, onToggleSaved, onSharePost, profileName, activeProfileId, canManage, isSaved }) {
  const isLiked = Boolean(post.liked)
  const comments = post.comments || []
  const commentCount = comments.reduce((total, comment) => total + 1 + (comment.replies?.length || 0), 0)
  const [commentAuthor, setCommentAuthor] = useState(profileName || '')
  const [commentText, setCommentText] = useState('')
  const [commentError, setCommentError] = useState('')
  const [replyingTo, setReplyingTo] = useState(null)
  const [replyAuthor, setReplyAuthor] = useState(profileName || '')
  const [replyText, setReplyText] = useState('')
  const [editing, setEditing] = useState(false)
  const [editContent, setEditContent] = useState(post.content)
  const [editTopic, setEditTopic] = useState(post.topic || 'Chia sẻ')
  const [expanded, setExpanded] = useState(false)
  const isLongPost = post.content.length > 120

  useEffect(() => {
    setCommentAuthor(profileName || '')
    setReplyAuthor(profileName || '')
  }, [profileName])

  function currentTime() {
    return new Intl.DateTimeFormat('vi-VN', {
      hour: '2-digit', minute: '2-digit', hour12: false,
    }).format(new Date())
  }

  function handleCommentSubmit(event) {
    event.preventDefault()
    const author = commentAuthor.trim()
    const text = commentText.trim()
    if (!author || !text) {
      setCommentError('Vui lòng nhập tên và nội dung bình luận.')
      return
    }
    onAddComment(post.id, { id: Date.now(), author, text, time: currentTime(), replies: [] })
    setCommentAuthor('')
    setCommentText('')
    setCommentError('')
  }

  function handleReplySubmit(event, commentId) {
    event.preventDefault()
    const author = replyAuthor.trim()
    const text = replyText.trim()
    if (!author || !text) return
    onReplyComment(post.id, commentId, { id: Date.now(), author, text, time: currentTime() })
    setReplyingTo(null)
    setReplyAuthor('')
    setReplyText('')
  }

  function saveEdit() {
    const content = editContent.trim()
    if (!content) return
    onEditPost(post.id, { content, topic: editTopic })
    setEditing(false)
  }

  return (
    <article className="post-card">
      <div className="post-meta">
        <div className="author-block">
          <span className={`avatar avatar-${post.profileColor ?? post.id}`} aria-hidden="true">{post.author.charAt(0)}</span>
          <div>
            <strong>{post.author}</strong>
            <span className="post-time">Hôm nay lúc {post.time}{post.edited ? ' · đã chỉnh sửa' : ''}</span>
          </div>
        </div>
        <div className="post-menu">
          <span className="post-number">#{String(post.id).padStart(2, '0')}</span>
          <button type="button" className="icon-button" onClick={() => onSharePost(post)} aria-label="Chia sẻ bài viết">↗</button>
          <button type="button" className={`icon-button save-button${isSaved ? ' is-saved' : ''}`} onClick={() => onToggleSaved(post.id)} aria-label={isSaved ? 'Bỏ lưu bài viết' : 'Lưu bài viết'} aria-pressed={isSaved}>{isSaved ? '◆' : '◇'}</button>
          {canManage && <button type="button" className="icon-button" onClick={() => { setEditing(true); setEditContent(post.content); setEditTopic(post.topic || 'Chia sẻ') }} aria-label="Chỉnh sửa bài viết">✎</button>}
          {canManage && <button type="button" className="icon-button danger" onClick={() => onDeletePost(post.id)} aria-label="Xóa bài viết">×</button>}
        </div>
      </div>

      {editing ? (
        <div className="post-editor">
          <textarea value={editContent} onChange={event => setEditContent(event.target.value)} rows="3" aria-label="Nội dung bài viết" />
          <label className="edit-topic-control">Chủ đề
            <select value={editTopic} onChange={event => setEditTopic(event.target.value)}>
              <option value="Học tập">Học tập</option>
              <option value="Công nghệ">Công nghệ</option>
              <option value="Chia sẻ">Chia sẻ</option>
            </select>
          </label>
          <div>
            <button type="button" className="secondary-button" onClick={() => setEditing(false)}>Hủy</button>
            <button type="button" className="primary-button" onClick={saveEdit}>Lưu thay đổi</button>
          </div>
        </div>
      ) : (
        <>
          <div className="post-labels">
            <span className="post-topic">{post.topic || 'Chia sẻ'}</span>
            {post.location && <span className="post-location"><span aria-hidden="true">⌖</span> {post.location}</span>}
          </div>
          {post.content && (
            <p className="post-content">
              {expanded || !isLongPost ? post.content : `${post.content.slice(0, 120)}...`}
            </p>
          )}
          {isLongPost && (
            <button className="expand-post" type="button" onClick={() => setExpanded(previous => !previous)}>
              {expanded ? 'Thu gọn' : 'Xem thêm'}
            </button>
          )}
        </>
      )}
      {post.image && <img className="post-image" src={post.image} alt={`Ảnh được chia sẻ bởi ${post.author}`} loading="lazy" />}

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
          <span>{commentCount}</span>
        </div>

        {comments.map(comment => (
          <div className="comment-thread" key={comment.id}>
            <div className="comment-item">
              <span className="comment-avatar" aria-hidden="true">{comment.author.charAt(0)}</span>
              <div className="comment-body">
                <div className="comment-meta"><strong>{comment.author}</strong><span>{comment.time}</span></div>
                <p>{comment.text}</p>
                <div className="comment-actions">
                  <button type="button" onClick={() => setReplyingTo(replyingTo === comment.id ? null : comment.id)}>Trả lời</button>
                  {comment.profileId === activeProfileId && (
                    <button type="button" className="danger-text" onClick={() => onDeleteComment(post.id, comment.id)}>Xóa</button>
                  )}
                </div>

                {(comment.replies || []).map(reply => (
                  <div className="reply-item" key={reply.id}>
                    <span className="reply-avatar" aria-hidden="true">{reply.author.charAt(0)}</span>
                    <div><div className="comment-meta"><strong>{reply.author}</strong><span>{reply.time}</span></div><p>{reply.text}</p></div>
                  </div>
                ))}

                {replyingTo === comment.id && (
                  <form className="reply-form" onSubmit={event => handleReplySubmit(event, comment.id)}>
                    <input value={replyAuthor} readOnly placeholder="Tên trang cá nhân" aria-label="Tên người trả lời" />
                    <input value={replyText} onChange={event => setReplyText(event.target.value)} placeholder="Viết phản hồi..." aria-label="Nội dung trả lời" />
                    <button type="submit">Gửi</button>
                  </form>
                )}
              </div>
            </div>
          </div>
        ))}

        <form className="comment-form" onSubmit={handleCommentSubmit}>
          <input value={commentAuthor} readOnly placeholder="Tên trang cá nhân" aria-label="Tên người bình luận" />
          <textarea value={commentText} onChange={event => setCommentText(event.target.value)} placeholder="Viết bình luận..." aria-label="Nội dung bình luận" rows="2" />
          {commentError && <p className="comment-error" role="alert">{commentError}</p>}
          <button type="submit">Gửi bình luận</button>
        </form>
      </section>
    </article>
  )
}

export default PostCard