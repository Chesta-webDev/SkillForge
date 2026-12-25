// import React from "react";
// import AppRoutes from "./routes/AppRoutes";

// function App() {

//   return  <AppRoutes />;
// }

// export default App;

import React from "react";
import { GoogleOAuthProvider } from "@react-oauth/google";
import AppRoutes from "./routes/AppRoutes";

function App() {
  return (
    <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
      <AppRoutes />
    </GoogleOAuthProvider>
  );
}

export default App;
