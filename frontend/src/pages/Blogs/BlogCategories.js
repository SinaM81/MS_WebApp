import { useEffect, useState } from "react";
import api from "../../api";
import { Box, List, ListItem, Typography } from "@mui/material";
import theme from "../../Css/theme";
import { Link } from "react-router-dom";

export default function BlogCategories() {
  const [blogs, setBlogs] = useState([]);
  useEffect(() => {
    api
      .get("/blogs/")
      .then((res) => {
        setBlogs(res.data);
      })
      .catch((err) => console.error("Error fetching blogs"));
  }, []);
  return (
    <Box component="div" sx={{ gap: 4 }}>
      <Typography variant="h1" sx={{ paddingLeft: 4, paddingTop: 2 }}>
        بلاگ
      </Typography>
      <List
        sx={{
          display: "grid",
          gridTemplateColumns: "1fr",
          gap: 2,
          p: 2,
          [theme.breakpoints.up("sm")]: {
            gridTemplateColumns: "1fr 1fr",
          },
          [theme.breakpoints.up("md")]: {
            gridTemplateColumns: "1fr 1fr 1fr",
          },
        }}
      >
        {blogs.map((blog) => (
          <ListItem
            key={blog.category}
            component={Link}
            to={`/blogs/${blog.category_slug}`}
            sx={{
              boxShadow: 2,
              display: "flex",
              flexDirection: "column",
              borderRadius: 2,
            }}
          >
            <Box component="img" src={blog.cover_image} />
            <Typography variant="h2" sx={{ py: 3 }}>
              {blog.category_name}
            </Typography>
            <Typography variant="body1" sx={{ py: 1 }}>
              لورم اسپیوم
            </Typography>
          </ListItem>
        ))}
      </List>
    </Box>
  );
}
