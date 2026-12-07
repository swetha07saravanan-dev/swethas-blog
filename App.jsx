
import { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [author, setAuthor] = useState('');
  const [category, setCategory] = useState('Technology');

  const [blogs, setBlogs] = useState([]);
  const [editId, setEditId] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedBlog, setSelectedBlog] = useState(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = [
    'Technology',
    'Education',
    'Lifestyle',
    'Personal',
    'Other'
  ];

  // Get all blogs
  const fetchBlogs = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/blogs');
      const data = await response.json();

      if (response.ok) {
        setBlogs(data);
      } else {
        console.log('Unable to fetch blogs');
      }
    } catch (error) {
      console.log('Unable to fetch blogs:', error);
    }
  };

  useEffect(() => {
    fetchBlogs();
  }, []);

  // Search and category filter
  const filteredBlogs = blogs.filter((blog) => {
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      (blog.title || '').toLowerCase().includes(search) ||
      (blog.author || '').toLowerCase().includes(search) ||
      (blog.content || '').toLowerCase().includes(search);

    const matchesCategory =
      selectedCategory === 'All' ||
      (blog.category || 'Other') === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  // Create or Update blog
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const url = isEditing
        ? `http://localhost:5000/api/blogs/${editId}`
        : 'http://localhost:5000/api/blogs';

      const response = await fetch(url, {
        method: isEditing ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          title,
          content,
          author,
          category
        })
      });

      const data = await response.json();

      if (response.ok) {
        alert(
          isEditing
            ? 'Blog updated successfully!'
            : 'Blog created successfully!'
        );

        setTitle('');
        setContent('');
        setAuthor('');
        setCategory('Technology');
        setEditId(null);
        setIsEditing(false);
        setSelectedBlog(null);

        await fetchBlogs();
      } else {
        alert(data.message || 'Something went wrong');
      }
    } catch (error) {
      alert('Unable to connect to server');
    }
  };

  // Edit blog
  const handleEdit = (blog) => {
    setEditId(blog._id);
    setTitle(blog.title);
    setContent(blog.content);
    setAuthor(blog.author);
    setCategory(blog.category || 'Other');
    setIsEditing(true);
    setSelectedBlog(null);

    setTimeout(() => {
      const createSection = document.getElementById('create');

      if (createSection) {
        createSection.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    }, 100);
  };

  // Cancel editing
  const handleCancel = () => {
    setTitle('');
    setContent('');
    setAuthor('');
    setCategory('Technology');
    setEditId(null);
    setIsEditing(false);
  };

  // Delete blog
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this blog?'
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(
        `http://localhost:5000/api/blogs/${id}`,
        {
          method: 'DELETE'
        }
      );

      const data = await response.json();

      if (response.ok) {
        alert('Blog deleted successfully!');

        setSelectedBlog(null);
        await fetchBlogs();
      } else {
        alert(data.message || 'Unable to delete blog');
      }
    } catch (error) {
      alert('Unable to delete blog');
    }
  };

  // View individual blog
  const handleViewDetails = async (id) => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/blogs/${id}`
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || 'Unable to load blog details');
        return;
      }

      setSelectedBlog(data);

      setTimeout(() => {
        const detailsSection =
          document.getElementById('blog-details');

        if (detailsSection) {
          detailsSection.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
          });
        }
      }, 100);

    } catch (error) {
      console.error('Blog details error:', error);
      alert('Unable to load blog details. Check whether backend is running.');
    }
  };

  return (
    <div>
      {/* Header */}
      <header className="site-header">
        <div className="header-content">
          <a href="#home" className="logo">
            Swetha<span>Blogs.</span>
          </a>

          <nav>
            <a href="#home">Home</a>
            <a href="#blogs">Explore Blogs</a>
            <a href="#create">Write a Blog</a>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="hero" id="home">
        <div className="hero-content">
          <p className="hero-label">
            WELCOME TO SWETHA'S BLOG
          </p>

          <h1>
            Stories Worth
            <br />
            Sharing.
          </h1>

          <p className="hero-description">
            A place to share ideas, experiences and stories
            that inspire people.
          </p>

          <a href="#blogs" className="hero-button">
            Explore Blogs
          </a>
        </div>
      </section>

      <main className="container">

        {/* Create Blog */}
        <section id="create">
          <h2>
            {isEditing ? 'Edit Your Blog' : 'Share Your Story'}
          </h2>

          <p className="section-description">
            Have something to share? Create your own blog post.
          </p>

          <form onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="Enter blog title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />

            <textarea
              placeholder="Write your blog content..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
            />

            <input
              type="text"
              placeholder="Enter author name"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              required
            />

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <button type="submit">
              {isEditing ? 'Update Blog' : 'Publish Blog'}
            </button>

            {isEditing && (
              <button type="button" onClick={handleCancel}>
                Cancel
              </button>
            )}
          </form>
        </section>

        {/* Blog Details */}
        {selectedBlog && (
          <section
            className="detail-section"
            id="blog-details"
          >
            <button
              type="button"
              onClick={() => {
                setSelectedBlog(null);

                setTimeout(() => {
                  document.getElementById('blogs')?.scrollIntoView({
                    behavior: 'smooth'
                  });
                }, 100);
              }}
            >
              Back to Blogs
            </button>

            <div className="blog-detail">
              <p className="hero-label">
                BLOG DETAILS
              </p>

              <h2>{selectedBlog.title}</h2>

              <p className="detail-author">
                Written by {selectedBlog.author}
              </p>

              <p>
                Category: {selectedBlog.category || 'Other'}
              </p>

              <p>{selectedBlog.content}</p>

              <small>
                Published on:{' '}
                {new Date(selectedBlog.createdAt).toLocaleDateString()}
              </small>
            </div>
          </section>
        )}

        {/* All Blogs */}
        <section id="blogs">
          <h2>Explore Our Stories</h2>

          <p className="section-description">
            Discover thoughts, ideas and stories from our writers.
          </p>

          {/* Search */}
          <div style={{ margin: '20px 0' }}>
            <input
              type="text"
              placeholder="Search blogs by title, author or content..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Category Filter */}
          <div style={{ marginBottom: '20px' }}>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="All">All Categories</option>

              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          {/* Blog Cards */}
          <div className="blog-list">
            {filteredBlogs.length === 0 ? (
              <p>
                {searchTerm || selectedCategory !== 'All'
                  ? 'No matching blogs found.'
                  : 'No blogs available. Be the first to publish!'}
              </p>
            ) : (
              filteredBlogs.map((blog) => (
                <div className="blog-card" key={blog._id}>
                  <p className="card-label">
                    {blog.category || 'Other'}
                  </p>

                  <h3>{blog.title}</h3>

                  <p>{blog.content}</p>

                  <small>
                    Written by {blog.author}
                  </small>

                  <div className="card-actions">
                    <button
                      type="button"
                      onClick={() => handleViewDetails(blog._id)}
                    >
                      Read More
                    </button>

                    <button
                      type="button"
                      onClick={() => handleEdit(blog)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(blog._id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="site-footer">
        <h3>SwethaBlogs.</h3>
        <p>Every story deserves to be shared.</p>
        <small>
          © 2026 SwethaBlogs. All rights reserved.
        </small>
      </footer>
    </div>
  );
}

export default App;
