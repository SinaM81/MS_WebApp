import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../../api";
import { Box, List, ListItem, Typography } from "@mui/material";
import theme from "../../Css/theme";
import { Link } from "react-router-dom";

export default function BlogList() {
  const { slug } = useParams();
  const [blogs, setBlogs] = useState([]);

  useEffect(() => {
    api
      .get(`/blogs/category/${slug}/`)
      .then((res) => setBlogs(res.data))
      .catch((err) => console.error("Error fetching blogs", err));
  }, [slug]);
  return (
    <Box component="div" sx={{ gap: 4 }}>
      <Typography
        variant="h1"
        sx={{ paddingX: 4, paddingTop: 3, textAlign: "center" }}
      >
        {blogs.length > 0 && blogs[0].category_name}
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
            key={blog.id}
            component={Link}
            to={`/blogs/${slug}/${blog.id}`}
            sx={{
              boxShadow: 2,
              display: "flex",
              flexDirection: "column",
              borderRadius: 2,
              marginTop: 3,
            }}
          >
            <Box component="img" src={blog.cover_image} />
            <Typography variant="h2" sx={{ py: 3 }}>
              {blog.title}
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
