
import {
  Routes,
  Route,
} from 'react-router-dom';

import {
  ConnectionProvider,
} from './context/ConnectionProvider';

import {
  AppLayout,
} from './components/layout/AppLayout';

import Overview from './pages/Overview';
import Monitors from './pages/Monitors';
import Incidents from './pages/Incidents';
import Analytics from './pages/Analytics';
import FaultLab from './pages/FaultLab';
import SystemHealth from './pages/SystemHealth';
import NotFound from './pages/NotFound';

function App() {
  return (
    <ConnectionProvider>

      <Routes>

        <Route element={<AppLayout />}>

          <Route
            index
            element={<Overview />}
          />

          <Route
            path="monitors"
            element={<Monitors />}
          />

          <Route
            path="incidents"
            element={<Incidents />}
          />

          <Route
            path="analytics"
            element={<Analytics />}
          />

          <Route
            path="fault-lab"
            element={<FaultLab />}
          />

          <Route
            path="system-health"
            element={<SystemHealth />}
          />

          <Route
            path="*"
            element={<NotFound />}
          />

        </Route>

      </Routes>

    </ConnectionProvider>
  );
}

export default App;
