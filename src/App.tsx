import { useEffect, useMemo, useState } from 'react'
import './App.css'

type ResourceKey = 'posts' | 'comments' | 'albums' | 'photos' | 'todos' | 'users'

type Post = { userId: number; id: number; title: string; body: string }
type Comment = { postId: number; id: number; name: string; email: string; body: string }
type Album = { userId: number; id: number; title: string }
type Photo = { albumId: number; id: number; title: string; url: string; thumbnailUrl: string }
type Todo = { userId: number; id: number; title: string; completed: boolean }
type User = {
  id: number
  name: string
  username: string
  email: string
  phone: string
  website: string
  company?: { name: string }
  address?: { city: string; street: string }
}

type ResourceMap = {
  posts: Post
  comments: Comment
  albums: Album
  photos: Photo
  todos: Todo
  users: User
}

const BASE_URL = 'https://jsonplaceholder.typicode.com'

function App() {
  const [active, setActive] = useState<ResourceKey>('posts')
  const [data, setData] = useState<Array<ResourceMap[ResourceKey]>>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [postsUserFilter, setPostsUserFilter] = useState<{ userId: number; userName: string } | null>(null)
  const [commentsPostFilter, setCommentsPostFilter] = useState<{ postId: number; postTitle: string } | null>(null)
  const [albumsUserFilter, setAlbumsUserFilter] = useState<{ userId: number; userName: string } | null>(null)
  const [photosAlbumFilter, setPhotosAlbumFilter] = useState<{ albumId: number; albumTitle: string } | null>(null)

  const tabs = useMemo(
    () =>
      [
        { key: 'posts', label: 'Posts' },
        { key: 'comments', label: 'Comments' },
        { key: 'albums', label: 'Albums' },
        { key: 'photos', label: 'Photos' },
        { key: 'todos', label: 'Todos' },
        { key: 'users', label: 'Users' },
      ] as const,
    [],
  )

  useEffect(() => {
    const controller = new AbortController()

    async function load() {
      setLoading(true)
      setError(null)
      try {
        let url = `${BASE_URL}/${active}`
        
        if (active === 'posts' && postsUserFilter) {
          url = `${BASE_URL}/${active}?${new URLSearchParams({ userId: String(postsUserFilter.userId) }).toString()}`
        } else if (active === 'comments' && commentsPostFilter) {
          url = `${BASE_URL}/${active}?${new URLSearchParams({ postId: String(commentsPostFilter.postId) }).toString()}`
        } else if (active === 'albums' && albumsUserFilter) {
          url = `${BASE_URL}/${active}?${new URLSearchParams({ userId: String(albumsUserFilter.userId) }).toString()}`
        } else if (active === 'photos' && photosAlbumFilter) {
          url = `${BASE_URL}/${active}?${new URLSearchParams({ albumId: String(photosAlbumFilter.albumId) }).toString()}`
        }

        const res = await fetch(url, { signal: controller.signal })
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`)
        }
        const json = (await res.json()) as Array<ResourceMap[typeof active]>
        setData(json)
      } catch (e) {
        if (e instanceof DOMException && e.name === 'AbortError') return
        setError(e instanceof Error ? e.message : 'Error desconocido')
        setData([])
      } finally {
        setLoading(false)
      }
    }

    load()

    return () => controller.abort()
  }, [active, postsUserFilter, commentsPostFilter, albumsUserFilter, photosAlbumFilter])

  const title = tabs.find((t) => t.key === active)?.label ?? active

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <div className="brandTitle">JSONPlaceholder</div>
          <div className="brandSubtitle">Datos en formato cards</div>
        </div>

        <nav className="tabs" aria-label="Categorías">
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              className={t.key === active ? 'tab tabActive' : 'tab'}
              onClick={() => setActive(t.key)}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="content">
        <div className="sectionHeader">
          <h1 className="sectionTitle">{title}</h1>
          <div className="sectionMeta">
            <span className="metaPill">Endpoint: /{active}</span>
            {active === 'posts' && postsUserFilter ? (
              <span className="metaPill">
                Usuario: {postsUserFilter.userName}{' '}
                <button
                  type="button"
                  className="linkBtn"
                  onClick={() => setPostsUserFilter(null)}
                  aria-label="Quitar filtro de usuario"
                >
                  Quitar
                </button>
              </span>
            ) : null}
            {active === 'comments' && commentsPostFilter ? (
              <span className="metaPill">
                Post: {commentsPostFilter.postTitle}{' '}
                <button
                  type="button"
                  className="linkBtn"
                  onClick={() => setCommentsPostFilter(null)}
                  aria-label="Quitar filtro de post"
                >
                  Quitar
                </button>
              </span>
            ) : null}
            {active === 'albums' && albumsUserFilter ? (
              <span className="metaPill">
                Usuario: {albumsUserFilter.userName}{' '}
                <button
                  type="button"
                  className="linkBtn"
                  onClick={() => setAlbumsUserFilter(null)}
                  aria-label="Quitar filtro de usuario"
                >
                  Quitar
                </button>
              </span>
            ) : null}
            {active === 'photos' && photosAlbumFilter ? (
              <span className="metaPill">
                Album: {photosAlbumFilter.albumTitle}{' '}
                <button
                  type="button"
                  className="linkBtn"
                  onClick={() => setPhotosAlbumFilter(null)}
                  aria-label="Quitar filtro de album"
                >
                  Quitar
                </button>
              </span>
            ) : null}
            {!loading && !error ? <span className="metaPill">Items: {data.length}</span> : null}
          </div>
        </div>

        {loading ? <div className="status">Cargando…</div> : null}
        {error ? <div className="status statusError">Error: {error}</div> : null}

        {!loading && !error ? (
          <div className={active === 'posts' && postsUserFilter ? 'grid gridFeatured' : 'grid'}>
            {data.map((item) => (
              <Card
                key={(item as { id: number }).id}
                active={active}
                item={item}
                featured={active === 'posts' && !!postsUserFilter}
                onViewUserPosts={(u) => {
                  setPostsUserFilter({ userId: u.id, userName: u.name })
                  setActive('posts')
                }}
                onViewPostComments={(p) => {
                  setCommentsPostFilter({ postId: p.id, postTitle: p.title })
                  setActive('comments')
                }}
                onViewUserAlbums={(u) => {
                  setAlbumsUserFilter({ userId: u.id, userName: u.name })
                  setActive('albums')
                }}
                onViewAlbumPhotos={(a) => {
                  setPhotosAlbumFilter({ albumId: a.id, albumTitle: a.title })
                  setActive('photos')
                }}
              />
            ))}
          </div>
        ) : null}
      </main>
    </div>
  )
}

function Card(props: {
  active: ResourceKey
  item: ResourceMap[ResourceKey]
  featured?: boolean
  onViewUserPosts?: (user: User) => void
  onViewPostComments?: (post: Post) => void
  onViewUserAlbums?: (user: User) => void
  onViewAlbumPhotos?: (album: Album) => void
}) {
  const { active, item, featured, onViewUserPosts, onViewPostComments, onViewUserAlbums, onViewAlbumPhotos } = props

  switch (active) {
    case 'posts': {
      const p = item as Post
      return (
        <article className={featured ? 'cardItem cardItemFeatured' : 'cardItem'}>
          <div className="cardKicker">User #{p.userId}</div>
          <div className="cardTitle">{p.title}</div>
          <div className="cardBody">{p.body}</div>
          <div className="cardActions">
            <button type="button" className="actionBtn" onClick={() => onViewPostComments?.(p)}>
              Ver comentarios
            </button>
          </div>
          <div className="cardFooter">Post #{p.id}</div>
        </article>
      )
    }
    case 'comments': {
      const c = item as Comment
      return (
        <article className="cardItem">
          <div className="cardKicker">Post #{c.postId}</div>
          <div className="cardTitle">{c.name}</div>
          <div className="cardBody">{c.body}</div>
          <div className="cardFooter">{c.email}</div>
        </article>
      )
    }
    case 'albums': {
      const a = item as Album
      return (
        <article className="cardItem">
          <div className="cardKicker">User #{a.userId}</div>
          <div className="cardTitle">{a.title}</div>
          <div className="cardActions">
            <button type="button" className="actionBtn" onClick={() => onViewAlbumPhotos?.(a)}>
              Ver fotos
            </button>
          </div>
          <div className="cardFooter">Album #{a.id}</div>
        </article>
      )
    }
    case 'photos': {
      const p = item as Photo
      return (
        <article className="cardItem">
          <div className="cardMedia">
            <img className="thumb" src={p.thumbnailUrl} alt={p.title} loading="lazy" />
          </div>
          <div className="cardKicker">Album #{p.albumId}</div>
          <div className="cardTitle">{p.title}</div>
          <div className="cardFooter">Photo #{p.id}</div>
        </article>
      )
    }
    case 'todos': {
      const t = item as Todo
      return (
        <article className="cardItem">
          <div className="cardKicker">User #{t.userId}</div>
          <div className="cardTitle">{t.title}</div>
          <div className={t.completed ? 'badge badgeDone' : 'badge'}>
            {t.completed ? 'Completado' : 'Pendiente'}
          </div>
          <div className="cardFooter">Todo #{t.id}</div>
        </article>
      )
    }
    case 'users': {
      const u = item as User
      return (
        <article className="cardItem">
          <div className="cardTitle">{u.name}</div>
          <div className="cardBody">
            <div className="kv">
              <div className="kvKey">Username</div>
              <div className="kvVal">{u.username}</div>
            </div>
            <div className="kv">
              <div className="kvKey">Email</div>
              <div className="kvVal">{u.email}</div>
            </div>
            <div className="kv">
              <div className="kvKey">Ciudad</div>
              <div className="kvVal">{u.address?.city ?? '-'}</div>
            </div>
            <div className="kv">
              <div className="kvKey">Empresa</div>
              <div className="kvVal">{u.company?.name ?? '-'}</div>
            </div>
          </div>
          <div className="cardActions">
            <button type="button" className="actionBtn" onClick={() => onViewUserPosts?.(u)}>
              Ver posts
            </button>
            <button type="button" className="actionBtn" onClick={() => onViewUserAlbums?.(u)}>
              Ver albums
            </button>
          </div>
          <div className="cardFooter">User #{u.id}</div>
        </article>
      )
    }
  }

  return null
}

export default App
