import React, { useState, useEffect } from 'react';
import { Container, Typography, Button, Alert, Box } from '@mui/material';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import { IRobot } from './type';
import Robots from './features/robots/Robots';
import TestRobotForm from './tests/TestRobotForm';

function App() {
  const [apiStatus, setApiStatus] = useState('Test en cours...');
  const [robots, setRobots] = useState<IRobot[]>([]);


  return (
    <BrowserRouter>
      <MainLayout>
        <Routes>
          <Route
            path="/robots"
            element={<Robots />}
          />
          <Route path="/test-robot-api" element={<TestRobotForm />} />
        </Routes>
      </MainLayout>
    </BrowserRouter>



    // <Container maxWidth="md" sx={{ py: 4 }}>
    //   <Box textAlign="center">
    //     <Typography variant="h3" gutterBottom>
    //       🚀 Sira Tanga - Test de Connexion
    //     </Typography>

    //     <Alert severity={apiStatus.includes('✅') ? "success" : "error"} sx={{ mb: 3 }}>
    //       {apiStatus}
    //     </Alert>

    //     <Button
    //       variant="contained"
    //       onClick={testAPIConnection}
    //       sx={{ mb: 3 }}
    //     >
    //       Tester la Connexion API
    //     </Button>

    //     {robots.length > 0 && (
    //       <Box>
    //         <Typography variant="h5" gutterBottom>
    //           Robots Connectés :
    //         </Typography>
    //         {robots.map(robot => (
    //           <Box
    //             key={robot.id}
    //             sx={{
    //               p: 2,
    //               mb: 2,
    //               border: '1px solid #ddd',
    //               borderRadius: 2
    //             }}
    //           >
    //             <Typography variant="h6">{robot.name}</Typography>
    //             <Typography>Batterie: {robot.battery_level}%</Typography>
    //             <Typography>Statut: {robot.status}</Typography>
    //             <Typography>Position: {robot.latitude}, {robot.longitude}</Typography>
    //           </Box>
    //         ))}
    //       </Box>
    //     )}

    //     <Box sx={{ mt: 4, pt: 3, borderTop: 1, borderColor: 'divider' }}>
    //       <Typography variant="body2" color="text.secondary">
    //         Frontend: http://localhost:3001<br />
    //         Backend: http://localhost:8000<br />
    //         WebSocket: ws://localhost:8000/ws
    //       </Typography>
    //     </Box>
    //   </Box>
    // </Container>
  );
}

export default App;