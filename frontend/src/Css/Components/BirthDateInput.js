import { useState } from "react";
import TextField from "@mui/material/TextField";

export default function BirthDateInput({ label, name, value, onChange }) {
  const [error, setError] = useState(false);
  const [helperText, setHelperText] = useState("");

  const handleChange = (e) => {
    const input = e.target.value;
    const regex =
      /^(13[0-9]{2}|14[0-9]{2})\/(0[1-9]|1[0-2])\/(0[1-9]|[12][0-9]|3[01])$/;

    if (input === "" || regex.test(input)) {
      setError(false);
      setHelperText("");
      // سازگار با handleChange فرم اصلی
      onChange({ target: { name, value: input } });
    } else {
      setError(true);
      setHelperText("فرمت باید به صورت yyyy/mm/dd باشد (مثال: 1404/06/06)");
      onChange({ target: { name, value: input } });
    }
  };

  return (
    <TextField
      label={label}
      name={name}
      value={value}
      onChange={handleChange}
      placeholder="1404/06/06"
      variant="outlined"
      fullWidth
      error={error}
      helperText={helperText}
      sx={{
        direction: "ltr",
      }}
    />
  );
}
