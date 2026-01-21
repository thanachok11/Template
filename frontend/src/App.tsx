
import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import { AppBar, Box, Button, CssBaseline, Toolbar, Typography } from "@mui/material";
import { ThemeProvider, createTheme } from "@mui/material/styles";

import EnablePage from "./pages/EnablePage";
import BroadcastPage from "./pages/BroadcastPage";
import SocketPage from "./pages/SocketPage";

const theme = createTheme({ palette: { mode: "light" }, shape: { borderRadius: 16 } });

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <AppBar position="sticky" elevation={0} sx={{ bgcolor: "white", borderBottom: "1px solid #eee" }}>
          <Toolbar>
            <Typography sx={{ fontWeight: 900, color: "#111", flexGrow: 1 }}>Starter Kit</Typography>
            <Box sx={{ display: "flex", gap: 1 }}>
              <Button component={Link} to="/">Enable</Button>
              <Button component={Link} to="/broadcast">Broadcast</Button>
              <Button component={Link} to="/socket">Socket</Button>
            </Box>
          </Toolbar>
        </AppBar>

        <Routes>
          <Route path="/" element={<EnablePage />} />
          <Route path="/broadcast" element={<BroadcastPage />} />
          <Route path="/socket" element={<SocketPage />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}
