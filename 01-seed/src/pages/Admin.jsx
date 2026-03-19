import { useState } from 'react'
import { Routes, Route, Link, useLocation } from 'react-router-dom'
import ArticleManager from './admin/ArticleManager'
import CategoryManager from './admin/CategoryManager'
import TagManager from './admin/TagManager'
import CommentManager from './admin/CommentManager'

const Admin = () => {
  const location = useLocation()
  const [activeMenu, setActiveMenu] = useState(
    location.pathname.split('/').pop() || 'articles'
  )

  const menuItems = [
    { key: 'articles', label: '文章管理', path: '/admin/articles' },
    { key: 'categories', label: '分类管理', path: '/admin/categories' },
    { key: 'tags', label: '标签管理', path: '/admin/tags' },
    { key: 'comments', label: '评论管理', path: '/admin/comments' }
  ]

  return (
    <div className="flex gap-6">
      <aside className="w-56 flex-shrink-0">
        <div className="bg-white rounded-lg shadow-md p-4 sticky top-24">
          <h2 className="text-lg font-bold text-gray-900 mb-4">管理后台</h2>
          <nav className="space-y-1">
            {menuItems.map((item) => (
              <Link
                key={item.key}
                to={item.path}
                onClick={() => setActiveMenu(item.key)}
                className={`block px-4 py-3 rounded-lg transition-colors ${
                  activeMenu === item.key
                    ? 'bg-blue-500 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </aside>

      <main className="flex-1">
        <Routes>
          <Route path="articles" element={<ArticleManager />} />
          <Route path="articles/new" element={<ArticleManager isNew />} />
          <Route path="articles/edit/:id" element={<ArticleManager isEdit />} />
          <Route path="categories" element={<CategoryManager />} />
          <Route path="tags" element={<TagManager />} />
          <Route path="comments" element={<CommentManager />} />
          <Route path="/" element={<ArticleManager />} />
        </Routes>
      </main>
    </div>
  )
}

export default Admin
