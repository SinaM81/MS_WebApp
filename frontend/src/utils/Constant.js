import { alpha } from "@mui/material/styles";

export const MS_COLORS = {
  primary: "#F87B1B",
  secondary: "#11224E",
  primaryLight: "#FFA451",
  secondaryLight: "#1E3A6F",
  secondaryVeryLight: "#30559bff",
  primaryBg: alpha("#F87B1B", 0.1),
  secondaryBg: alpha("#11224E", 0.08),
};

export const MS_GRADIENTS = {
  hero: "linear-gradient(135deg, #1E3A6F 0%, #11224E 100%)",
  mental: "linear-gradient(135deg, #F87B1B 0%, #FFA451 100%)",
  physical: "linear-gradient(135deg, #11224E 0%, #1E3A6F 100%)",
};
