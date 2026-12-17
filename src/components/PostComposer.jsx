import { useEffect, useState } from 'react'

function PostComposer({ onCreatePost, profileName }) {
  const [author, setAuthor] = useState(profileName || '')
  const [content, setContent] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    setAuthor(profileName || '')
  }, [profileName])

  function handleSubmit(event) {
    event.preventDefault()

    const trimmedAuthor = author.trim()
    const trimmedContent = content.trim()

    if (!trimmedAuthor || !trimmedContent) {
      setError('Vui lòng nhập tên tác giả và nội dung.')
      return
    }

    onCreatePost({ author: trimmedAuthor, content: trimmedContent })
    setAuthor(profileName || '')
    setContent('')
    setError('')
  }

  return (
    <section className="composer" aria-labelledby="composer-title">
      <div className="composer-heading">
        <p className="eyebrow">CHIA SẺ MỚI</p>
        <h2 id="composer-title">Viết một dòng cho lớp</h2>
      </div>

      <form className="post-form" onSubmit={handleSubmit}>
        <label htmlFor="author">Tên tác giả</label>
        <input
          id="author"
          name="author"
          value={author}
          onChange={event => setAuthor(event.target.value)}
          placeholder="Nhập tên của bạn"
        />

        <label htmlFor="content">Nội dung</label>
        <textarea
          id="content"
          name="content"
          value={content}
          onChange={event => setContent(event.target.value)}
          placeholder="Bạn đang học hoặc nghĩ điều gì?"
          rows="3"
        />

        {error && <p className="form-error" role="alert">{error}</p>}

        <button className="submit-post" type="submit">Đăng bài</button>
      </form>
    </section>
  )
}

export default PostComposer
