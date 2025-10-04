import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../../api";
import { Box, List, Typography } from "@mui/material";
import theme from "../../Css/theme";

export default function BlogDetail() {
  const { slug, id } = useParams();
  const [blog, setBlogs] = useState(null);

  useEffect(() => {
    api
      .get(`/blogs/${id}/`)
      .then((res) => setBlogs(res.data))
      .catch((err) => console.error("Error fetching blog", err));
  }, [id]);
  if (!blog)
    return (
      <Box
        component="p"
        color="primary.main"
        sx={{
          height: "100vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          fontSize: "22px",
          fontWeight: "bold",
        }}
      >
        در حال بارگذاری ...
      </Box>
    );
  return (
    <Box component="div" sx={{ gap: 4 }}>
      <Typography
        variant="h1"
        sx={{ paddingX: 4, paddingTop: 3, textAlign: "center" }}
      >
        {blog.title}
      </Typography>
      <Box
        component="div"
        sx={{ display: "flex", justifyContent: "start", px: 4 }}
        dangerouslySetInnerHTML={{ __html: blog.content }}
      />
    </Box>
  );
}
