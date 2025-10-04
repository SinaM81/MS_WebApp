import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  typography: {
    fontFamily: "IRANSans, Arial, sans-serif",
    h1: {
      fontFamily: "Pinar, Arial, sans-serif",
      fontWeight: 700,
      fontSize: "20px",
      [`@media (min-width:600px)`]: {
        fontSize: "24px",
      },
      [`@media (min-width: 900px)`]: {
        fontSize: "28px",
      },
    },
    h2: {
      fontFamily: "Pinar, Arial, sans-serif",
      fontWeight: 600,
      fontSize: "18px",
      [`@media (min-width:600px)`]: {
        fontSize: "20px",
      },
      [`@media (min-width: 900px)`]: {
        fontSize: "24px",
      },
    },
    h3: {
      fontFamily: "Pinar, Arial, sans-serif",
      fontWeight: 500,
      fontSize: "16px",
      [`@media (min-width:600px)`]: {
        fontSize: "18px",
      },
      [`@media (min-width: 900px)`]: {
        fontSize: "22px",
      },
    },
    h4: {
      fontFamily: "Pinar, Arial, sans-serif",
      fontWeight: 400,
      fontSize: "16px",
      [`@media (min-width:600px)`]: {
        fontSize: "18px",
      },
      [`@media (min-width: 900px)`]: {
        fontSize: "22px",
      },
    },
  },
  direction: "rtl",
});

export default theme;
