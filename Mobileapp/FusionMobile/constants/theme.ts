import { Colors } from "./colors";
import { Typography } from "./Typography";
import { Spacing } from "./spacing";

export const Theme = {

  colors: Colors,

  typography: Typography,

  spacing: Spacing,

  radius: {
    xs: 8,
    sm: 12,
    md: 16,
    lg: 20,
    xl: 28,

    small: 12,
    medium: 16,
    large: 20,
  },

  shadow: {

    card: {
      shadowColor: "#000",
      shadowOpacity: 0.08,
      shadowRadius: 12,
      shadowOffset: {
        width: 0,
        height: 4,
      },
      elevation: 5,
    },

  },

};