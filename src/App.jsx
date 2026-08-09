import { Route, Routes } from 'react-router-dom';
import InkDefs from './components/InkDefs.jsx';
import { SavesProvider } from './store/SavesContext.jsx';
import GoalScreen from './screens/GoalScreen.jsx';
import CalendarScreen from './screens/CalendarScreen.jsx';
import CameraScreen from './screens/CameraScreen.jsx';
import ConfirmScreen from './screens/ConfirmScreen.jsx';
import BasketScreen from './screens/BasketScreen.jsx';
import ReceiptScreen from './screens/ReceiptScreen.jsx';
import NotFoundScreen from './screens/NotFoundScreen.jsx';

/**
 * Three tabs — goal, camera, calendar. The basket and receipt are part of the
 * capture flow rather than destinations, so they have routes but no tab.
 */
export default function App() {
  return (
    <SavesProvider>
      <InkDefs />
      <Routes>
        <Route path="/" element={<GoalScreen />} />
        <Route path="/calendar" element={<CalendarScreen />} />
        <Route path="/camera" element={<CameraScreen />} />
        <Route path="/confirm" element={<ConfirmScreen />} />
        <Route path="/basket" element={<BasketScreen />} />
        <Route path="/receipt/:day" element={<ReceiptScreen />} />
        <Route path="*" element={<NotFoundScreen />} />
      </Routes>
    </SavesProvider>
  );
}
