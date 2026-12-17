import { useEffect } from 'react'
import PostCard from './PostCard.jsx'

function NewsFeed({ posts, onLike, onAddComment }) {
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
          <h2 id="feed-title">Bảng tin <span>({posts.length} bài viết)</span></h2>
        </div>
        <span className="feed-live"><span className="status-dot" /> MỚI NHẤT</span>
      </div>
      {posts.map(post => <PostCard key={post.id} post={post} onLike={onLike} onAddComment={onAddComment} />)}
    </section>
  )
}

export default NewsFeed