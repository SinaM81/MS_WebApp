// src/Components/Blog/BlogList.jsx
import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import blogService from "../../Services/blogService"; // ✅ استفاده از blogService
import { MS_COLORS } from "../../utils/Constant";

const BlogList = () => {
  const { slug } = useParams(); // slug دسته‌بندی (مثلاً "diet")
  const [blogs, setBlogs] = useState([]);
  const [categoryName, setCategoryName] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        setLoading(true);

        // ✅ استفاده از blogService به جای api مستقیم
        const data = await blogService.getBlogsByCategory(slug);

        // ✅ Handle both paginated and non-paginated responses
        const blogsList = data.results || data;

        setBlogs(blogsList);

        // ✅ گرفتن نام دسته‌بندی از اولین مقاله
        if (blogsList.length > 0) {
          setCategoryName(blogsList[0].category_name || "");
        }
      } catch (err) {
        console.error("Error fetching blogs:", err);
        setError("خطا در دریافت مقالات");
      } finally {
        setLoading(false);
      }
    };

    if (slug) {
      fetchBlogs();
    }
  }, [slug]);

  if (loading) {
    return (
      <div className="loading" style={{ textAlign: "center", padding: "50px" }}>
        <p>در حال بارگذاری...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div
        className="error"
        style={{ textAlign: "center", padding: "50px", color: "red" }}
      >
        {error}
      </div>
    );
  }

  return (
    <div className="blog-list-container" style={{ padding: "20px" }}>
      <h1 style={{ marginBottom: "30px" }}>
        مقالات دسته: {categoryName || slug}
      </h1>

      {blogs.length === 0 ? (
        <p>مقاله‌ای یافت نشد.</p>
      ) : (
        <div
          className="blogs-grid"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
            gap: "20px",
          }}
        >
          {blogs.map((blog) => (
            <div
              key={blog.id}
              className="blog-card"
              style={{
                border: "1px solid #ddd",
                borderRadius: "12px",
                overflow: "hidden",
                boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
              }}
            >
              {/* ✅ تصویر کاور */}
              {blog.cover_image_url && (
                <img
                  src={blog.cover_image_url}
                  alt={blog.title}
                  className="blog-cover"
                  style={{
                    width: "100%",
                    height: "180px",
                    objectFit: "cover",
                  }}
                />
              )}

              <div style={{ padding: "15px" }}>
                {/* ✅ عنوان مقاله */}
                <h2 style={{ fontSize: "18px", marginBottom: "10px" }}>
                  {blog.title}
                </h2>

                {/* ✅ تاریخ */}
                <p
                  className="blog-date"
                  style={{
                    color: "#666",
                    fontSize: "14px",
                    marginBottom: "15px",
                  }}
                >
                  {new Date(blog.created_at).toLocaleDateString("fa-IR")}
                </p>

                {/* ✅ لینک به صفحه جزئیات - استفاده از slug و id */}
                <Link
                  to={`/blogs/${blog.category_slug || slug}/${blog.id}`}
                  className="read-more"
                  style={{
                    display: "inline-block",
                    padding: "8px 16px",
                    backgroundColor: MS_COLORS.primary,
                    color: "white",
                    textDecoration: "none",
                    borderRadius: "6px",
                  }}
                >
                  ادامه مطلب
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default BlogList;
