import { useEffect, useState } from 'react'

const MAX_SOURCE_IMAGE_SIZE = 10 * 1024 * 1024
const MAX_STORED_IMAGE_SIZE = 500 * 1024

function readBlobAsDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error('Không thể đọc ảnh đã chọn.'))
    reader.readAsDataURL(blob)
  })
}

function canvasToBlob(canvas, type, quality) {
  return new Promise(resolve => canvas.toBlob(resolve, type, quality))
}

async function optimizeImage(file) {
  const objectUrl = URL.createObjectURL(file)
  try {
    const image = new Image()
    await new Promise((resolve, reject) => {
      image.onload = resolve
      image.onerror = () => reject(new Error('Tệp ảnh không đọc được.'))
      image.src = objectUrl
    })

    const scale = Math.min(1, 1280 / Math.max(image.naturalWidth, image.naturalHeight))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
    canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height)

    let output = null
    for (const quality of [0.82, 0.68, 0.54, 0.42]) {
      output = await canvasToBlob(canvas, 'image/webp', quality)
      if (output?.type === 'image/webp' && output.size <= MAX_STORED_IMAGE_SIZE) break
    }

    if (!output || output.type !== 'image/webp' || output.size > MAX_STORED_IMAGE_SIZE) {
      const jpegCanvas = document.createElement('canvas')
      jpegCanvas.width = canvas.width
      jpegCanvas.height = canvas.height
      const context = jpegCanvas.getContext('2d')
      context.fillStyle = '#fff'
      context.fillRect(0, 0, jpegCanvas.width, jpegCanvas.height)
      context.drawImage(image, 0, 0, jpegCanvas.width, jpegCanvas.height)
      for (const quality of [0.78, 0.62, 0.48, 0.38]) {
        output = await canvasToBlob(jpegCanvas, 'image/jpeg', quality)
        if (output && output.size <= MAX_STORED_IMAGE_SIZE) break
      }
    }

    if (!output || output.size > MAX_STORED_IMAGE_SIZE) {
      throw new Error('Ảnh quá lớn sau khi nén. Hãy chọn ảnh nhỏ hơn.')
    }
    return await readBlobAsDataUrl(output)
  } finally {
    URL.revokeObjectURL(objectUrl)
  }
}

function PostComposer({ onCreatePost, profileName }) {
  const [author, setAuthor] = useState(profileName || '')
  const [content, setContent] = useState('')
  const [topic, setTopic] = useState('Chia sẻ')
  const [location, setLocation] = useState('')
  const [image, setImage] = useState('')
  const [imageError, setImageError] = useState('')
  const [processingImage, setProcessingImage] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    setAuthor(profileName || '')
  }, [profileName])

  async function handleImageChange(event) {
    const input = event.currentTarget
    const [file] = input.files || []
    input.value = ''
    if (!file) return

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setImageError('Chỉ hỗ trợ ảnh JPEG, PNG hoặc WebP.')
      return
    }
    if (file.size > MAX_SOURCE_IMAGE_SIZE) {
      setImageError('Ảnh gốc phải nhỏ hơn 10 MB.')
      return
    }

    setProcessingImage(true)
    setImageError('')
    try {
      setImage(await optimizeImage(file))
    } catch (processingError) {
      setImage('')
      setImageError(processingError.message)
    } finally {
      setProcessingImage(false)
    }
  }

  function handleSubmit(event) {
    event.preventDefault()

    const trimmedAuthor = author.trim()
    const trimmedContent = content.trim()

    if (!trimmedAuthor || (!trimmedContent && !image)) {
      setError('Vui lòng nhập nội dung hoặc chọn ảnh.')
      return
    }

    onCreatePost({ author: trimmedAuthor, content: trimmedContent, topic, image, location: location.trim() })
    setAuthor(profileName || '')
    setContent('')
    setLocation('')
    setImage('')
    setError('')
  }

  return (
    <section className="composer" id="post-composer" aria-labelledby="composer-title">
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
          readOnly
          placeholder="Tên trang cá nhân"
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

        <label htmlFor="topic">Chủ đề</label>
        <select id="topic" name="topic" value={topic} onChange={event => setTopic(event.target.value)}>
          <option value="Học tập">Học tập</option>
          <option value="Công nghệ">Công nghệ</option>
          <option value="Chia sẻ">Chia sẻ</option>
        </select>

        <label htmlFor="post-location">Vị trí <span className="optional-label">(không bắt buộc)</span></label>
        <input
          id="post-location"
          name="location"
          value={location}
          onChange={event => setLocation(event.target.value)}
          placeholder="Ví dụ: Thư viện trường"
        />

        <label htmlFor="post-image">Ảnh đính kèm</label>
        <div className="image-upload-field">
          <label className="image-upload-button" htmlFor="post-image">＋ Chọn ảnh</label>
          <span>JPEG, PNG hoặc WebP · tối đa 10 MB</span>
          <input
            className="visually-hidden"
            id="post-image"
            name="image"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleImageChange}
          />
        </div>

        {processingImage && <p className="image-status" role="status">Đang tối ưu ảnh…</p>}
        {imageError && <p className="form-error image-error" role="alert">{imageError}</p>}
        {image && (
          <div className="image-preview-row">
            <img src={image} alt="Ảnh xem trước" />
            <button type="button" className="secondary-button" onClick={() => setImage('')}>Gỡ ảnh</button>
          </div>
        )}

        {error && <p className="form-error" role="alert">{error}</p>}

        <button className="submit-post" type="submit" disabled={processingImage}>
          {processingImage ? 'Đang xử lý ảnh…' : 'Đăng bài'}
        </button>
      </form>
    </section>
  )
}

export default PostComposer
