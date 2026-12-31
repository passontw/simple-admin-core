import { Navigate } from "react-router";

// material-ui
import { useTheme } from "@mui/material/styles";
import { Grid, Stack, Typography, useMediaQuery } from "@mui/material";

// project imports
import AuthWrapper1 from "components/AuthWrapper1";
import AuthCardWrapper from "components/AuthCardWrapper";
import AuthLogin from "components/auth-forms/AuthLogin";

// assets

// ================================|| AUTH3 - LOGIN ||================================ //

// 建置 docker image 時由 VITE_APP_VERSION 注入，與後端 Docker image 使用相同版號
const appVersion = import.meta.env.VITE_APP_VERSION || "dev";

const LoginScreen = (props) => {
  const theme = useTheme();
  const matchDownSM = useMediaQuery(theme.breakpoints.down("md"));

  if (props.isAuth) return <Navigate to="/" replace />;
  return (
    <AuthWrapper1>
      <Grid
        container
        direction="column"
        sx={{ justifyContent: "flex-end", minHeight: "100vh" }}
      >
        <Grid size={12}>
          <Grid container sx={{ justifyContent: "center", alignItems: "center", minHeight: "calc(100vh - 68px)" }}>
            <Grid sx={{ m: { xs: 1, sm: 3 }, mb: 0 }}>
              <AuthCardWrapper>
                <Grid
                  container
                  spacing={2}
                  sx={{ alignItems: "center", justifyContent: "center" }}
                >
                  <Grid size={12}>
                    <Grid
                      container
                      direction={matchDownSM ? "column-reverse" : "row"}
                      sx={{ alignItems: "center", justifyContent: "center" }}
                    >
                      <Grid>
                        <Stack
                          spacing={1}
                          sx={{ alignItems: "center", justifyContent: "center" }}
                        >
                          <Typography
                            color={theme.palette.secondary.main}
                            gutterBottom
                            variant={matchDownSM ? "h3" : "h2"}
                          >
                            Hi, Welcome Back
                          </Typography>
                          <Typography
                            variant="caption"
                            fontSize="16px"
                            sx={{ textAlign: matchDownSM ? "center" : "inherit" }}
                          >
                            Enter your credentials to continue
                          </Typography>
                        </Stack>
                      </Grid>
                    </Grid>
                  </Grid>
                  <Grid size={12}>
                    <AuthLogin handleSignIn={props.handleSignIn} errorMessage={props.errorMessage} />
                  </Grid>
                  <Grid size={12}>
                    <Typography variant="caption" sx={{ display: "block", textAlign: "center" }} data-testid="app-version">
                      v{appVersion}
                    </Typography>
                  </Grid>
                </Grid>
              </AuthCardWrapper>
            </Grid>
          </Grid>
        </Grid>
      </Grid>
    </AuthWrapper1>
  );
};

export default LoginScreen;
